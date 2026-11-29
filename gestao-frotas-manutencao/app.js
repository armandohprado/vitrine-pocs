(() => {
  const statusLabels = {
    aberta: 'aberta',
    orcada: 'orçada',
    aprovada: 'aprovada',
    rejeitada: 'rejeitada',
    em_execucao: 'em execução',
    concluida: 'concluída'
  };

  const roleNames = {
    admin: 'Administração',
    gestor: 'Gestão',
    oficina: 'Oficina',
    usuario: 'Usuário operacional'
  };

  const createInitialState = () => ({
    selectedId: 101,
    step: 7,
    vehicles: [
      { id: 'v1', plate: 'SIM-0001', model: 'Veículo utilitário A', year: 2024, state: 'UF-A', unit: 'Unidade 01' },
      { id: 'v2', plate: 'SIM-0002', model: 'Veículo leve B', year: 2023, state: 'UF-A', unit: 'Unidade 01' },
      { id: 'v3', plate: 'SIM-0003', model: 'Veículo de carga C', year: 2022, state: 'UF-B', unit: 'Unidade 02' }
    ],
    workshops: [
      { id: 'w1', name: 'Oficina simulada Alfa', document: 'DOC-SIM-01', state: 'UF-A', unit: 'Unidade 01' },
      { id: 'w2', name: 'Oficina simulada Beta', document: 'DOC-SIM-02', state: 'UF-B', unit: 'Unidade 02' }
    ],
    parts: [
      { id: 'p1', sku: 'SIM-P-01', name: 'Componente de frenagem sintético', state: 'UF-A', unit: 'Unidade 01' },
      { id: 'p2', sku: 'SIM-P-02', name: 'Filtro operacional sintético', state: 'UF-A', unit: 'Unidade 01' }
    ],
    services: [
      { id: 's1', name: 'Inspeção preventiva', description: 'Rotina simulada de inspeção', state: 'UF-A', unit: 'Unidade 01' },
      { id: 's2', name: 'Correção programada', description: 'Intervenção simulada planejada', state: 'UF-B', unit: 'Unidade 02' }
    ],
    requests: [
      {
        id: 101,
        vehicleId: 'v1',
        workshopId: 'w1',
        serviceId: 's1',
        title: 'Inspeção preventiva do sistema de frenagem',
        description: 'Solicitação sintética para demonstrar abertura, orçamento e aprovação.',
        state: 'UF-A',
        unit: 'Unidade 01',
        status: 'aberta',
        quote: null,
        events: [
          { at: 'passo 1', actor: 'Usuário operacional', from: 'início', to: 'aberta', notes: 'Solicitação registrada na simulação.' }
        ]
      },
      {
        id: 102,
        vehicleId: 'v2',
        workshopId: 'w1',
        serviceId: 's2',
        title: 'Correção programada de componente operacional',
        description: 'Caso sintético já orçado para demonstrar decisão da gestão.',
        state: 'UF-A',
        unit: 'Unidade 01',
        status: 'orcada',
        quote: { amountPoints: 1280, estimatedDays: 2, status: 'pendente', notes: 'Orçamento sintético em pontos.' },
        events: [
          { at: 'passo 1', actor: 'Usuário operacional', from: 'início', to: 'aberta', notes: 'Solicitação registrada na simulação.' },
          { at: 'passo 2', actor: 'Oficina', from: 'aberta', to: 'orcada', notes: 'Orçamento sintético enviado.' }
        ]
      },
      {
        id: 103,
        vehicleId: 'v3',
        workshopId: 'w2',
        serviceId: 's2',
        title: 'Execução de manutenção programada',
        description: 'Caso sintético aprovado e em execução para demonstrar acompanhamento.',
        state: 'UF-B',
        unit: 'Unidade 02',
        status: 'em_execucao',
        quote: { amountPoints: 940, estimatedDays: 3, status: 'aprovado', notes: 'Execução sintética autorizada.' },
        events: [
          { at: 'passo 1', actor: 'Usuário operacional', from: 'início', to: 'aberta', notes: 'Solicitação registrada na simulação.' },
          { at: 'passo 2', actor: 'Oficina', from: 'aberta', to: 'orcada', notes: 'Orçamento sintético enviado.' },
          { at: 'passo 3', actor: 'Gestão', from: 'orcada', to: 'aprovada', notes: 'Orçamento sintético aprovado.' },
          { at: 'passo 4', actor: 'Oficina', from: 'aprovada', to: 'em_execucao', notes: 'Execução iniciada.' }
        ]
      },
      {
        id: 104,
        vehicleId: 'v1',
        workshopId: 'w1',
        serviceId: 's1',
        title: 'Conclusão de revisão sintética',
        description: 'Caso sintético concluído para demonstrar histórico e relatório.',
        state: 'UF-A',
        unit: 'Unidade 01',
        status: 'concluida',
        quote: { amountPoints: 720, estimatedDays: 1, status: 'aprovado', notes: 'Serviço sintético finalizado.' },
        events: [
          { at: 'passo 1', actor: 'Usuário operacional', from: 'início', to: 'aberta', notes: 'Solicitação registrada na simulação.' },
          { at: 'passo 2', actor: 'Oficina', from: 'aberta', to: 'orcada', notes: 'Orçamento sintético enviado.' },
          { at: 'passo 3', actor: 'Gestão', from: 'orcada', to: 'aprovada', notes: 'Orçamento sintético aprovado.' },
          { at: 'passo 4', actor: 'Oficina', from: 'aprovada', to: 'em_execucao', notes: 'Execução iniciada.' },
          { at: 'passo 5', actor: 'Oficina', from: 'em_execucao', to: 'concluida', notes: 'Execução concluída.' }
        ]
      }
    ],
    audit: [
      'passo 0 · sistema: dados sintéticos carregados',
      'passo 1 · usuário operacional: solicitações de exemplo registradas',
      'passo 2 · oficina: orçamentos sintéticos anexados'
    ]
  });

  let state = createInitialState();

  const $ = (selector) => document.querySelector(selector);
  const requestList = $('#request-list');
  const requestDetail = $('#request-detail');
  const detailStatus = $('#detail-status');
  const roleSelect = $('#role-select');

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function vehicleFor(request) {
    return state.vehicles.find((vehicle) => vehicle.id === request.vehicleId);
  }

  function workshopFor(request) {
    return state.workshops.find((workshop) => workshop.id === request.workshopId);
  }

  function selectedRequest() {
    return state.requests.find((request) => request.id === state.selectedId);
  }

  function statusBadge(status) {
    return el('span', statusLabels[status] || status, `status-badge ${status}`);
  }

  function renderMetrics() {
    const count = (statuses) => state.requests.filter((request) => statuses.includes(request.status)).length;
    $('#metric-open').textContent = String(count(['aberta', 'orcada']));
    $('#metric-approved').textContent = String(count(['aprovada']));
    $('#metric-running').textContent = String(count(['em_execucao']));
    $('#metric-done').textContent = String(count(['concluida']));
  }

  function renderRequests() {
    clear(requestList);
    for (const request of state.requests) {
      const vehicle = vehicleFor(request);
      const workshop = workshopFor(request);
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `request-item${request.id === state.selectedId ? ' selected' : ''}`;
      item.setAttribute('aria-label', `Selecionar solicitação ${request.id}, ${request.title}, estado ${statusLabels[request.status]}`);
      item.addEventListener('click', () => {
        state.selectedId = request.id;
        renderAll();
      });

      const title = el('strong', `#${request.id} · ${request.title}`);
      const meta = el('span', `${vehicle.plate} · ${workshop.name} · ${request.state}/${request.unit}`, 'request-meta');
      const status = statusBadge(request.status);
      item.append(title, meta, status);
      requestList.append(item);
    }
  }

  function appendEventList(container, events) {
    const list = el('ol', '', 'event-list');
    for (const event of events) {
      list.append(el('li', `${event.at} · ${event.actor}: ${event.from} → ${event.to}${event.notes ? ` · ${event.notes}` : ''}`));
    }
    container.append(el('h4', 'Eventos da solicitação'));
    container.append(list);
  }

  function appendQuoteForm(container, request) {
    const panel = el('div', '', 'action-panel');
    panel.append(el('h4', 'Enviar orçamento simulado'));
    const form = document.createElement('form');

    const amountLabel = document.createElement('label');
    amountLabel.textContent = 'Valor em pontos SIMULADO';
    const amount = document.createElement('input');
    amount.name = 'amountPoints';
    amount.type = 'number';
    amount.min = '1';
    amount.step = '1';
    amount.value = '900';
    amount.required = true;
    amountLabel.append(amount);

    const daysLabel = document.createElement('label');
    daysLabel.textContent = 'Dias estimados SIMULADO';
    const days = document.createElement('input');
    days.name = 'estimatedDays';
    days.type = 'number';
    days.min = '1';
    days.step = '1';
    days.value = '2';
    days.required = true;
    daysLabel.append(days);

    const notesLabel = document.createElement('label');
    notesLabel.textContent = 'Observação sintética';
    notesLabel.className = 'wide';
    const notes = document.createElement('input');
    notes.name = 'notes';
    notes.value = 'Orçamento gerado na demonstração.';
    notesLabel.append(notes);

    const submit = el('button', 'Enviar orçamento', 'button primary');
    submit.type = 'submit';
    const row = el('div', '', 'action-row');
    row.append(submit);

    form.append(amountLabel, daysLabel, notesLabel, row);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amountPoints = Number(amount.value);
      const estimatedDays = Number(days.value);
      if (!Number.isFinite(amountPoints) || amountPoints <= 0 || !Number.isFinite(estimatedDays) || estimatedDays <= 0) {
        appendInlineMessage(panel, 'Informe valores sintéticos positivos para enviar o orçamento.');
        return;
      }
      request.quote = {
        amountPoints,
        estimatedDays,
        status: 'pendente',
        notes: notes.value || 'Orçamento sintético.'
      };
      transition(request, 'orcada', 'Orçamento sintético enviado pela oficina.');
    });
    panel.append(form);
    container.append(panel);
  }

  function actionButton(label, className, handler) {
    const button = el('button', label, className);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }

  function appendDecisionActions(container, request) {
    const panel = el('div', '', 'action-panel');
    panel.append(el('h4', 'Decisão da gestão'));
    const row = el('div', '', 'action-row');
    row.append(
      actionButton('Aprovar orçamento simulado', 'button primary', () => {
        if (request.quote) request.quote.status = 'aprovado';
        transition(request, 'aprovada', 'Orçamento sintético aprovado pela gestão.');
      }),
      actionButton('Rejeitar orçamento simulado', 'button danger', () => {
        if (request.quote) request.quote.status = 'rejeitado';
        transition(request, 'rejeitada', 'Orçamento sintético rejeitado pela gestão.');
      })
    );
    panel.append(row);
    container.append(panel);
  }

  function appendSimpleAction(container, request, label, nextStatus, note) {
    const panel = el('div', '', 'action-panel');
    panel.append(el('h4', 'Ação operacional'));
    const row = el('div', '', 'action-row');
    row.append(actionButton(label, 'button primary', () => transition(request, nextStatus, note)));
    panel.append(row);
    container.append(panel);
  }

  function appendNoAction(container, request) {
    const panel = el('div', '', 'action-panel');
    panel.append(el('h4', 'Ações para o perfil selecionado'));
    panel.append(el('p', `Nenhuma ação disponível para ${roleNames[roleSelect.value]} no estado “${statusLabels[request.status]}”.`, 'muted'));
    container.append(panel);
  }

  function renderDetail() {
    const request = selectedRequest();
    clear(requestDetail);
    clear(detailStatus);
    if (!request) {
      detailStatus.textContent = 'selecione';
      requestDetail.append(el('p', 'Selecione uma solicitação para visualizar eventos e ações disponíveis.', 'muted'));
      return;
    }

    detailStatus.textContent = statusLabels[request.status];
    detailStatus.className = `status-badge ${request.status}`;

    const titleRow = el('div', '', 'detail-title-row');
    titleRow.append(el('h4', `#${request.id} · ${request.title}`), statusBadge(request.status));
    requestDetail.append(titleRow);
    requestDetail.append(el('p', request.description));

    const vehicle = vehicleFor(request);
    const workshop = workshopFor(request);
    requestDetail.append(el('p', `${vehicle.plate} · ${vehicle.model} · ${workshop.name} · ${request.state}/${request.unit}`, 'muted'));

    if (request.quote) {
      requestDetail.append(el('p', `Orçamento SIMULADO: ${request.quote.amountPoints} pontos · ${request.quote.estimatedDays} dia(s) · ${request.quote.status}`));
    } else {
      requestDetail.append(el('p', 'Ainda sem orçamento nesta simulação.', 'muted'));
    }

    appendEventList(requestDetail, request.events);

    const role = roleSelect.value;
    if (role === 'oficina' && request.status === 'aberta') appendQuoteForm(requestDetail, request);
    else if ((role === 'gestor' || role === 'admin') && request.status === 'orcada') appendDecisionActions(requestDetail, request);
    else if (role === 'oficina' && request.status === 'aprovada') appendSimpleAction(requestDetail, request, 'Iniciar execução', 'em_execucao', 'Execução iniciada pela oficina.');
    else if (role === 'oficina' && request.status === 'em_execucao') appendSimpleAction(requestDetail, request, 'Concluir execução', 'concluida', 'Execução concluída pela oficina.');
    else appendNoAction(requestDetail, request);
  }

  function transition(request, nextStatus, note) {
    const actor = roleNames[roleSelect.value];
    const from = request.status;
    state.step += 1;
    request.status = nextStatus;
    request.events.push({
      at: `passo ${state.step}`,
      actor,
      from,
      to: nextStatus,
      notes: note
    });
    state.audit.unshift(`passo ${state.step} · ${actor.toLowerCase()}: solicitação #${request.id} de ${statusLabels[from]} para ${statusLabels[nextStatus]}`);
    renderAll();
  }

  function appendInlineMessage(panel, message) {
    const previous = panel.querySelector('.inline-message');
    if (previous) previous.remove();
    panel.append(el('p', message, 'inline-message'));
  }

  function renderReport() {
    const container = $('#status-report');
    clear(container);
    const statuses = ['aberta', 'orcada', 'aprovada', 'em_execucao', 'concluida', 'rejeitada'];
    const max = Math.max(1, ...statuses.map((status) => state.requests.filter((request) => request.status === status).length));
    for (const status of statuses) {
      const count = state.requests.filter((request) => request.status === status).length;
      const row = el('div', '', 'report-row');
      row.append(el('span', statusLabels[status], 'report-label'));
      const bar = el('div', '', 'report-bar');
      const fill = document.createElement('span');
      fill.style.width = count === 0 ? '0%' : `${Math.max(4, (count / max) * 100)}%`;
      bar.append(fill);
      row.append(bar, el('strong', String(count)));
      container.append(row);
    }
  }

  function renderAudit() {
    const list = $('#audit-log');
    clear(list);
    const entries = state.audit.slice(0, 8);
    for (const entry of entries) list.append(el('li', entry));
  }

  function renderCatalog() {
    const body = $('#catalog-body');
    clear(body);
    const rows = [
      ...state.vehicles.map((item) => ['veículo', item.plate, `${item.model} · ${item.year}`, item.state, item.unit]),
      ...state.workshops.map((item) => ['oficina', item.document, item.name, item.state, item.unit]),
      ...state.parts.map((item) => ['peça', item.sku, item.name, item.state, item.unit]),
      ...state.services.map((item) => ['serviço', item.name, item.description, item.state, item.unit])
    ];
    for (const rowData of rows) {
      const row = document.createElement('tr');
      for (const cellText of rowData) row.append(el('td', cellText));
      body.append(row);
    }
  }

  function exportCsv() {
    const header = 'simulado,id,titulo,status,uf,unidade,pontos_orcamento,dias_estimados';
    const lines = state.requests.map((request) => [
      'SIMULADO',
      request.id,
      `"${request.title.replaceAll('"', '""')}"`,
      statusLabels[request.status],
      request.state,
      `"${request.unit}"`,
      request.quote ? request.quote.amountPoints : '',
      request.quote ? request.quote.estimatedDays : ''
    ].join(','));
    const blob = new Blob([`${header}\n${lines.join('\n')}\n`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'relatorio-simulado.csv';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    state.step += 1;
    state.audit.unshift(`passo ${state.step} · sistema: CSV sintético exportado no navegador`);
    renderAudit();
  }

  function renderAll() {
    renderMetrics();
    renderRequests();
    renderDetail();
    renderReport();
    renderAudit();
    renderCatalog();
  }

  roleSelect.addEventListener('change', renderAll);
  $('#reset-demo').addEventListener('click', () => {
    state = createInitialState();
    renderAll();
  });
  $('#export-csv').addEventListener('click', exportCsv);

  renderAll();
})();
