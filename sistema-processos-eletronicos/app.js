(() => {
  const motor = globalThis.VitrineMotor;
  let state;
  let selectedId;
  let notice = null;
  let filters = { numero: '', assunto: '', caixa: '' };

  const nodes = {};

  function el(tag, options = {}) {
    const element = document.createElement(tag);
    if (options.className) element.className = options.className;
    if (options.text !== undefined) element.textContent = options.text;
    if (options.attrs) {
      for (const [key, value] of Object.entries(options.attrs)) {
        if (value !== null && value !== undefined) element.setAttribute(key, String(value));
      }
    }
    return element;
  }

  function appendChildren(parent, children) {
    for (const child of children) parent.appendChild(child);
    return parent;
  }

  function formatDate(value) {
    if (!value) return '—';
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(new Date(`${value}T00:00:00`));
  }

  function formatDateTime(value) {
    if (!value) return '—';
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
  }

  function sectorName(id) {
    return motor.sectorById(state, id)?.name || 'Setor não identificado';
  }

  function statusLabel(process) {
    if (process.status === 'aberto' && process.pendingReceipt) return 'pendente de recebimento';
    if (process.status === 'aberto') return 'recebido/em trabalho';
    if (process.status === 'concluido') return 'concluído';
    return 'arquivado';
  }

  function statusClass(process) {
    if (process.status === 'aberto' && process.pendingReceipt) return 'status-pill warning';
    if (process.status === 'concluido' || process.status === 'arquivado') return 'status-pill success';
    return 'status-pill';
  }

  function movementLabel(type) {
    return {
      autuacao: 'autuação',
      envio: 'envio entre setores',
      recebimento: 'recebimento',
      conclusao: 'conclusão',
      arquivamento: 'arquivamento'
    }[type] || type;
  }

  async function sha256Hex(text) {
    if (!globalThis.crypto?.subtle) {
      throw new Error('WebCrypto indisponível neste navegador; a assinatura simulada não pode ser calculada.');
    }
    const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  function setNotice(message, isError = false) {
    notice = message ? { message, isError } : null;
  }

  async function runAction(action, successMessage) {
    try {
      await action();
      setNotice(successMessage);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Erro inesperado na simulação.', true);
    }
    renderAll();
  }

  function renderMetrics() {
    const metrics = motor.dashboard(state);
    const items = [
      ['pendentes', 'pendentes de recebimento'],
      ['recebidos', 'recebidos/em trabalho'],
      ['concluidos', 'concluídos'],
      ['arquivados', 'arquivados']
    ];
    nodes.metrics.replaceChildren(...items.map(([key, label]) => appendChildren(el('div', { className: 'metric-card' }), [
      el('strong', { text: String(metrics[key]) }),
      el('span', { text: label }),
      el('small', { text: 'SIMULADO' })
    ])));
  }

  function renderProcessList() {
    const processes = motor.searchProcesses(state, filters);
    if (!processes.length) {
      nodes.list.replaceChildren(el('p', { className: 'empty-state', text: 'Nenhum processo simulado encontrado com os filtros aplicados.' }));
      return;
    }
    nodes.list.replaceChildren(...processes.map((process) => {
      const button = el('button', {
        className: 'process-item',
        attrs: { type: 'button', 'aria-current': process.id === selectedId ? 'true' : 'false' }
      });
      appendChildren(button, [
        el('strong', { text: process.number }),
        el('span', { text: process.subject }),
        el('small', { text: `${statusLabel(process)} • ${sectorName(process.currentSectorId)}` })
      ]);
      button.addEventListener('click', () => {
        selectedId = process.id;
        setNotice(null);
        renderAll();
      });
      const wrapper = el('div', { attrs: { role: 'listitem' } });
      wrapper.appendChild(button);
      return wrapper;
    }));
  }

  function metaItem(label, value) {
    return appendChildren(el('div', { className: 'meta-item' }), [
      el('span', { text: label }),
      el('strong', { text: value })
    ]);
  }

  function renderDocuments(process, documents) {
    const section = el('section', { className: 'detail-section' });
    section.appendChild(el('h4', { text: 'Documentos e assinatura simples' }));
    if (!documents.length) {
      section.appendChild(el('p', { className: 'empty-state', text: 'Ainda não há documentos neste processo simulado.' }));
    }
    for (const documento of documents) {
      const box = el('div', { className: 'document-box' });
      const heading = el('div', { className: 'section-heading compact' });
      appendChildren(heading, [
        appendChildren(el('div'), [
          el('strong', { text: `${documento.title} • versão ${documento.version}` }),
          el('p', { className: 'hash-text', text: `Situação: ${documento.status}` })
        ]),
        el('span', { className: documento.status === 'assinado' ? 'status-pill success' : 'status-pill warning', text: documento.status })
      ]);
      box.appendChild(heading);
      box.appendChild(el('div', { className: 'document-content', text: documento.content }));
      if (documento.signatureHash) {
        box.appendChild(el('p', { className: 'hash-text', text: `SHA-256 da assinatura simples: ${documento.signatureHash}` }));
        box.appendChild(el('p', { text: `Assinado em ${formatDateTime(documento.signedAt)} por perfil gestor demonstrativo.` }));
      }
      if (documento.status !== 'assinado' && process.status === 'aberto' && !process.pendingReceipt) {
        const editLabel = el('label', { text: 'Editar conteúdo do rascunho', attrs: { for: `edit-${documento.id}` } });
        const editArea = el('textarea', { attrs: { id: `edit-${documento.id}`, rows: '5', maxlength: '20000' } });
        editArea.value = documento.content;
        const editButtons = el('div', { className: 'action-grid' });
        const saveButton = el('button', { className: 'secondary-button', text: 'Salvar nova versão', attrs: { type: 'button' } });
        saveButton.addEventListener('click', () => runAction(() => {
          motor.updateDocument(state, documento.id, { title: documento.title, content: editArea.value });
        }, 'Documento simulado versionado.'));
        const signButton = el('button', { className: 'action-button', text: 'Assinar com hash SHA-256', attrs: { type: 'button' } });
        signButton.addEventListener('click', () => runAction(async () => {
          const payload = motor.signaturePayload(process, documento);
          motor.applySignature(state, documento.id, await sha256Hex(payload));
        }, 'Documento simulado assinado com hash SHA-256.'));
        appendChildren(editButtons, [saveButton, signButton]);
        appendChildren(box, [editLabel, editArea, editButtons]);
      }
      section.appendChild(box);
    }

    if (process.status === 'aberto' && !process.pendingReceipt) {
      const form = el('form', { className: 'inline-form' });
      const templateSelect = el('select', { attrs: { id: 'novo-doc-modelo', required: 'required' } });
      for (const template of state.templates) {
        templateSelect.appendChild(el('option', { text: template.name, attrs: { value: template.id } }));
      }
      const titleInput = el('input', { attrs: { id: 'novo-doc-titulo', required: 'required', minlength: '3', maxlength: '160', value: 'Documento demonstrativo' } });
      const submit = el('button', { className: 'action-button', text: 'Gerar documento', attrs: { type: 'submit' } });
      appendChildren(form, [
        appendChildren(el('div', { className: 'field' }), [el('label', { text: 'Modelo', attrs: { for: 'novo-doc-modelo' } }), templateSelect]),
        appendChildren(el('div', { className: 'field' }), [el('label', { text: 'Título', attrs: { for: 'novo-doc-titulo' } }), titleInput]),
        el('span'),
        submit
      ]);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        runAction(() => {
          motor.createDocument(state, process.id, { templateId: templateSelect.value, title: titleInput.value });
        }, 'Documento simulado gerado a partir do modelo.');
      });
      section.appendChild(form);
    }
    return section;
  }

  function renderAttachments(attachments) {
    const section = el('section', { className: 'detail-section' });
    section.appendChild(el('h4', { text: 'Anexos demonstrativos' }));
    if (!attachments.length) {
      section.appendChild(el('p', { className: 'empty-state', text: 'Nenhum anexo neste processo simulado. Na POC real, PDF, Word e imagens passam por validação de tipo, tamanho e hash.' }));
      return section;
    }
    const list = el('ul', { className: 'compact-list' });
    for (const attachment of attachments) {
      list.appendChild(el('li', { text: `${attachment.originalName} • ${Math.round(attachment.size / 1024)} KB • SHA-256 ${attachment.sha256.slice(0, 16)}… • SIMULADO` }));
    }
    section.appendChild(list);
    return section;
  }

  function renderActions(process) {
    const section = el('section', { className: 'detail-section' });
    section.appendChild(el('h4', { text: 'Ações do fluxo' }));
    if (process.status === 'arquivado') {
      section.appendChild(el('p', { className: 'empty-state', text: 'Processo arquivado. Ele permanece recuperável pela pesquisa, como na POC real.' }));
      return section;
    }
    if (process.pendingReceipt) {
      const receiveButton = el('button', { className: 'action-button', text: 'Receber no setor atual', attrs: { type: 'button' } });
      receiveButton.addEventListener('click', () => runAction(() => motor.receiveProcess(state, process.id), 'Recebimento simulado confirmado.'));
      section.appendChild(receiveButton);
      section.appendChild(el('p', { text: 'Enquanto o recebimento estiver pendente, edição, assinatura, nova tramitação e conclusão ficam bloqueadas — regra replicada da POC real.' }));
      return section;
    }
    if (process.status === 'aberto') {
      const form = el('form', { className: 'inline-form' });
      const sectorSelect = el('select', { attrs: { id: 'destino-tramitacao', required: 'required' } });
      for (const sector of state.sectors.filter((item) => item.id !== process.currentSectorId)) {
        sectorSelect.appendChild(el('option', { text: sector.name, attrs: { value: sector.id } }));
      }
      const dueInput = el('input', { attrs: { id: 'prazo-tramitacao', type: 'date', required: 'required' } });
      dueInput.value = process.dueDate || motor.todayPlus(7);
      const noteInput = el('input', { attrs: { id: 'nota-tramitacao', maxlength: '1000', value: 'Encaminhamento fictício' } });
      const sendButton = el('button', { className: 'action-button', text: 'Tramitar', attrs: { type: 'submit' } });
      appendChildren(form, [
        appendChildren(el('div', { className: 'field' }), [el('label', { text: 'Destino', attrs: { for: 'destino-tramitacao' } }), sectorSelect]),
        appendChildren(el('div', { className: 'field' }), [el('label', { text: 'Prazo', attrs: { for: 'prazo-tramitacao' } }), dueInput]),
        appendChildren(el('div', { className: 'field' }), [el('label', { text: 'Nota', attrs: { for: 'nota-tramitacao' } }), noteInput]),
        sendButton
      ]);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        runAction(() => motor.sendProcess(state, process.id, { toSectorId: sectorSelect.value, dueDate: dueInput.value, note: noteInput.value }), 'Tramitação simulada registrada.');
      });
      section.appendChild(form);
      const concludeButton = el('button', { className: 'secondary-button', text: 'Concluir processo', attrs: { type: 'button' } });
      concludeButton.addEventListener('click', () => runAction(() => motor.concludeProcess(state, process.id), 'Processo simulado concluído.'));
      const actions = el('div', { className: 'action-grid' });
      actions.appendChild(concludeButton);
      section.appendChild(actions);
      return section;
    }
    if (process.status === 'concluido') {
      const archiveButton = el('button', { className: 'action-button', text: 'Arquivar processo', attrs: { type: 'button' } });
      archiveButton.addEventListener('click', () => runAction(() => motor.archiveProcess(state, process.id), 'Processo simulado arquivado.'));
      section.appendChild(archiveButton);
    }
    return section;
  }

  function renderTimeline(movements) {
    const section = el('section', { className: 'detail-section' });
    section.appendChild(el('h4', { text: 'Histórico de movimentações' }));
    const list = el('ol', { className: 'timeline' });
    for (const movement of movements) {
      const item = el('li');
      appendChildren(item, [
        el('strong', { text: movementLabel(movement.type) }),
        el('span', { text: `${sectorName(movement.fromSectorId)} → ${sectorName(movement.toSectorId)}` }),
        el('small', { text: `${formatDateTime(movement.createdAt)}${movement.note ? ` • ${movement.note}` : ''}` })
      ]);
      list.appendChild(item);
    }
    section.appendChild(list);
    return section;
  }

  function renderDetail() {
    if (!selectedId) {
      nodes.detail.replaceChildren(el('p', { className: 'empty-state', text: 'Selecione um processo simulado para ver o detalhe.' }));
      return;
    }
    let detail;
    try {
      detail = motor.detail(state, selectedId);
    } catch {
      selectedId = state.processes[0]?.id;
      detail = selectedId ? motor.detail(state, selectedId) : null;
    }
    if (!detail) {
      nodes.detail.replaceChildren(el('p', { className: 'empty-state', text: 'Nenhum processo disponível.' }));
      return;
    }
    const { process, documents, attachments, movements } = detail;
    const header = el('div', { className: 'detail-header' });
    appendChildren(header, [
      appendChildren(el('div'), [
        el('p', { className: 'eyebrow', text: 'detalhe SIMULADO' }),
        el('h3', { text: `${process.number} — ${process.subject}`, attrs: { id: 'detalhe-title' } }),
        el('p', { text: process.description })
      ]),
      el('span', { className: statusClass(process), text: statusLabel(process) })
    ]);

    const meta = el('div', { className: 'meta-grid' });
    appendChildren(meta, [
      metaItem('Interessado fictício', process.interested),
      metaItem('Setor atual', sectorName(process.currentSectorId)),
      metaItem('Prazo', formatDate(process.dueDate)),
      metaItem('Autuado em', formatDateTime(process.createdAt))
    ]);

    const feedback = el('p', {
      className: notice?.isError ? 'feedback error' : 'feedback',
      text: notice?.message || '',
      attrs: { role: notice?.isError ? 'alert' : 'status' }
    });

    nodes.detail.replaceChildren(
      header,
      meta,
      feedback,
      renderActions(process),
      renderDocuments(process, documents),
      renderAttachments(attachments),
      renderTimeline(movements)
    );
  }

  function renderAll() {
    renderMetrics();
    renderProcessList();
    renderDetail();
  }

  function populateSectorForm() {
    const select = nodes.newSector;
    select.replaceChildren(...state.sectors.map((sector) => el('option', { text: sector.name, attrs: { value: sector.id } })));
    nodes.newDueDate.value = motor.todayPlus(10);
  }

  function resetDemo() {
    state = motor.createInitialState();
    selectedId = state.processes[0]?.id || null;
    filters = { numero: '', assunto: '', caixa: '' };
    nodes.filterNumber.value = '';
    nodes.filterSubject.value = '';
    nodes.filterBox.value = '';
    setNotice('Simulação reiniciada com dados fictícios.');
    renderAll();
  }

  function bindStaticForms() {
    nodes.searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      filters = {
        numero: nodes.filterNumber.value,
        assunto: nodes.filterSubject.value,
        caixa: nodes.filterBox.value
      };
      renderProcessList();
    });
    nodes.newForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(nodes.newForm);
      runAction(() => {
        const process = motor.createProcess(state, {
          interested: form.get('interested'),
          subject: form.get('subject'),
          description: form.get('description'),
          sectorId: form.get('sectorId'),
          dueDate: form.get('dueDate')
        });
        selectedId = process.id;
      }, 'Processo simulado autuado com numeração única.');
    });
    nodes.resetButton.addEventListener('click', resetDemo);
  }

  function init() {
    if (!motor) {
      nodes.detail = document.getElementById('detalhe-processo');
      nodes.detail.replaceChildren(el('p', { className: 'error-state', text: 'Motor simulado não carregado.' }));
      return;
    }
    nodes.metrics = document.getElementById('painel-metricas');
    nodes.list = document.getElementById('lista-processos');
    nodes.detail = document.getElementById('detalhe-processo');
    nodes.searchForm = document.getElementById('form-pesquisa');
    nodes.filterNumber = document.getElementById('filtro-numero');
    nodes.filterSubject = document.getElementById('filtro-assunto');
    nodes.filterBox = document.getElementById('filtro-caixa');
    nodes.newForm = document.getElementById('form-autuacao');
    nodes.newSector = document.getElementById('novo-setor');
    nodes.newDueDate = document.getElementById('novo-prazo');
    nodes.resetButton = document.getElementById('reiniciar-demo');
    state = motor.createInitialState();
    selectedId = state.processes[0]?.id || null;
    populateSectorForm();
    bindStaticForms();
    renderAll();
  }

  globalThis.VitrineTestUtils = Object.freeze({ sha256Hex });

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', init);
  }
})();
