(() => {
  const clone = (value) => JSON.parse(JSON.stringify(value));

  function nowIso() {
    return new Date().toISOString();
  }

  function todayPlus(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }

  function requiredText(value, label, min, max) {
    const text = String(value || '').trim();
    if (text.length < min) throw new Error(`${label} é obrigatório.`);
    if (text.length > max) throw new Error(`${label} excede ${max} caracteres.`);
    return text;
  }

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) throw new Error('Use data no formato AAAA-MM-DD.');
    return value;
  }

  function createInitialState() {
    const seed = globalThis.VITRINE_DADOS_SIMULADOS;
    if (!seed) throw new Error('Dados simulados não carregados.');
    return {
      simulated: true,
      counter: 1,
      sectors: clone(seed.sectors),
      templates: clone(seed.templates),
      processes: clone(seed.processes),
      documents: clone(seed.documents),
      attachments: clone(seed.attachments),
      movements: clone(seed.movements),
      events: clone(seed.events)
    };
  }

  function nextId(state, prefix) {
    const id = `${prefix}-local-${String(state.counter).padStart(4, '0')}`;
    state.counter += 1;
    return id;
  }

  function sectorById(state, id) {
    return state.sectors.find((sector) => sector.id === id) || null;
  }

  function processById(state, id) {
    const process = state.processes.find((item) => item.id === id);
    if (!process) throw new Error('Processo não encontrado.');
    return process;
  }

  function documentsOf(state, processId) {
    return state.documents.filter((document) => document.processId === processId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  function attachmentsOf(state, processId) {
    return state.attachments.filter((attachment) => attachment.processId === processId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  function movementsOf(state, processId) {
    return state.movements.filter((movement) => movement.processId === processId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  function eventsOf(state, processId) {
    return state.events.filter((event) => event.processId === processId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  function detail(state, processId) {
    return {
      process: processById(state, processId),
      documents: documentsOf(state, processId),
      attachments: attachmentsOf(state, processId),
      movements: movementsOf(state, processId),
      events: eventsOf(state, processId)
    };
  }

  function dashboard(state) {
    const result = { pendentes: 0, recebidos: 0, concluidos: 0, arquivados: 0 };
    for (const process of state.processes) {
      if (process.status === 'aberto' && process.pendingReceipt) result.pendentes += 1;
      if (process.status === 'aberto' && !process.pendingReceipt) result.recebidos += 1;
      if (process.status === 'concluido') result.concluidos += 1;
      if (process.status === 'arquivado') result.arquivados += 1;
    }
    return result;
  }

  function addMovement(state, input) {
    const movement = {
      id: nextId(state, 'mov'),
      processId: input.processId,
      type: input.type,
      fromSectorId: input.fromSectorId || null,
      toSectorId: input.toSectorId || null,
      userId: input.userId || 'usuario-demo',
      dueDate: input.dueDate || null,
      note: input.note || '',
      createdAt: nowIso()
    };
    state.movements.push(movement);
    return movement;
  }

  function addEvent(state, input) {
    const event = {
      id: nextId(state, 'evt'),
      entityType: input.entityType,
      entityId: input.entityId,
      processId: input.processId,
      actorId: input.actorId || 'usuario-demo',
      action: input.action,
      details: input.details || {},
      createdAt: nowIso()
    };
    state.events.push(event);
    return event;
  }

  function touch(process) {
    process.updatedAt = nowIso();
  }

  function createProcess(state, input) {
    const interested = requiredText(input.interested, 'Interessado', 2, 160);
    const subject = requiredText(input.subject, 'Assunto', 3, 160);
    const description = String(input.description || '').trim().slice(0, 4000);
    const sector = sectorById(state, input.sectorId);
    if (!sector) throw new Error('Setor inicial não existe.');
    const dueDate = validDate(input.dueDate);
    const year = new Date().getFullYear();
    const count = state.processes.filter((process) => process.number.startsWith(`${year}-`)).length + 1;
    const process = {
      id: nextId(state, 'proc'),
      number: `${year}-${String(count).padStart(6, '0')}`,
      interested,
      subject,
      description,
      originSectorId: sector.id,
      currentSectorId: sector.id,
      status: 'aberto',
      pendingReceipt: false,
      dueDate,
      createdBy: 'usuario-demo',
      createdAt: nowIso(),
      updatedAt: nowIso(),
      concludedAt: null,
      archivedAt: null
    };
    state.processes.unshift(process);
    addMovement(state, { processId: process.id, type: 'autuacao', toSectorId: sector.id, dueDate, note: 'Processo autuado' });
    addEvent(state, { entityType: 'processo', entityId: process.id, processId: process.id, action: 'processo_autuado', details: { number: process.number, sector: sector.name } });
    return process;
  }

  function templateContent(template, process) {
    const data = new Date().toLocaleDateString('pt-BR');
    return template.body
      .replaceAll('{{numero}}', process.number)
      .replaceAll('{{interessado}}', process.interested)
      .replaceAll('{{assunto}}', process.subject)
      .replaceAll('{{data}}', data);
  }

  function assertProcessEditable(process) {
    if (process.status !== 'aberto') throw new Error('Processo não está aberto.');
    if (process.pendingReceipt) throw new Error('Receba o processo antes desta ação.');
  }

  function createDocument(state, processId, input) {
    const process = processById(state, processId);
    assertProcessEditable(process);
    const title = requiredText(input.title, 'Título', 3, 160);
    let content = String(input.content || '').trim();
    let templateId = null;
    if (input.templateId) {
      const template = state.templates.find((item) => item.id === input.templateId);
      if (!template) throw new Error('Modelo de documento não existe.');
      templateId = template.id;
      if (!content) content = templateContent(template, process);
    }
    if (!content) throw new Error('Conteúdo do documento é obrigatório.');
    const document = {
      id: nextId(state, 'doc'),
      processId,
      templateId,
      title,
      content,
      status: 'rascunho',
      version: 1,
      createdBy: 'usuario-demo',
      createdAt: nowIso(),
      updatedAt: nowIso(),
      signedBy: null,
      signedAt: null,
      signatureHash: null
    };
    state.documents.unshift(document);
    addEvent(state, { entityType: 'documento', entityId: document.id, processId, action: 'documento_criado', details: { title } });
    return document;
  }

  function updateDocument(state, documentId, input) {
    const document = state.documents.find((item) => item.id === documentId);
    if (!document) throw new Error('Documento não encontrado.');
    if (document.status === 'assinado') throw new Error('Documento assinado não pode ser editado.');
    const process = processById(state, document.processId);
    assertProcessEditable(process);
    document.title = requiredText(input.title, 'Título', 3, 160);
    document.content = requiredText(input.content, 'Conteúdo', 1, 20000);
    document.version += 1;
    document.updatedAt = nowIso();
    addEvent(state, { entityType: 'documento', entityId: document.id, processId: process.id, action: 'documento_editado', details: { title: document.title } });
    return document;
  }

  function signaturePayload(process, document) {
    return [process.number, document.title, document.content, document.version].join('\n');
  }

  function applySignature(state, documentId, hash) {
    const document = state.documents.find((item) => item.id === documentId);
    if (!document) throw new Error('Documento não encontrado.');
    if (document.status === 'assinado') throw new Error('Documento já está assinado.');
    const process = processById(state, document.processId);
    assertProcessEditable(process);
    if (!/^[a-f0-9]{64}$/i.test(String(hash || ''))) throw new Error('Hash SHA-256 inválido.');
    document.status = 'assinado';
    document.signedBy = 'gestor-demo';
    document.signedAt = nowIso();
    document.signatureHash = hash.toLowerCase();
    document.updatedAt = nowIso();
    addEvent(state, { entityType: 'documento', entityId: document.id, processId: process.id, actorId: 'gestor-demo', action: 'documento_assinado', details: { hash: document.signatureHash } });
    return document;
  }

  function sendProcess(state, processId, input) {
    const process = processById(state, processId);
    assertProcessEditable(process);
    const target = sectorById(state, input.toSectorId);
    if (!target) throw new Error('Setor de destino não existe.');
    if (target.id === process.currentSectorId) throw new Error('Setor de destino deve ser diferente do atual.');
    const dueDate = validDate(input.dueDate);
    const note = String(input.note || '').trim().slice(0, 1000);
    const fromSectorId = process.currentSectorId;
    process.currentSectorId = target.id;
    process.pendingReceipt = true;
    process.dueDate = dueDate;
    touch(process);
    addMovement(state, { processId, type: 'envio', fromSectorId, toSectorId: target.id, dueDate, note });
    addEvent(state, { entityType: 'processo', entityId: processId, processId, action: 'processo_enviado', details: { toSector: target.name, dueDate } });
    return process;
  }

  function receiveProcess(state, processId) {
    const process = processById(state, processId);
    if (!process.pendingReceipt) throw new Error('Processo não aguarda recebimento.');
    process.pendingReceipt = false;
    touch(process);
    addMovement(state, { processId, type: 'recebimento', toSectorId: process.currentSectorId, note: 'Recebimento confirmado' });
    addEvent(state, { entityType: 'processo', entityId: processId, processId, action: 'processo_recebido', details: {} });
    return process;
  }

  function concludeProcess(state, processId) {
    const process = processById(state, processId);
    if (process.status !== 'aberto') throw new Error('Somente processo aberto pode ser concluído.');
    assertProcessEditable(process);
    process.status = 'concluido';
    process.concludedAt = nowIso();
    touch(process);
    addMovement(state, { processId, type: 'conclusao', fromSectorId: process.currentSectorId, note: 'Processo concluído' });
    addEvent(state, { entityType: 'processo', entityId: processId, processId, action: 'processo_concluido', details: {} });
    return process;
  }

  function archiveProcess(state, processId) {
    const process = processById(state, processId);
    if (process.status !== 'concluido') throw new Error('Somente processo concluído pode ser arquivado.');
    process.status = 'arquivado';
    process.archivedAt = nowIso();
    touch(process);
    addMovement(state, { processId, type: 'arquivamento', fromSectorId: process.currentSectorId, note: 'Processo arquivado' });
    addEvent(state, { entityType: 'processo', entityId: processId, processId, action: 'processo_arquivado', details: {} });
    return process;
  }

  function searchProcesses(state, filters) {
    const numero = String(filters.numero || '').trim().toLowerCase();
    const assunto = String(filters.assunto || '').trim().toLowerCase();
    const caixa = String(filters.caixa || '').trim();
    return state.processes.filter((process) => {
      if (numero && !process.number.toLowerCase().includes(numero)) return false;
      if (assunto && !`${process.subject} ${process.interested}`.toLowerCase().includes(assunto)) return false;
      if (caixa === 'pendente' && !(process.status === 'aberto' && process.pendingReceipt)) return false;
      if (caixa === 'recebido' && !(process.status === 'aberto' && !process.pendingReceipt)) return false;
      if (caixa === 'concluido' && process.status !== 'concluido') return false;
      if (caixa === 'arquivado' && process.status !== 'arquivado') return false;
      return true;
    });
  }

  globalThis.VitrineMotor = Object.freeze({
    createInitialState,
    dashboard,
    detail,
    sectorById,
    createProcess,
    createDocument,
    updateDocument,
    signaturePayload,
    applySignature,
    sendProcess,
    receiveProcess,
    concludeProcess,
    archiveProcess,
    searchProcesses,
    todayPlus
  });
})();
