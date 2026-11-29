const simulatedState = {
  actors: {
    customerA: { id: 'customer-a', role: 'customer', tenantId: 'tenant-a' },
    customerB: { id: 'customer-b', role: 'customer', tenantId: 'tenant-b' },
    storeA: { id: 'store-a-user', role: 'store', tenantId: 'tenant-a', storeId: 'store-a' },
    storeB: { id: 'store-b-user', role: 'store', tenantId: 'tenant-b', storeId: 'store-b' }
  },
  catalog: new Map([
    ['item-burger', { name: 'Item de laboratório 1', price: 3000 }],
    ['item-juice', { name: 'Item de laboratório 2', price: 1200 }]
  ]),
  stores: new Map([
    ['store-a', { id: 'store-a', tenantId: 'tenant-a' }],
    ['store-b', { id: 'store-b', tenantId: 'tenant-b' }]
  ]),
  orders: new Map([
    ['order-1', {
      id: 'order-1',
      tenantId: 'tenant-a',
      customerId: 'customer-a',
      storeId: 'store-a',
      items: [{ itemId: 'item-burger', quantity: 1 }, { itemId: 'item-juice', quantity: 1 }],
      totalPrice: 4200,
      status: 'created'
    }],
    ['order-2', {
      id: 'order-2',
      tenantId: 'tenant-b',
      customerId: 'customer-b',
      storeId: 'store-b',
      items: [{ itemId: 'item-burger', quantity: 2 }],
      totalPrice: 6000,
      status: 'created'
    }]
  ])
};

const securityHeaders = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'"
};

