(function () {
  'use strict';

  const data = globalThis.VITRINE_REPLAY;
  const startButton = document.getElementById('iniciar-replay');
  const showAllButton = document.getElementById('mostrar-trilha');
  const timeline = document.getElementById('timeline');
  const status = document.getElementById('status-replay');
  const progress = document.getElementById('replay-progress');
  const timers = [];

  if (!data || !Array.isArray(data.trilha)) {
    status.textContent = 'Não foi possível carregar os dados embutidos do replay.';
    startButton.disabled = true;
    showAllButton.disabled = true;
    return;
  }

  function setAll(attribute, value) {
    document.querySelectorAll(`[${attribute}]`).forEach(node => {
      node.textContent = String(value);
    });
  }

  function fillNumbers() {
    setAll('data-testes-aprovados', data.verificacao.testes.pass);
    setAll('data-testes-total', data.verificacao.testes.total);
    setAll('data-eventos-total', data.metricas.totalEventosRecebidos);
    setAll('data-eventos-unicos', data.metricas.totalEventosRecebidos);
    setAll('data-duracao-harness', data.metricas.durationMs);
    setAll('data-cenarios-aprovados', data.verificacao.harness.cenariosAprovados);
    setAll('data-cenarios-total', data.verificacao.harness.cenariosTotal);
    setAll('data-duplicados', data.metricas.eventosDuplicadosDescartados);
    setAll('data-acks', data.metricas.eventosAcked);
  }

  function clearTimers() {
    while (timers.length) clearTimeout(timers.pop());
  }

  function resetReplay() {
    clearTimers();
    timeline.replaceChildren();
    progress.style.inlineSize = '0%';
  }

  function shortId(value) {
    if (typeof value !== 'string') return value;
    if (!/^(?:ord|evt)-/.test(value)) return value;
    return `${value.slice(0, 12)}…${value.slice(-6)}`;
  }

  function compactDetails(details) {
    if (!details || typeof details !== 'object') return null;
    const compact = {};
    for (const [key, value] of Object.entries(details)) {
      if (key === 'acknowledgedIds' || key === 'duplicateIds') {
        compact[key] = Array.isArray(value) ? value.map(shortId) : value;
      } else if (/orderid|eventoduplicado|fluxofelizorderid|cancelamentoorderid|^id$/i.test(key)) {
        compact[key] = shortId(value);
      } else if (Array.isArray(value) && value.length > 8) {
        compact[key] = `[${value.length} itens]`;
      } else {
        compact[key] = value;
      }
    }
    return Object.keys(compact).length ? compact : null;
  }

  function createMeta(text, className) {
    const item = document.createElement('span');
    item.className = className;
    item.textContent = text;
    return item;
  }

  function renderEntry(entry, index) {
    const first = Date.parse(data.trilha[0].timestamp);
    const current = Date.parse(entry.timestamp);
    const delta = Number.isFinite(current) && Number.isFinite(first) ? Math.max(0, current - first) : 0;

    const item = document.createElement('li');
    item.className = 'timeline-item';
    item.dataset.kind = entry.type;

    const time = document.createElement('span');
    time.className = 'timeline-time';
    time.textContent = `+${delta} ms`;

    const body = document.createElement('div');
    const message = document.createElement('p');
    message.className = 'timeline-message';
    message.textContent = entry.message;

    const meta = document.createElement('div');
    meta.className = 'timeline-meta';
    meta.append(createMeta(entry.type, 'timeline-kind'));
    if (entry.details && entry.details.code) {
      meta.append(createMeta(entry.details.code, 'timeline-code'));
    }

    body.append(message, meta);
    const details = compactDetails(entry.details);
    if (details) {
      const pre = document.createElement('pre');
      pre.className = 'timeline-details';
      pre.textContent = JSON.stringify(details, null, 2);
      body.append(pre);
    }

    item.append(time, body);
    timeline.append(item);
    updateProgress(index + 1);
  }

  function updateProgress(done) {
    const percent = Math.round((done / data.trilha.length) * 100);
    progress.style.inlineSize = `${percent}%`;
  }

  function finish() {
    startButton.disabled = false;
    startButton.textContent = 'Repetir replay';
    showAllButton.disabled = false;
    status.textContent = `Replay concluído: ${data.trilha.length} registros da trilha, veredito ${data.fonte.veredito}.`;
  }

  function delayFor(previous, current) {
    if (!previous) return 240;
    const realDelta = Math.max(0, Date.parse(current.timestamp) - Date.parse(previous.timestamp));
    return Math.min(320, Math.max(90, realDelta * 8));
  }

  function playReplay() {
    resetReplay();
    startButton.disabled = true;
    showAllButton.disabled = true;
    status.textContent = 'Reproduzindo trilha em ritmo reduzido para leitura…';

    data.trilha.forEach((entry, index) => {
      const previous = index ? data.trilha[index - 1] : null;
      const elapsed = data.trilha.slice(0, index).reduce((total, item, itemIndex) => {
        return total + delayFor(itemIndex ? data.trilha[itemIndex - 1] : null, item);
      }, 0);
      const timer = setTimeout(() => {
        renderEntry(entry, index);
        if (index === data.trilha.length - 1) finish();
      }, elapsed + delayFor(previous, entry));
      timers.push(timer);
    });
  }

  function showCompleteTrail() {
    resetReplay();
    data.trilha.forEach((entry, index) => renderEntry(entry, index));
    finish();
  }

  fillNumbers();
  startButton.addEventListener('click', playReplay);
  showAllButton.addEventListener('click', showCompleteTrail);
}());
