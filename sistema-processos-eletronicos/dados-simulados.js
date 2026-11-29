globalThis.VITRINE_DADOS_SIMULADOS = Object.freeze({
  origem: 'SIMULADO',
  geradoEm: '2026-11-29T00:00:00.000Z',
  sectors: [
    { id: 'setor-protocolo', name: 'Protocolo Geral', acronym: 'PRO' },
    { id: 'setor-analise', name: 'Secretaria de Análise', acronym: 'ANA' },
    { id: 'setor-gestao', name: 'Coordenação de Gestão', acronym: 'GES' },
    { id: 'setor-arquivo', name: 'Arquivo Digital', acronym: 'ARQ' }
  ],
  templates: [
    {
      id: 'modelo-oficio',
      name: 'Ofício padrão',
      description: 'Comunicação administrativa fictícia',
      body: 'OFÍCIO SIMULADO\n\nProcesso: {{numero}}\nInteressado: {{interessado}}\nAssunto: {{assunto}}\nData: {{data}}\n\nEncaminhamos o presente documento exclusivamente para demonstração do fluxo de geração e assinatura simples.'
    },
    {
      id: 'modelo-despacho',
      name: 'Despacho padrão',
      description: 'Decisão administrativa fictícia',
      body: 'DESPACHO SIMULADO\n\nProcesso: {{numero}}\nInteressado: {{interessado}}\nAssunto: {{assunto}}\nData: {{data}}\n\nApós análise fictícia, determine-se o prosseguimento conforme o fluxo demonstrativo.'
    },
    {
      id: 'modelo-parecer',
      name: 'Parecer padrão',
      description: 'Análise técnica fictícia',
      body: 'PARECER SIMULADO\n\nProcesso: {{numero}}\nInteressado: {{interessado}}\nAssunto: {{assunto}}\nData: {{data}}\n\nEste parecer fictício demonstra o preenchimento automático por modelo padronizado.'
    }
  ],
  processes: [
    {
      id: 'proc-demo-001',
      number: '2026-000001',
      interested: 'Interessado demonstrativo',
      subject: 'Análise de requerimento administrativo',
      description: 'Registro fictício usado para demonstrar trabalho em andamento.',
      originSectorId: 'setor-protocolo',
      currentSectorId: 'setor-analise',
      status: 'aberto',
      pendingReceipt: false,
      dueDate: '2026-12-10',
      createdBy: 'usuario-demo',
      createdAt: '2026-11-24T13:00:00.000Z',
      updatedAt: '2026-11-24T13:05:00.000Z',
      concludedAt: null,
      archivedAt: null
    },
    {
      id: 'proc-demo-002',
      number: '2026-000002',
      interested: 'Solicitante fictício',
      subject: 'Revisão documental de processo',
      description: 'Registro fictício usado para demonstrar recebimento pendente.',
      originSectorId: 'setor-analise',
      currentSectorId: 'setor-gestao',
      status: 'aberto',
      pendingReceipt: true,
      dueDate: '2026-12-05',
      createdBy: 'usuario-demo',
      createdAt: '2026-11-25T14:20:00.000Z',
      updatedAt: '2026-11-26T09:30:00.000Z',
      concludedAt: null,
      archivedAt: null
    },
    {
      id: 'proc-demo-003',
      number: '2026-000003',
      interested: 'Interessado simulado',
      subject: 'Solicitação de certidão administrativa',
      description: 'Registro fictício usado para demonstrar processo concluído.',
      originSectorId: 'setor-protocolo',
      currentSectorId: 'setor-arquivo',
      status: 'concluido',
      pendingReceipt: false,
      dueDate: '2026-11-30',
      createdBy: 'usuario-demo',
      createdAt: '2026-11-20T10:10:00.000Z',
      updatedAt: '2026-11-27T16:40:00.000Z',
      concludedAt: '2026-11-27T16:40:00.000Z',
      archivedAt: null
    }
  ],
  documents: [
    {
      id: 'doc-demo-001',
      processId: 'proc-demo-001',
      templateId: 'modelo-parecer',
      title: 'Parecer demonstrativo',
      content: 'PARECER SIMULADO\n\nDocumento fictício em rascunho para demonstrar edição e assinatura simples.',
      status: 'rascunho',
      version: 1,
      createdBy: 'usuario-demo',
      createdAt: '2026-11-24T13:10:00.000Z',
      updatedAt: '2026-11-24T13:10:00.000Z',
      signedBy: null,
      signedAt: null,
      signatureHash: null
    },
    {
      id: 'doc-demo-003',
      processId: 'proc-demo-003',
      templateId: 'modelo-oficio',
      title: 'Ofício de resposta simulado',
      content: 'OFÍCIO SIMULADO\n\nDocumento fictício assinado para demonstrar hash e imutabilidade.',
      status: 'assinado',
      version: 2,
      createdBy: 'usuario-demo',
      createdAt: '2026-11-20T10:20:00.000Z',
      updatedAt: '2026-11-27T16:20:00.000Z',
      signedBy: 'gestor-demo',
      signedAt: '2026-11-27T16:20:00.000Z',
      signatureHash: '9f2f4c2f0c9d44b28b3102f3db6f902eeeb95ad3eb2a7ee0b3fb9c493fa1f001'
    }
  ],
  attachments: [
    {
      id: 'anexo-demo-001',
      processId: 'proc-demo-001',
      documentId: null,
      originalName: 'documento-demonstrativo.pdf',
      mimeType: 'application/pdf',
      size: 184320,
      sha256: '7d865e959b2466918c9863afca942d0fb89d7c9ac0c99bafc3749504ded97730',
      uploadedBy: 'usuario-demo',
      createdAt: '2026-11-24T13:12:00.000Z'
    }
  ],
  movements: [
    { id: 'mov-demo-001', processId: 'proc-demo-001', type: 'autuacao', fromSectorId: null, toSectorId: 'setor-protocolo', userId: 'usuario-demo', dueDate: '2026-12-10', note: 'Processo autuado', createdAt: '2026-11-24T13:00:00.000Z' },
    { id: 'mov-demo-002', processId: 'proc-demo-001', type: 'envio', fromSectorId: 'setor-protocolo', toSectorId: 'setor-analise', userId: 'usuario-demo', dueDate: '2026-12-10', note: 'Encaminhado para análise fictícia', createdAt: '2026-11-24T13:05:00.000Z' },
    { id: 'mov-demo-003', processId: 'proc-demo-001', type: 'recebimento', fromSectorId: null, toSectorId: 'setor-analise', userId: 'usuario-demo', dueDate: null, note: 'Recebimento confirmado', createdAt: '2026-11-24T13:06:00.000Z' },
    { id: 'mov-demo-004', processId: 'proc-demo-002', type: 'autuacao', fromSectorId: null, toSectorId: 'setor-analise', userId: 'usuario-demo', dueDate: '2026-12-05', note: 'Processo autuado', createdAt: '2026-11-25T14:20:00.000Z' },
    { id: 'mov-demo-005', processId: 'proc-demo-002', type: 'envio', fromSectorId: 'setor-analise', toSectorId: 'setor-gestao', userId: 'usuario-demo', dueDate: '2026-12-05', note: 'Encaminhamento fictício para gestão', createdAt: '2026-11-26T09:30:00.000Z' },
    { id: 'mov-demo-006', processId: 'proc-demo-003', type: 'autuacao', fromSectorId: null, toSectorId: 'setor-protocolo', userId: 'usuario-demo', dueDate: '2026-11-30', note: 'Processo autuado', createdAt: '2026-11-20T10:10:00.000Z' },
    { id: 'mov-demo-007', processId: 'proc-demo-003', type: 'conclusao', fromSectorId: 'setor-arquivo', toSectorId: null, userId: 'gestor-demo', dueDate: null, note: 'Processo concluído', createdAt: '2026-11-27T16:40:00.000Z' }
  ],
  events: [
    { id: 'evt-demo-001', entityType: 'processo', entityId: 'proc-demo-001', processId: 'proc-demo-001', actorId: 'usuario-demo', action: 'processo_autuado', details: { number: '2026-000001' }, createdAt: '2026-11-24T13:00:00.000Z' },
    { id: 'evt-demo-002', entityType: 'documento', entityId: 'doc-demo-001', processId: 'proc-demo-001', actorId: 'usuario-demo', action: 'documento_criado', details: { title: 'Parecer demonstrativo' }, createdAt: '2026-11-24T13:10:00.000Z' },
    { id: 'evt-demo-003', entityType: 'documento', entityId: 'doc-demo-003', processId: 'proc-demo-003', actorId: 'gestor-demo', action: 'documento_assinado', details: { hash: '9f2f4c2f0c9d44b28b3102f3db6f902eeeb95ad3eb2a7ee0b3fb9c493fa1f001' }, createdAt: '2026-11-27T16:20:00.000Z' }
  ]
});
