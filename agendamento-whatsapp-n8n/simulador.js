(() => {
  'use strict';

  const HORA_MS = 3600000;
  const DIA_MS = 24 * HORA_MS;
  const AGORA_FIXO = Date.parse('2026-11-27T15:00:00.000Z');

  function dataValida(valor, campo) {
    const data = new Date(valor);
    if (!valor || Number.isNaN(data.getTime())) {
      throw new Error(`campo inválido: ${campo}`);
    }
    return data;
  }

  function textoObrigatorio(valor, campo) {
    if (typeof valor !== 'string' || valor.trim() === '') {
      throw new Error(`campo obrigatório ausente: ${campo}`);
    }
    return valor.trim();
  }

  function telefoneParaMeta(telefone) {
    const normalizado = textoObrigatorio(telefone, 'attendees[0].phone').replace(/\D/g, '');
    if (normalizado.length < 10 || normalizado.length > 15) {
      throw new Error('telefone fora do formato internacional esperado');
    }
    return normalizado;
  }

  function formatarDataHora(data) {
    return {
      data: data.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
      hora: data.toLocaleTimeString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
  }

  function normalizarEvento(evento) {
    if (!evento || typeof evento !== 'object') {
      throw new Error('evento ausente');
    }

    const tipo = textoObrigatorio(evento.triggerEvent, 'triggerEvent');
    const payload = evento.payload;
    if (!payload || typeof payload !== 'object') {
      throw new Error('payload ausente');
    }

    const profissional = textoObrigatorio(payload.organizer?.name, 'organizer.name');
    const participante = payload.attendees?.[0];
    if (!participante) {
      throw new Error('attendees[0] ausente');
    }

    const inicio = dataValida(payload.startTime, 'startTime');
    const fim = dataValida(payload.endTime, 'endTime');
    if (fim.getTime() <= inicio.getTime()) {
      throw new Error('endTime deve ser posterior a startTime');
    }

    const uidBruto = payload.uid ?? payload.bookingUid ?? payload.id;
    const agendamentoUid = textoObrigatorio(uidBruto == null ? '' : String(uidBruto), 'uid');
    const inicioFormatado = formatarDataHora(inicio);
    const anteriorBruto = payload.rescheduleStartTime ?? payload.previousStartTime ?? payload.originalStartTime;
    const anterior = anteriorBruto ? dataValida(anteriorBruto, 'rescheduleStartTime') : null;
    const anteriorFormatado = anterior ? formatarDataHora(anterior) : null;

    return {
      tipo,
      agendamentoUid,
      titulo: payload.title ?? 'Agendamento',
      profissional,
      emailProfissional: payload.organizer?.email ?? '',
      cliente: textoObrigatorio(participante.name, 'attendees[0].name'),
      telefone: textoObrigatorio(participante.phone, 'attendees[0].phone'),
      telefoneMeta: telefoneParaMeta(participante.phone),
      email: textoObrigatorio(participante.email, 'attendees[0].email'),
      data: inicioFormatado.data,
      hora: inicioFormatado.hora,
      dataAnterior: anteriorFormatado?.data ?? '',
      horaAnterior: anteriorFormatado?.hora ?? '',
      anteriorIso: anterior?.toISOString() ?? '',
      inicioIso: inicio.toISOString(),
      fimIso: fim.toISOString(),
      inicioTs: inicio.getTime(),
      fimTs: fim.getTime()
    };
  }

  function chaveIdempotenciaEvento(eventoNormalizado) {
    return [
      eventoNormalizado.tipo,
      eventoNormalizado.agendamentoUid,
      eventoNormalizado.inicioIso,
      eventoNormalizado.fimIso,
      eventoNormalizado.anteriorIso
    ].join('|');
  }

  function templateWhatsApp(para, nome, variaveis) {
    return {
      messaging_product: 'whatsapp',
      to: telefoneParaMeta(para),
      type: 'template',
      template: {
        name: nome,
        language: { code: 'pt_BR' },
        components: [
          {
            type: 'body',
            parameters: variaveis.map((valor) => ({ type: 'text', text: String(valor) }))
          }
        ]
      }
    };
  }

  function emailTransacional(para, assunto, texto) {
    return { para, assunto, texto };
  }

  function criarServicosMock(agora = AGORA_FIXO) {
    const registros = {
      whatsapp: [],
      emails: [],
      agendamentos: [],
      cancelamentos: [],
      idempotencia: {}
    };

    return {
      registros,
      meta: {
        enviarTemplate(payload) {
          registros.whatsapp.push({ ...payload, modo: 'SIMULADO', registradoEm: new Date(agora).toISOString() });
          return { mock: true, id: `sim-wa-${registros.whatsapp.length}` };
        }
      },
      email: {
        enviar(mensagem) {
          registros.emails.push({ ...mensagem, modo: 'SIMULADO', registradoEm: new Date(agora).toISOString() });
          return { mock: true, id: `sim-email-${registros.emails.length}` };
        }
      },
      verificarIdempotencia(chave) {
        return Boolean(registros.idempotencia[chave]);
      },
      registrarIdempotencia(chave, eventoNormalizado) {
        registros.idempotencia[chave] = {
          tipo: eventoNormalizado.tipo,
          agendamentoUid: eventoNormalizado.agendamentoUid,
          modo: 'SIMULADO',
          registradoEm: new Date(agora).toISOString()
        };
        return { mock: true, id: chave };
      },
      agendar(lembrete) {
        registros.agendamentos.push(lembrete);
        return { mock: true, id: lembrete.id };
      },
      cancelarAgendamentos(agendamentoUid, motivo) {
        const antes = registros.agendamentos.length;
        registros.agendamentos = registros.agendamentos.filter((lembrete) => lembrete.agendamentoUid !== agendamentoUid);
        const cancelamento = {
          agendamentoUid,
          motivo,
          quantidadeCancelada: antes - registros.agendamentos.length,
          modo: 'SIMULADO'
        };
        registros.cancelamentos.push(cancelamento);
        return cancelamento;
      }
    };
  }

  function criarLembrete(eventoNormalizado, template, variaveis, disparaEmTs, rotulo, agora) {
    return {
      id: `${eventoNormalizado.agendamentoUid}:${template}:${disparaEmTs}`,
      agendamentoUid: eventoNormalizado.agendamentoUid,
      rotulo,
      template,
      variaveis,
      disparaEmTs,
      disparaEmIso: new Date(disparaEmTs).toISOString(),
      atrasoSegundosAPartirDaProva: Math.max(0, Math.round((disparaEmTs - agora) / 1000))
    };
  }

  function agendamentosPadrao(eventoNormalizado, agora = AGORA_FIXO) {
    const base = [eventoNormalizado.cliente, eventoNormalizado.profissional, eventoNormalizado.data, eventoNormalizado.hora];
    return [
      criarLembrete(eventoNormalizado, 'lembrete_24h', base, eventoNormalizado.inicioTs - DIA_MS, 'lembrete 24h antes', agora),
      criarLembrete(
        eventoNormalizado,
        'lembrete_1h',
        [eventoNormalizado.cliente, eventoNormalizado.profissional, eventoNormalizado.hora],
        eventoNormalizado.inicioTs - HORA_MS,
        'lembrete 1h antes',
        agora
      ),
      criarLembrete(
        eventoNormalizado,
        'pos_atendimento',
        [eventoNormalizado.cliente, eventoNormalizado.profissional],
        eventoNormalizado.fimTs + HORA_MS,
        'follow-up 1h após o fim',
        agora
      )
    ];
  }

  function executarEvento(eventoBruto, servicos, agora = AGORA_FIXO) {
    const ev = normalizarEvento(eventoBruto);
    const chaveIdempotencia = chaveIdempotenciaEvento(ev);
    const acoes = [];

    if (typeof servicos.verificarIdempotencia === 'function' && servicos.verificarIdempotencia(chaveIdempotencia)) {
      return {
        evento: ev,
        acoes: ['evento-duplicado-ignorado'],
        registros: servicos.registros,
        duplicado: true,
        chaveIdempotencia
      };
    }

    if (ev.tipo === 'BOOKING_CREATED') {
      servicos.meta.enviarTemplate(templateWhatsApp(ev.telefone, 'confirmacao_agendamento', [ev.cliente, ev.profissional, ev.data, ev.hora]));
      servicos.email.enviar(emailTransacional(ev.email, 'Agendamento confirmado', `${ev.cliente}, seu horário com ${ev.profissional} está confirmado para ${ev.data} às ${ev.hora}.`));
      for (const lembrete of agendamentosPadrao(ev, agora)) {
        servicos.agendar(lembrete);
      }
      acoes.push('confirmacao-enviada', 'email-enviado', 'lembretes-agendados');
    } else if (ev.tipo === 'BOOKING_CANCELLED') {
      servicos.cancelarAgendamentos(ev.agendamentoUid, 'cancelamento-recebido');
      servicos.meta.enviarTemplate(templateWhatsApp(ev.telefone, 'cancelamento_agendamento', [ev.cliente, ev.profissional, ev.data, ev.hora]));
      servicos.email.enviar(emailTransacional(ev.email, 'Agendamento cancelado', `${ev.cliente}, o horário com ${ev.profissional} em ${ev.data} às ${ev.hora} foi cancelado.`));
      acoes.push('lembretes-cancelados', 'cancelamento-enviado', 'email-enviado');
    } else if (ev.tipo === 'BOOKING_RESCHEDULED') {
      if (!ev.dataAnterior || !ev.horaAnterior) {
        throw new Error('remarcação sem horário anterior impede montar template com segurança');
      }
      servicos.cancelarAgendamentos(ev.agendamentoUid, 'remarcacao-recebida');
      servicos.meta.enviarTemplate(templateWhatsApp(ev.telefone, 'remarcacao_agendamento', [ev.cliente, ev.profissional, ev.dataAnterior, ev.horaAnterior, ev.data, ev.hora]));
      servicos.email.enviar(emailTransacional(ev.email, 'Agendamento remarcado', `${ev.cliente}, seu horário com ${ev.profissional} foi remarcado de ${ev.dataAnterior} às ${ev.horaAnterior} para ${ev.data} às ${ev.hora}.`));
      for (const lembrete of agendamentosPadrao(ev, agora)) {
        servicos.agendar(lembrete);
      }
      acoes.push('lembretes-antigos-cancelados', 'remarcacao-enviada', 'email-enviado', 'novos-lembretes-agendados');
    } else {
      throw new Error(`tipo de evento não suportado: ${ev.tipo}`);
    }

    if (typeof servicos.registrarIdempotencia === 'function') {
      servicos.registrarIdempotencia(chaveIdempotencia, ev);
    }

    return {
      evento: ev,
      acoes,
      registros: servicos.registros,
      duplicado: false,
      chaveIdempotencia
    };
  }

  function hexDeBytes(bytes) {
    return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  async function hmacSha256Hex(segredo, corpo) {
    if (!globalThis.crypto?.subtle) {
      throw new Error('Web Crypto indisponível neste navegador; a demonstração de assinatura não pode ser executada');
    }
    const encoder = new TextEncoder();
    const chave = await globalThis.crypto.subtle.importKey(
      'raw',
      encoder.encode(segredo),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const assinatura = await globalThis.crypto.subtle.sign('HMAC', chave, encoder.encode(corpo));
    return hexDeBytes(assinatura);
  }

  function compararHexEmTempoConstante(recebido, esperado) {
    if (!/^[0-9a-f]{64}$/.test(recebido) || recebido.length !== esperado.length) return false;
    let diferenca = 0;
    for (let indice = 0; indice < recebido.length; indice += 1) {
      diferenca |= recebido.charCodeAt(indice) ^ esperado.charCodeAt(indice);
    }
    return diferenca === 0;
  }

  async function validarAssinaturaCalCom(corpoBruto, assinaturaBruta, segredo) {
    const assinatura = typeof assinaturaBruta === 'string' ? assinaturaBruta.trim().toLowerCase() : '';
    if (!segredo || !/^[0-9a-f]{64}$/.test(assinatura)) {
      return false;
    }
    const esperado = await hmacSha256Hex(String(segredo), String(corpoBruto ?? ''));
    return compararHexEmTempoConstante(assinatura, esperado);
  }

  function eventoBase(overrides = {}) {
    return {
      triggerEvent: 'BOOKING_CREATED',
      payload: {
        uid: 'agendamento-demo-001',
        title: 'Atendimento fictício',
        startTime: '2026-11-30T14:00:00-03:00',
        endTime: '2026-11-30T15:00:00-03:00',
        organizer: { name: 'Profissional demonstração A', email: 'profissional@exemplo.invalid' },
        attendees: [
          {
            name: 'Cliente demonstração',
            email: 'cliente@exemplo.invalid',
            phone: '+55 00 00000-0000'
          }
        ],
        ...overrides
      }
    };
  }

  function eventoCancelamento() {
    const evento = eventoBase();
    evento.triggerEvent = 'BOOKING_CANCELLED';
    return evento;
  }

  function eventoRemarcacao() {
    const evento = eventoBase({
      startTime: '2026-12-01T10:30:00-03:00',
      endTime: '2026-12-01T11:30:00-03:00',
      rescheduleStartTime: '2026-11-30T14:00:00-03:00'
    });
    evento.triggerEvent = 'BOOKING_RESCHEDULED';
    return evento;
  }

  function resumirRegistros(registros) {
    return {
      whatsapp: registros.whatsapp.length,
      emails: registros.emails.length,
      agendamentosAtivos: registros.agendamentos.length,
      cancelamentos: registros.cancelamentos.length,
      quantidadeCancelada: registros.cancelamentos.reduce((total, item) => total + item.quantidadeCancelada, 0),
      chavesIdempotencia: Object.keys(registros.idempotencia).length
    };
  }

  function linhaTrilha(ordem, fase, titulo, detalhe, status = 'ok') {
    return { ordem, fase, titulo, detalhe, status };
  }

  async function executarProvaSimulada() {
    const agora = AGORA_FIXO;
    const corpoAssinatura = JSON.stringify({ triggerEvent: 'BOOKING_CREATED', payload: { uid: 'assinatura-demo' } });
    const segredoDemonstracao = 'chave-ficticia-de-demonstracao-publica';
    const assinaturaValida = await hmacSha256Hex(segredoDemonstracao, corpoAssinatura);
    const assinaturaAceita = await validarAssinaturaCalCom(corpoAssinatura, assinaturaValida, segredoDemonstracao);
    const assinaturaInvalidaRejeitada = !(await validarAssinaturaCalCom(corpoAssinatura, assinaturaValida, 'chave-incorreta'));

    const servicosCriacao = criarServicosMock(agora);
    const criacao = executarEvento(eventoBase(), servicosCriacao, agora);
    const duplicidade = executarEvento(eventoBase(), servicosCriacao, agora);

    const servicosCancelamento = criarServicosMock(agora);
    const preparacaoCancelamento = executarEvento(eventoBase(), servicosCancelamento, agora);
    const lembretesAntesCancelamento = structuredClone(preparacaoCancelamento.registros.agendamentos);
    const cancelamento = executarEvento(eventoCancelamento(), servicosCancelamento, agora);

    const servicosRemarcacao = criarServicosMock(agora);
    const preparacaoRemarcacao = executarEvento(eventoBase(), servicosRemarcacao, agora);
    const lembretesAntesRemarcacao = structuredClone(preparacaoRemarcacao.registros.agendamentos);
    const remarcacao = executarEvento(eventoRemarcacao(), servicosRemarcacao, agora);

    const trilha = [
      linhaTrilha(1, 'assinatura', 'Assinatura válida aceita', 'HMAC SHA-256 calculado localmente com chave fictícia de demonstração.', assinaturaAceita ? 'ok' : 'erro'),
      linhaTrilha(2, 'assinatura', 'Assinatura inválida rejeitada', 'Segredo incorreto não passa na validação em tempo constante.', assinaturaInvalidaRejeitada ? 'ok' : 'erro'),
      linhaTrilha(3, 'criação', 'BOOKING_CREATED processado', `WhatsApp=${criacao.registros.whatsapp.length}; e-mail=${criacao.registros.emails.length}; lembretes=${criacao.registros.agendamentos.length}.`),
      linhaTrilha(4, 'idempotência', 'Entrega duplicada ignorada', `Ações=${duplicidade.acoes.join(', ')}; sem nova mutação.`, duplicidade.duplicado ? 'ok' : 'erro'),
      linhaTrilha(5, 'cancelamento', 'BOOKING_CANCELLED processado', `Lembretes cancelados=${cancelamento.registros.cancelamentos[0]?.quantidadeCancelada ?? 0}; ativos=${cancelamento.registros.agendamentos.length}.`),
      linhaTrilha(6, 'remarcação', 'BOOKING_RESCHEDULED processado', `Antigos cancelados=${remarcacao.registros.cancelamentos[0]?.quantidadeCancelada ?? 0}; novos ativos=${remarcacao.registros.agendamentos.length}.`)
    ];

    return {
      modo: 'SIMULADO',
      executadoEm: new Date().toISOString(),
      agoraIso: new Date(agora).toISOString(),
      assinatura: {
        aceita: assinaturaAceita,
        invalidaRejeitada: assinaturaInvalidaRejeitada,
        algoritmo: 'HMAC SHA-256 com chave fictícia'
      },
      criacao,
      duplicidade,
      cancelamento,
      remarcacao,
      preparacaoCancelamento,
      preparacaoRemarcacao,
      lembretesAntesCancelamento,
      lembretesAntesRemarcacao,
      trilha,
      totais: {
        whatsapp: criacao.registros.whatsapp.length + cancelamento.registros.whatsapp.length + remarcacao.registros.whatsapp.length,
        emails: criacao.registros.emails.length + cancelamento.registros.emails.length + remarcacao.registros.emails.length,
        lembretesCriacao: criacao.registros.agendamentos.length,
        lembretesAposCancelamento: cancelamento.registros.agendamentos.length,
        lembretesAposRemarcacao: remarcacao.registros.agendamentos.length,
        cancelamentosRegistrados: cancelamento.registros.cancelamentos.length + remarcacao.registros.cancelamentos.length,
        duplicidadesIgnoradas: duplicidade.duplicado ? 1 : 0,
        cenarios: 4
      },
      resumos: {
        criacao: resumirRegistros(criacao.registros),
        cancelamento: resumirRegistros(cancelamento.registros),
        remarcacao: resumirRegistros(remarcacao.registros)
      }
    };
  }

  function criarDemonstracao() {
    return {
      executarProvaSimulada,
      eventoBase,
      eventoCancelamento,
      eventoRemarcacao,
      util: {
        normalizarEvento,
        chaveIdempotenciaEvento,
        templateWhatsApp,
        emailTransacional,
        agendamentosPadrao,
        executarEvento,
        criarServicosMock,
        validarAssinaturaCalCom
      }
    };
  }

  globalThis.VitrineAgendamentoSimulada = {
    createDemo: criarDemonstracao
  };
})();
