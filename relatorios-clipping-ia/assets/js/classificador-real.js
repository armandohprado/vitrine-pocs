(function (root) {
  const POSITIVOS = ['excelente', 'gostei', 'parabens', 'bom', 'elogia', 'elogiam', 'comemoram', 'transparencia', 'clareza', 'recorde'];
  const NEGATIVOS = ['pessimo', 'critica', 'criticas', 'reclamacao', 'reclama', 'demora', 'ausencia', 'problema', 'falta', 'confuso', 'ruim'];
  const URGENCIAS = ['urgente', 'hoje', 'imediato', 'critico', 'fila'];

  const TEMAS = [
    { tema: 'transparencia-e-confianca', padroes: ['transparencia', 'clara', 'clareza', 'balanco'] },
    { tema: 'cronograma-e-custo', padroes: ['cronograma', 'custo', 'prazo'] },
    { tema: 'atendimento-e-filas', padroes: ['atendimento', 'demora', 'fila'] },
    { tema: 'documentos-e-orientacao', padroes: ['documentos', 'link', 'enviar'] },
    { tema: 'participacao-comunitaria', padroes: ['reuniao', 'mutirao', 'moradores', 'comerciantes'] },
    { tema: 'qualidade-de-midia', padroes: ['audio', 'video', 'legenda'] }
  ];

  function normalizarTexto(texto) {
    return String(texto ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function contarTermos(textoNormalizado, termos) {
    return termos.reduce((total, termo) => total + (textoNormalizado.includes(termo) ? 1 : 0), 0);
  }

  function extrairTemas(texto) {
    const normalizado = normalizarTexto(texto);
    const temas = TEMAS.filter(({ padroes }) => padroes.some((padrao) => normalizado.includes(padrao))).map(({ tema }) => tema);
    return temas.length > 0 ? temas : ['tema-geral'];
  }

  function classificarTexto({ texto = '', curtidas = 0, engajamentoEstimado = 0 }) {
    const normalizado = normalizarTexto(texto);
    const positivos = contarTermos(normalizado, POSITIVOS);
    const negativos = contarTermos(normalizado, NEGATIVOS);
    const urgencias = contarTermos(normalizado, URGENCIAS);
    let sentimento = 'neutro';
    if (positivos > negativos) sentimento = 'positivo';
    if (negativos > positivos) sentimento = 'negativo';
    if (positivos > 0 && negativos > 0) sentimento = 'misto';
    const forcaReacao = Math.max(curtidas, engajamentoEstimado);
    let prioridade = 'informativa';
    if (negativos > 0 || normalizado.includes('confuso')) prioridade = 'atencao';
    if ((negativos > 0 && (urgencias > 0 || forcaReacao >= 25)) || (urgencias > 0 && forcaReacao >= 10)) prioridade = 'critica';
    if (positivos > 0 && forcaReacao >= 800) prioridade = 'oportunidade';
    const temas = extrairTemas(texto);
    const diagnostico = montarDiagnostico(sentimento, prioridade, temas);
    return {
      sentimento,
      prioridade,
      argumentos: temas,
      diagnostico,
      sinais: {
        positivos,
        negativos,
        urgencias,
        forcaReacao
      }
    };
  }

  function montarDiagnostico(sentimento, prioridade, temas) {
    const temaPrincipal = temas[0] ?? 'tema-geral';
    if (prioridade === 'critica') {
      return `Resposta recomendada em até 24h: risco reputacional em ${temaPrincipal}, com sinais de urgência ou alta repercussão.`;
    }
    if (prioridade === 'atencao') {
      return `Esclarecimento recomendado: há dúvida ou crítica recorrente sobre ${temaPrincipal}.`;
    }
    if (prioridade === 'oportunidade') {
      return `Oportunidade de amplificação: repercussão positiva relevante em ${temaPrincipal}.`;
    }
    if (sentimento === 'positivo') {
      return `Percepção favorável sobre ${temaPrincipal}; manter consistência da narrativa.`;
    }
    if (sentimento === 'negativo') {
      return `Percepção negativa sobre ${temaPrincipal}; monitorar evolução antes de escalar.`;
    }
    return `Menção predominantemente neutra sobre ${temaPrincipal}; manter monitoramento.`;
  }

  function resumirSentimentos(itens) {
    return itens.reduce((acc, item) => {
      const sentimento = item.analise?.sentimento ?? item.sentimento ?? 'neutro';
      acc[sentimento] = (acc[sentimento] ?? 0) + 1;
      return acc;
    }, { positivo: 0, negativo: 0, neutro: 0, misto: 0 });
  }

  root.ClassificadorReal = { normalizarTexto, extrairTemas, classificarTexto, resumirSentimentos };
})(typeof self !== 'undefined' ? self : globalThis);
