(() => {
  'use strict';

  const demo = globalThis.VitrineAgendamentoSimulada.createDemo();
  const runButton = document.querySelector('#run-proof');
  const resetButton = document.querySelector('#reset-demo');
  const demoStatus = document.querySelector('#demo-status');
  const emptyState = document.querySelector('#empty-state');
  const resultContent = document.querySelector('#result-content');
  const statusMessage = document.querySelector('#status-message');
  const errorMessage = document.querySelector('#error-message');
  const timeline = document.querySelector('#event-timeline');
  const remindersBody = document.querySelector('#reminders-body');
  const payloadPreview = document.querySelector('#payload-preview');

  const metricTargets = {
    whatsapp: document.querySelector('#metric-whatsapp'),
    email: document.querySelector('#metric-email'),
    createdReminders: document.querySelector('#metric-created-reminders'),
    cancelledReminders: document.querySelector('#metric-cancelled-reminders'),
    rescheduledReminders: document.querySelector('#metric-rescheduled-reminders'),
    duplicates: document.querySelector('#metric-duplicates')
  };

  const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo'
  });

  function renderVerificationMetrics() {
    const metrics = globalThis.VITRINE_VERIFICACAO || {};
    const values = {
      testes: metrics.testes || 'pendente de medição',
      cenario: metrics.cenario || 'pendente de medição',
      estatica: metrics.estatica || 'pendente de medição',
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
    resetButton.disabled = isLoading;
    runButton.setAttribute('aria-busy', String(isLoading));
    runButton.textContent = isLoading ? 'Executando…' : 'Executar prova simulada completa';
  }

  function clearError() {
    errorMessage.hidden = true;
    errorMessage.textContent = '';
  }

  function showError(error) {
    errorMessage.hidden = false;
    errorMessage.textContent = error.message || String(error);
    statusMessage.textContent = 'A execução falhou; nenhum resultado foi assumido.';
    demoStatus.textContent = 'falha';
    demoStatus.className = 'status-pill status-failed';
  }

  function formatIso(iso) {
    if (!iso) return '—';
    return dateTimeFormatter.format(new Date(iso));
  }

  function appendTextCell(row, value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    row.append(cell);
  }

  function renderTimeline(items) {
    timeline.replaceChildren();
    for (const item of items) {
      const line = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = `${item.ordem}. ${item.titulo}`;
      const detail = document.createElement('span');
      detail.className = 'timeline-meta';
      detail.textContent = `${item.fase} — ${item.detalhe}`;
      line.append(title, detail);
      timeline.append(line);
    }
  }

  function renderReminderRows(result) {
    remindersBody.replaceChildren();
    const rows = [];

    for (const lembrete of result.criacao.registros.agendamentos) {
      rows.push({
        cenario: 'criação',
        template: lembrete.template,
        rotulo: lembrete.rotulo,
        disparaEmIso: lembrete.disparaEmIso,
        estado: 'ativo no cenário isolado'
      });
    }

    for (const lembrete of result.lembretesAntesCancelamento) {
      rows.push({
        cenario: 'cancelamento',
        template: lembrete.template,
        rotulo: lembrete.rotulo,
        disparaEmIso: lembrete.disparaEmIso,
        estado: 'cancelado antes do disparo'
      });
    }

    for (const lembrete of result.lembretesAntesRemarcacao) {
      rows.push({
        cenario: 'remarcação',
        template: lembrete.template,
        rotulo: lembrete.rotulo,
        disparaEmIso: lembrete.disparaEmIso,
        estado: 'substituído pela remarcação'
      });
    }

    for (const lembrete of result.remarcacao.registros.agendamentos) {
      rows.push({
        cenario: 'remarcação',
        template: lembrete.template,
        rotulo: lembrete.rotulo,
        disparaEmIso: lembrete.disparaEmIso,
        estado: 'novo lembrete ativo'
      });
    }

    for (const item of rows) {
      const row = document.createElement('tr');
      appendTextCell(row, item.cenario);
      appendTextCell(row, item.template);
      appendTextCell(row, item.rotulo);
      appendTextCell(row, formatIso(item.disparaEmIso));
      appendTextCell(row, item.estado);
      remindersBody.append(row);
    }
  }

  function renderPayload(result) {
    const payload = result.criacao.registros.whatsapp[0];
    payloadPreview.textContent = JSON.stringify(payload, null, 2);
  }

  function renderResult(result) {
    emptyState.hidden = true;
    resultContent.hidden = false;
    demoStatus.textContent = 'simulado com sucesso';
    demoStatus.className = 'status-pill status-proved';

    metricTargets.whatsapp.textContent = String(result.totais.whatsapp);
    metricTargets.email.textContent = String(result.totais.emails);
    metricTargets.createdReminders.textContent = String(result.totais.lembretesCriacao);
    metricTargets.cancelledReminders.textContent = String(result.totais.lembretesAposCancelamento);
    metricTargets.rescheduledReminders.textContent = String(result.totais.lembretesAposRemarcacao);
    metricTargets.duplicates.textContent = String(result.totais.duplicidadesIgnoradas);

    renderTimeline(result.trilha);
    renderReminderRows(result);
    renderPayload(result);

    const assinatura = result.assinatura.aceita && result.assinatura.invalidaRejeitada
      ? 'assinatura válida aceita e inválida rejeitada'
      : 'falha na demonstração de assinatura';
    statusMessage.textContent = `Prova SIMULADO executada no navegador: ${result.totais.cenarios} cenários, ${assinatura}.`;
  }

  function resetDemo() {
    clearError();
    emptyState.hidden = false;
    resultContent.hidden = true;
    demoStatus.textContent = 'aguardando';
    demoStatus.className = 'status-pill status-pending';
    statusMessage.textContent = 'Pronto para executar a prova simulada.';
    payloadPreview.textContent = 'Aguardando execução.';
    timeline.replaceChildren();
    const item = document.createElement('li');
    item.textContent = 'A trilha aparecerá após a execução.';
    timeline.append(item);
    remindersBody.replaceChildren();
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 5;
    cell.textContent = 'Nenhum lembrete até a primeira execução.';
    row.append(cell);
    remindersBody.append(row);
  }

  async function runProof() {
    clearError();
    setLoading(true);
    try {
      const result = await demo.executarProvaSimulada();
      renderResult(result);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }

  runButton.addEventListener('click', runProof);
  resetButton.addEventListener('click', resetDemo);
  renderVerificationMetrics();
})();