const allowedStatuses = new Set(['created', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']);

function validItems(items) {
  return Array.isArray(items) && items.length > 0 && items.every(item =>
    typeof item?.itemId === 'string' && Number.isInteger(item?.quantity) && item.quantity > 0 && item.quantity <= 20
  );
}

function publicOrder(order) {
  return {
    id: order.id,
    tenantId: order.tenantId,
    customerId: order.customerId,
    storeId: order.storeId,
    items: order.items,
    totalPrice: order.totalPrice,
    status: order.status
  };
}

function canReadOrder(user, order) {
  if (order.tenantId !== user.tenantId) return false;
  if (user.role === 'customer') return order.customerId === user.id;
  if (user.role === 'store') return order.storeId === user.storeId;
  return false;
}

function vulnerableReadOrder(user, orderId) {
  const order = simulatedState.orders.get(orderId);
  if (!order) return { status: 404, body: { error: 'not found' } };
  return { status: 200, body: publicOrder(order) };
}

function secureReadOrder(user, orderId) {
  const order = simulatedState.orders.get(orderId);
  if (!order || !canReadOrder(user, order)) return { status: 404, body: { error: 'not found' } };
  return { status: 200, body: publicOrder(order) };
}

function vulnerablePatchOrder(user, orderId, patch) {
  const order = simulatedState.orders.get(orderId);
  if (!order) return { status: 404, body: { error: 'not found' } };
  const changed = { ...order };
  if (patch.status) changed.status = patch.status;
  if (typeof patch.totalPrice === 'number') changed.totalPrice = patch.totalPrice;
  return { status: 200, body: publicOrder(changed) };
}

function securePatchOrder(user, orderId, patch) {
  const order = simulatedState.orders.get(orderId);
  if (!order || !canReadOrder(user, order)) return { status: 404, body: { error: 'not found' } };
  if ('totalPrice' in patch || 'tenantId' in patch || 'customerId' in patch || 'storeId' in patch) {
    return { status: 400, body: { error: 'immutable field' } };
  }
  if (!allowedStatuses.has(patch.status)) return { status: 400, body: { error: 'invalid status' } };
  return { status: 200, body: publicOrder({ ...order, status: patch.status }) };
}

function vulnerableStoreOrders(storeId) {
  const orders = [...simulatedState.orders.values()].filter(order => order.storeId === storeId).map(publicOrder);
  return { status: 200, body: { orders } };
}

function secureStoreOrders(user, storeId) {
  const store = simulatedState.stores.get(storeId);
  if (!store || store.tenantId !== user.tenantId) return { status: 404, body: { error: 'not found' } };
  if (user.role !== 'store' || user.storeId !== store.id) return { status: 403, body: { error: 'forbidden' } };
  const orders = [...simulatedState.orders.values()].filter(order => order.storeId === store.id).map(publicOrder);
  return { status: 200, body: { orders } };
}

function vulnerableCreateOrder(user, input) {
  return {
    status: 201,
    body: {
      id: 'order-3',
      tenantId: user.tenantId,
      customerId: user.id,
      storeId: input.storeId,
      items: input.items,
      totalPrice: input.totalPrice,
      status: 'created'
    }
  };
}

function secureCreateOrder(user, input) {
  const store = simulatedState.stores.get(input.storeId);
  if (user.role !== 'customer' || !store || store.tenantId !== user.tenantId || !validItems(input.items)) {
    return { status: 400, body: { error: 'invalid order' } };
  }
  let totalPrice = 0;
  for (const item of input.items) {
    const catalogItem = simulatedState.catalog.get(item.itemId);
    if (!catalogItem) return { status: 400, body: { error: 'unknown item' } };
    totalPrice += catalogItem.price * item.quantity;
  }
  return {
    status: 201,
    body: {
      id: 'order-3',
      tenantId: user.tenantId,
      customerId: user.id,
      storeId: store.id,
      items: input.items.map(item => ({ itemId: item.itemId, quantity: item.quantity })),
      totalPrice,
      status: 'created'
    }
  };
}

function cloneResult(result) {
  return { status: result.status, body: JSON.parse(JSON.stringify(result.body)) };
}

const scenarios = {
  crossTenant: {
    description: 'SIMULADO: uma conta de tenant B tenta ler order-1, que pertence ao tenant A.',
    run() {
      const actor = simulatedState.actors.customerB;
      return {
        vulnerable: cloneResult(vulnerableReadOrder(actor, 'order-1')),
        secure: cloneResult(secureReadOrder(actor, 'order-1')),
        vulnerableDecision: 'expõe o objeto porque não valida tenant nem dono',
        secureDecision: 'nega como inexistente após autorização por objeto'
      };
    }
  },
  pricePatch: {
    description: 'SIMULADO: uma conta tenta alterar o total de order-1 para 1 unidade monetária fictícia.',
    run() {
      const actor = simulatedState.actors.customerA;
      const patch = { status: 'accepted', totalPrice: 1 };
      return {
        vulnerable: cloneResult(vulnerablePatchOrder(actor, 'order-1', patch)),
        secure: cloneResult(securePatchOrder(actor, 'order-1', patch)),
        vulnerableDecision: 'aceita campo financeiro controlado pelo cliente',
        secureDecision: 'rejeita campo imutável e preserva o total calculado'
      };
    }
  },
  storeListing: {
    description: 'SIMULADO: uma loja do tenant B tenta listar pedidos da loja do tenant A.',
    run() {
      const actor = simulatedState.actors.storeB;
      return {
        vulnerable: cloneResult(vulnerableStoreOrders('store-a')),
        secure: cloneResult(secureStoreOrders(actor, 'store-a')),
        vulnerableDecision: 'retorna pedidos sem vincular loja ao tenant autenticado',
        secureDecision: 'nega porque a loja pertence a outro tenant'
      };
    }
  },
  newOrder: {
    description: 'SIMULADO: um novo pedido envia total adulterado; a versão corrigida recalcula pelo catálogo.',
    run() {
      const actor = simulatedState.actors.customerA;
      const input = { storeId: 'store-a', items: [{ itemId: 'item-burger', quantity: 2 }], totalPrice: 1 };
      return {
        vulnerable: cloneResult(vulnerableCreateOrder(actor, input)),
        secure: cloneResult(secureCreateOrder(actor, input)),
        vulnerableDecision: 'persiste o total recebido sem recalcular',
        secureDecision: 'recalcula no servidor a partir do catálogo fictício'
      };
    }
  },
  headers: {
    description: 'SIMULADO: comparação dos headers defensivos emitidos em uma resposta comum.',
    run() {
      return {
        vulnerable: { status: 200, body: { missing: Object.keys(securityHeaders) } },
        secure: { status: 200, body: { present: securityHeaders } },
        vulnerableDecision: 'não aplica headers defensivos',
        secureDecision: 'aplica conjunto restritivo de headers'
      };
    }
  }
};

const elements = {
  buttons: [...document.querySelectorAll('[data-scenario]')],
  description: document.querySelector('#scenario-description'),
  vulnerableStatus: document.querySelector('#vulnerable-status'),
  vulnerableDecision: document.querySelector('#vulnerable-decision'),
  vulnerableBody: document.querySelector('#vulnerable-body'),
  secureStatus: document.querySelector('#secure-status'),
  secureDecision: document.querySelector('#secure-decision'),
  secureBody: document.querySelector('#secure-body'),
  replay: document.querySelector('#replay-output')
};

function renderScenario(name) {
  const scenario = scenarios[name];
  const result = scenario.run();
  elements.description.textContent = scenario.description;
  elements.vulnerableStatus.textContent = String(result.vulnerable.status);
  elements.vulnerableDecision.textContent = result.vulnerableDecision;
  elements.vulnerableBody.textContent = JSON.stringify({ simulado: true, resposta: result.vulnerable.body }, null, 2);
  elements.secureStatus.textContent = String(result.secure.status);
  elements.secureDecision.textContent = result.secureDecision;
  elements.secureBody.textContent = JSON.stringify({ simulado: true, resposta: result.secure.body }, null, 2);
  for (const button of elements.buttons) {
    button.setAttribute('aria-pressed', String(button.dataset.scenario === name));
  }
}

for (const button of elements.buttons) {
  button.addEventListener('click', () => renderScenario(button.dataset.scenario));
}

if (elements.replay) {
  elements.replay.textContent = window.VITRINE_VERIFY_REPLAY || 'Replay não encontrado; execute a verificação local da POC.';
}

renderScenario('crossTenant');
