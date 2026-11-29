(() => {
  'use strict';

  const EVENT_TO_STATUS = {
    'payment.approved': 'approved',
    'payment.rejected': 'rejected',
    'payment.canceled': 'canceled',
    'payment.refunded': 'refunded'
  };

  const ALLOWED_TRANSITIONS = {
    pending: new Set(['approved', 'rejected', 'canceled']),
    approved: new Set(['canceled', 'refunded']),
    rejected: new Set(),
    canceled: new Set(),
    refunded: new Set()
  };

  const METHODS = new Set(['pix', 'card', 'subscription']);
  const verificationKeys = {
    alfa: 'chave-publica-de-demonstracao-alfa',
    beta: 'chave-publica-de-demonstracao-beta'
  };

  function transitionPayment(currentStatus, eventType) {
    const nextStatus = EVENT_TO_STATUS[eventType];
    if (!nextStatus) {
      throw failure('UNSUPPORTED_EVENT', `tipo de evento não suportado: ${eventType}`);
    }
    if (currentStatus === nextStatus) {
      return { status: currentStatus, changed: false, ignored: true, reason: 'status-ja-aplicado' };
    }
    if (!ALLOWED_TRANSITIONS[currentStatus]?.has(nextStatus)) {
      return { status: currentStatus, changed: false, ignored: true, reason: `transicao-ignorada-${currentStatus}-para-${nextStatus}` };
    }
    return { status: nextStatus, changed: true, ignored: false, reason: 'transicao-aplicada' };
  }

  function failure(code, message) {
    return Object.assign(new Error(message), { code });
  }

  function randomToken() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID().replaceAll('-', '');
    if (globalThis.crypto?.getRandomValues) {
      const values = new Uint32Array(4);
      globalThis.crypto.getRandomValues(values);
      return [...values].map((value) => value.toString(16).padStart(8, '0')).join('');
    }
    return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
  }

  function assertNoSensitiveData(value, path = 'payload') {
    if (value == null) return;
    if (typeof value === 'string') {
      const digits = value.replace(/\D/g, '');
      if (digits.length >= 13 && digits.length <= 19) {
        throw failure('SENSITIVE_DATA_REJECTED', `${path}: não envie número de cartão; use referência opaca`);
      }
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, index) => assertNoSensitiveData(item, `${path}[${index}]`));
      return;
    }
    if (typeof value === 'object') {
      for (const [key, item] of Object.entries(value)) {
        if (/pan|cardnumber|cvv|cvc|securitycode/i.test(key)) {
          throw failure('SENSITIVE_DATA_REJECTED', `${path}.${key}: campo sensível proibido nesta demonstração`);
        }
        assertNoSensitiveData(item, `${path}.${key}`);
      }
    }
  }

  function validateChargeInput(input) {
    assertNoSensitiveData(input);
    if (!input || typeof input !== 'object') throw failure('INVALID_INPUT', 'payload deve ser objeto JSON');
    if (!GATEWAY_ADAPTERS[input.gateway]) throw failure('INVALID_GATEWAY', 'gateway deve ser alfa ou beta');
    if (!METHODS.has(input.method)) throw failure('INVALID_METHOD', 'method deve ser pix, card ou subscription');
    if (!Number.isInteger(input.amountInCents) || input.amountInCents < 100 || input.amountInCents > 100000000) {
      throw failure('INVALID_AMOUNT', 'amountInCents deve ser inteiro entre 100 e 100000000');
    }
    if (typeof input.customerReference !== 'string' || input.customerReference.trim().length < 3 || input.customerReference.length > 80) {
      throw failure('INVALID_CUSTOMER_REFERENCE', 'customerReference deve ter entre 3 e 80 caracteres');
    }
    if (input.method === 'subscription') {
      const interval = input.recurrence?.interval;
      if (!['monthly', 'yearly'].includes(interval)) {
        throw failure('INVALID_RECURRENCE', 'assinatura exige recurrence.interval monthly ou yearly');
      }
    }
  }

  function normalizeChargeResponse(gateway, method, input, gatewayPaymentId) {
    return {
      gateway,
      gatewayMode: 'SIMULADO',
      gatewayPaymentId,
      method,
      status: 'pending',
      amountInCents: input.amountInCents,
      customerReference: input.customerReference,
      recurrence: method === 'subscription' ? input.recurrence : null,
      simulated: true
    };
  }

  function createGatewayAdapter(gateway) {
    return {
      name: gateway,
      mode: 'SIMULADO',
      async createCharge(input) {
        return normalizeChargeResponse(gateway, input.method, input, `sim_${gateway}_${randomToken()}`);
      }
    };
  }

  const GATEWAY_ADAPTERS = {
    alfa: createGatewayAdapter('alfa'),
    beta: createGatewayAdapter('beta')
  };

  class SimulatedPaymentService {
    constructor({ platformPercent = 12 } = {}) {
      this.platformPercent = platformPercent;
      this.payments = new Map();
      this.byGatewayPaymentId = new Map();
    }

    async createCharge(input) {
      validateChargeInput(input);
      const adapter = GATEWAY_ADAPTERS[input.gateway];
      const gatewayResponse = await adapter.createCharge(input);
      const platformAmountInCents = Math.floor(input.amountInCents * this.platformPercent / 100);
      const receiverAmountInCents = input.amountInCents - platformAmountInCents;
      const now = new Date().toISOString();
      const payment = {
        id: `pay_${randomToken()}`,
        ...gatewayResponse,
        split: {
          rule: `plataforma ${this.platformPercent}% / recebedor ${100 - this.platformPercent}%`,
          platformAmountInCents,
          receiverAmountInCents
        },
        history: [{ at: now, type: 'payment.created', status: 'pending' }],
        createdAt: now,
        updatedAt: now
      };
      this.payments.set(payment.id, payment);
      this.byGatewayPaymentId.set(payment.gatewayPaymentId, payment);
      return payment;
    }

    getByGatewayPaymentId(gatewayPaymentId) {
      return this.byGatewayPaymentId.get(gatewayPaymentId) || null;
    }

    listPayments() {
      return [...this.payments.values()].map((payment) => ({
        id: payment.id,
        gateway: payment.gateway,
        gatewayMode: payment.gatewayMode,
        gatewayPaymentId: payment.gatewayPaymentId,
        method: payment.method,
        status: payment.status,
        amountInCents: payment.amountInCents,
        split: payment.split,
        recurrence: payment.recurrence,
        simulated: true,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
        history: payment.history
      }));
    }
  }

  function validateEvent(event) {
    if (!event || typeof event !== 'object') throw failure('INVALID_EVENT', 'evento deve ser objeto JSON');
    if (typeof event.eventId !== 'string' || event.eventId.length < 8 || event.eventId.length > 100) {
      throw failure('INVALID_EVENT_ID', 'eventId deve ser string entre 8 e 100 caracteres');
    }
    if (typeof event.type !== 'string' || !event.type.startsWith('payment.')) {
      throw failure('INVALID_EVENT_TYPE', 'type deve iniciar com payment.');
    }
    if (typeof event.paymentId !== 'string' || event.paymentId.length < 8) {
      throw failure('INVALID_PAYMENT_ID', 'paymentId ausente ou inválido');
    }
    if (event.amountInCents != null && (!Number.isInteger(event.amountInCents) || event.amountInCents < 0)) {
      throw failure('INVALID_EVENT_AMOUNT', 'amountInCents do evento inválido');
    }
    if (typeof event.occurredAt !== 'string' || Number.isNaN(Date.parse(event.occurredAt))) {
      throw failure('INVALID_EVENT_TIME', 'occurredAt deve ser data ISO válida');
    }
  }

  function safeEqualHex(left, right) {
    if (!/^[a-f0-9]{64}$/i.test(left) || !/^[a-f0-9]{64}$/i.test(right)) return false;
    let difference = 0;
    for (let index = 0; index < 64; index += 1) {
      difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
    }
    return difference === 0;
  }

  async function hmacSha256Hex(key, text) {
    if (!globalThis.crypto?.subtle) {
      throw failure('WEB_CRYPTO_UNAVAILABLE', 'este navegador não expõe Web Crypto para a demonstração de HMAC');
    }
    const encoder = new TextEncoder();
    const cryptoKey = await globalThis.crypto.subtle.importKey(
      'raw',
      encoder.encode(key),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await globalThis.crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(text));
    return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  class SimulatedWebhookProcessor {
    constructor({ paymentService, keys = verificationKeys }) {
      this.paymentService = paymentService;
      this.keys = keys;
      this.processedEvents = new Map();
      this.auditLog = [];
    }

    async signatureFor(gateway, rawBody) {
      return hmacSha256Hex(this.keys[gateway] || '', rawBody);
    }

    async process({ gateway, rawBody, signature }) {
      if (!this.keys[gateway]) throw failure('INVALID_GATEWAY', 'gateway de webhook desconhecido');
      if (typeof rawBody !== 'string' || rawBody.length === 0 || rawBody.length > 100000) {
        throw failure('INVALID_BODY', 'corpo do webhook ausente ou acima do limite local');
      }
      const expected = await this.signatureFor(gateway, rawBody);
      if (!safeEqualHex(signature || '', expected)) {
        throw failure('INVALID_SIGNATURE', 'assinatura do webhook inválida');
      }

      let event;
      try {
        event = JSON.parse(rawBody);
      } catch {
        throw failure('INVALID_JSON', 'corpo do webhook não é JSON válido');
      }
      validateEvent(event);

      if (this.processedEvents.has(event.eventId)) {
        const first = this.processedEvents.get(event.eventId);
        first.duplicateCount = (first.duplicateCount || 0) + 1;
        const duplicateRecord = {
          outcome: 'duplicate',
          eventId: event.eventId,
          type: event.type,
          paymentId: event.paymentId,
          at: new Date().toISOString(),
          occurredAt: event.occurredAt,
          firstOutcome: first.outcome,
          duplicateCount: first.duplicateCount
        };
        this.auditLog.push(duplicateRecord);
        return { ...duplicateRecord, mutated: false };
      }

      const payment = this.paymentService.getByGatewayPaymentId(event.paymentId);
      if (!payment) throw failure('PAYMENT_NOT_FOUND', 'pagamento do evento não encontrado');
      if (event.amountInCents != null && event.amountInCents !== payment.amountInCents) {
        throw failure('AMOUNT_MISMATCH', 'valor do evento diverge do pagamento interno');
      }

      const transition = transitionPayment(payment.status, event.type);
      const now = new Date().toISOString();
      if (transition.changed) {
        payment.status = transition.status;
        payment.updatedAt = now;
      }
      payment.history.push({ at: now, type: event.type, eventId: event.eventId, status: payment.status, ignored: transition.ignored, reason: transition.reason });
      const outcome = transition.changed ? 'processed' : 'ignored';
      const record = { outcome, eventId: event.eventId, type: event.type, paymentId: event.paymentId, at: now, occurredAt: event.occurredAt, reason: transition.reason };
      this.processedEvents.set(event.eventId, record);
      this.auditLog.push(record);
      return { ...record, mutated: transition.changed, status: payment.status };
    }

    listEvents() {
      return [...this.auditLog];
    }
  }

  function effectiveGatewayStatus(paymentEvents) {
    let status = 'pending';
    const orderedEvents = [...paymentEvents].sort((left, right) => {
      const byTime = Date.parse(left.occurredAt) - Date.parse(right.occurredAt);
      return byTime || String(left.eventId).localeCompare(String(right.eventId));
    });
    for (const event of orderedEvents) {
      const transition = transitionPayment(status, event.type);
      if (transition.changed) status = transition.status;
    }
    return status;
  }

  class SimulatedReconciliationService {
    constructor({ paymentService, webhookProcessor }) {
      this.paymentService = paymentService;
      this.webhookProcessor = webhookProcessor;
    }

    reconcileDaily(date = new Date().toISOString().slice(0, 10)) {
      const payments = this.paymentService.listPayments();
      const events = this.webhookProcessor.listEvents().filter((event) => event.at.startsWith(date));
      const byPayment = new Map();
      for (const event of events) {
        const current = byPayment.get(event.paymentId) || [];
        current.push(event);
        byPayment.set(event.paymentId, current);
      }

      const items = payments.map((payment) => {
        const paymentEvents = byPayment.get(payment.gatewayPaymentId) || [];
        const gatewayStatus = paymentEvents.length ? effectiveGatewayStatus(paymentEvents) : null;
        let reconciliationStatus = 'reconciled';
        if (!paymentEvents.length) reconciliationStatus = 'missing-gateway-event';
        else if (gatewayStatus !== payment.status) reconciliationStatus = 'status-divergence';
        return {
          paymentId: payment.id,
          gatewayPaymentId: payment.gatewayPaymentId,
          internalStatus: payment.status,
          gatewayStatus,
          eventsCount: paymentEvents.length,
          duplicateEventsCount: paymentEvents.filter((event) => event.outcome === 'duplicate').length,
          ignoredEventsCount: paymentEvents.filter((event) => event.outcome === 'ignored').length,
          reconciliationStatus
        };
      });

      const knownGatewayIds = new Set(payments.map((payment) => payment.gatewayPaymentId));
      const unknownEvents = events.filter((event) => !knownGatewayIds.has(event.paymentId));
      return {
        date,
        generatedAt: new Date().toISOString(),
        totals: {
          payments: payments.length,
          events: events.length,
          reconciled: items.filter((item) => item.reconciliationStatus === 'reconciled').length,
          divergent: items.filter((item) => item.reconciliationStatus !== 'reconciled').length + unknownEvents.length
        },
        items,
        unknownEvents,
        simulated: true
      };
    }
  }

  class BrowserDemo {
    constructor() {
      this.paymentService = new SimulatedPaymentService();
      this.webhookProcessor = new SimulatedWebhookProcessor({ paymentService: this.paymentService });
      this.reconciliationService = new SimulatedReconciliationService({
        paymentService: this.paymentService,
        webhookProcessor: this.webhookProcessor
      });
    }

    async applyEvent(payment, type, eventId, occurredAt = new Date().toISOString()) {
      const event = {
        eventId,
        type,
        paymentId: payment.gatewayPaymentId,
        amountInCents: payment.amountInCents,
        occurredAt
      };
      const rawBody = JSON.stringify(event);
      const signature = await this.webhookProcessor.signatureFor(payment.gateway, rawBody);
      const result = await this.webhookProcessor.process({ gateway: payment.gateway, rawBody, signature });
      return { payment, event, rawBody, signature, result, simulated: true };
    }

    async executeScenario(input) {
      const payment = await this.paymentService.createCharge(input);
      const desired = ['approved', 'rejected', 'canceled'].includes(input.outcome) ? input.outcome : 'approved';
      return this.applyEvent(payment, `payment.${desired}`, `evt_demo_${randomToken()}`);
    }

    async executeRiskScenario(input) {
      const payment = await this.paymentService.createCharge(input);
      const baseTime = Date.parse(payment.createdAt);
      const approved = await this.applyEvent(payment, 'payment.approved', `evt_aprovacao_${randomToken()}`, new Date(baseTime).toISOString());
      const refunded = await this.applyEvent(payment, 'payment.refunded', `evt_estorno_${randomToken()}`, new Date(baseTime + 2000).toISOString());
      const delayed = await this.applyEvent(payment, 'payment.approved', `evt_atrasado_${randomToken()}`, new Date(baseTime + 1000).toISOString());
      const duplicate = await this.webhookProcessor.process({
        gateway: payment.gateway,
        rawBody: refunded.rawBody,
        signature: refunded.signature
      });
      return {
        payment,
        event: delayed.event,
        result: duplicate,
        delayedResult: delayed.result,
        firstResult: approved.result,
        refundResult: refunded.result,
        simulated: true
      };
    }

    reconcileDaily() {
      return this.reconciliationService.reconcileDaily();
    }
  }

  globalThis.VitrinePagamentosSimulada = {
    createDemo: () => new BrowserDemo(),
    transitionPayment
  };
})();
