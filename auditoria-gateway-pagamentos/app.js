(() => {
  'use strict';

  const demo = globalThis.VitrinePagamentosSimulada.createDemo();
  const form = document.querySelector('#payment-form');
  const runButton = document.querySelector('#run-button');
  const riskButton = document.querySelector('#risk-button');
  const statusMessage = document.querySelector('#status-message');
  const errorMessage = document.querySelector('#error-message');
  const emptyState = document.querySelector('#empty-state');
  const resultContent = document.querySelector('#result-content');
  const paymentStatus = document.querySelector('#payment-status');
  const paymentId = document.querySelector('#payment-id');
  const paymentAmount = document.querySelector('#payment-amount');
  const splitPlatform = document.querySelector('#split-platform');
  const splitReceiver = document.querySelector('#split-receiver');
  const webhookOutcome = document.querySelector('#webhook-outcome');
  const eventHistory = document.querySelector('#event-history');
  const refreshButton = document.querySelector('#refresh-reconciliation');
  const reconciliationBody = document.querySelector('#reconciliation-body');

  const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function renderVerificationMetrics() {
    const metrics = globalThis.VITRINE_VERIFICACAO || {};
    const values = {
      testes: metrics.testes || 'pendente de medição',
      cenario: metrics.cenario || 'pendente de medição',
      axe: metrics.axe || 'pendente de medição',
      externos: metrics.externos || 'pendente de medição',
      quando: metrics.quando || 'pendente de medição'
    };
    for (const [key, value] of Object.entries(values)) {
      const target = document.querySelector(`[data-metric="${key}"]`);
      if (target) target.textContent = value;
    }
  }

  function setLoading(isLoading) {
    runButton.disabled = isLoading;
    riskButton.disabled = isLoading;
    runButton.setAttribute('aria-busy', String(isLoading));
    riskButton.setAttribute('aria-busy', String(isLoading));
    runButton.textContent = isLoading ? 'Executando…' : 'Executar cenário simulado';
    for (const control of form.querySelectorAll('input, select')) control.disabled = isLoading;
  }

  function showError(error) {
    errorMessage.hidden = false;
    errorMessage.textContent = error.message || String(error);
    statusMessage.textContent = 'A execução falhou; nenhum resultado foi assumido.';
  }

  function clearError() {
    errorMessage.hidden = true;
    errorMessage.textContent = '';
  }

  function statusLabel(status) {
    return {
      pending: 'pendente',
      approved: 'aprovado',
      rejected: 'recusado',
      canceled: 'cancelado',
      refunded: 'estornado'
    }[status] || status;
  }

  function outcomeLabel(result) {
    if (!result) return '—';
    const base = {
      processed: 'processado',
      ignored: 'ignorado sem regressão',
      duplicate: 'duplicado sem mutação'
    }[result.outcome] || result.outcome;
    return result.duplicateCount ? `${base} (${result.duplicateCount} repetição)` : base;
  }

  function renderHistory(items) {
    eventHistory.replaceChildren();
    for (const item of items) {
      const line = document.createElement('li');
      const detail = item.ignored ? ` — ignorado (${item.reason})` : '';
      line.textContent = `${item.type} → ${statusLabel(item.status)}${detail}`;
      eventHistory.append(line);
    }
  }

  function renderScenario(data) {
    const payment = data.payment;
    emptyState.hidden = true;
    resultContent.hidden = false;
    paymentStatus.textContent = statusLabel(payment.status);
    paymentStatus.className = `status-pill status-${payment.status}`;
    paymentId.textContent = payment.gatewayPaymentId;
    paymentAmount.textContent = currency.format(payment.amountInCents / 100);
    splitPlatform.textContent = currency.format(payment.split.platformAmountInCents / 100);
    splitReceiver.textContent = currency.format(payment.split.receiverAmountInCents / 100);
    webhookOutcome.textContent = outcomeLabel(data.result);
    renderHistory(payment.history);
  }

  function renderReconciliation(report) {
    reconciliationBody.replaceChildren();
    if (!report.items.length) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 5;
      cell.textContent = 'Nenhum dado até a primeira execução.';
      row.append(cell);
      reconciliationBody.append(row);
      return;
    }
    for (const item of report.items) {
      const row = document.createElement('tr');
      const cells = [
        item.gatewayPaymentId,
        statusLabel(item.internalStatus),
        item.gatewayStatus ? statusLabel(item.gatewayStatus) : 'sem evento',
        String(item.eventsCount),
        item.reconciliationStatus
      ];
      for (const value of cells) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      reconciliationBody.append(row);
    }
  }

  function refreshReconciliation() {
    const report = demo.reconcileDaily();
    renderReconciliation(report);
    return report;
  }

  function readPayload() {
    const formData = new FormData(form);
    const amountInCents = Math.round(Number(formData.get('amount')) * 100);
    const method = formData.get('method');
    const payload = {
      gateway: formData.get('gateway'),
      method,
      amountInCents,
      customerReference: formData.get('customerReference'),
      outcome: formData.get('outcome')
    };
    if (method === 'subscription') payload.recurrence = { interval: 'monthly' };
    return payload;
  }

  async function runScenario(executor, successMessage) {
    clearError();
    const payload = readPayload();
    setLoading(true);
    try {
      const data = await executor(payload);
      renderScenario(data);
      const report = refreshReconciliation();
      statusMessage.textContent = `${successMessage} Conciliação: ${report.totals.reconciled} reconciliado(s), ${report.totals.divergent} divergente(s).`;
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runScenario(
      (payload) => demo.executeScenario(payload),
      'Cenário SIMULADO executado no navegador.'
    );
  });

  riskButton.addEventListener('click', () => {
    runScenario(
      (payload) => demo.executeRiskScenario(payload),
      'Ensaio SIMULADO aplicou aprovação, estorno, evento atrasado ignorado e webhook duplicado.'
    );
  });

  refreshButton.addEventListener('click', () => {
    clearError();
    const report = refreshReconciliation();
    statusMessage.textContent = `Conciliação simulada atualizada: ${report.totals.reconciled} reconciliado(s), ${report.totals.divergent} divergente(s).`;
  });

  renderVerificationMetrics();
  refreshReconciliation();
})();
