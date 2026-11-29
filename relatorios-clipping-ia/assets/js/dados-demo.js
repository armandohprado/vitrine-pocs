window.VITRINE_DADOS = {
  "rotulo": "SIMULADO",
  "geradoEm": "2026-11-29T01:28:06.113Z",
  "execucaoReal": {
    "geradoEm": "2026-11-29T01:28:05.309Z",
    "modo": "simulacao-local-sem-efeitos-externos",
    "node": "v26.13.1",
    "pnpm": "12.23.0",
    "verificacao": [
      {
        "nome": "install",
        "comando": "pnpm install --frozen-lockfile",
        "codigoSaida": 0,
        "saida": "✓ Lockfile passes supply-chain policies (verified 1h ago)\nLockfile is up to date, resolution step is skipped\nDone in 50ms using pnpm v12.23.0"
      },
      {
        "nome": "check",
        "comando": "pnpm run check",
        "codigoSaida": 0,
        "saida": "$ node scripts/check-syntax.mjs\nSintaxe válida em 15 arquivo(s)."
      },
      {
        "nome": "test",
        "comando": "pnpm test",
        "codigoSaida": 0,
        "saida": "$ node --test\n✔ classificador identifica crítica urgente como prioridade crítica (0.7268ms)\n✔ classificador identifica elogio sem inflar integração externa (0.1327ms)\n✔ fila escalonada retém itens sem OK humano (0.7851ms)\n✔ URLs externas no HTML são limitadas a http/https (0.1102ms)\n✔ CSV neutraliza valores que poderiam virar fórmula em planilha (0.229ms)\n✔ validação de entrada rejeita estrutura incompleta (0.3213ms)\n✔ pipeline gera artefatos verificáveis em diretório temporário (64.1025ms)\n✔ vitrine estática passa na validação de integridade e privacidade (49.8192ms)\nℹ tests 8\nℹ suites 0\nℹ pass 8\nℹ fail 0\nℹ cancelled 0\nℹ skipped 0\nℹ todo 0\nℹ duration_ms 262.7491"
      },
      {
        "nome": "poc",
        "comando": "pnpm run poc",
        "codigoSaida": 0,
        "saida": "$ node src/cli.js\nPOC executada em modo simulacao-local-sem-efeitos-externos\nArtefatos gerados: 12\nManifesto: output/evidencias/execucao-poc.json"
      },
      {
        "nome": "validar-artefatos",
        "comando": "node scripts/validar-artefatos.mjs",
        "codigoSaida": 0,
        "saida": "artefatos validados: 11"
      },
      {
        "nome": "audit",
        "comando": "pnpm audit --prod",
        "codigoSaida": 0,
        "saida": "No known vulnerabilities found"
      }
    ]
  },
  "periodo": "16/11/2026 a 22/11/2026",
  "competencia": "2026-11",
  "totais": {
    "alcance": 30100,
    "impressoes": 44290,
    "interacoes": 2278,
    "seguidores": 22150,
    "postsPublicados": 14
  },
  "sentimentos": {
    "positivo": 2,
    "negativo": 4,
    "neutro": 1,
    "misto": 1
  },
  "comentarios": [
    {
      "id": "c-001",
      "plataforma": "rede social A",
      "texto": "Excelente iniciativa, finalmente uma explicação clara sobre o projeto.",
      "curtidas": 18,
      "analise": {
        "sentimento": "positivo",
        "prioridade": "informativa",
        "argumentos": [
          "transparencia-e-confianca"
        ],
        "diagnostico": "Percepção favorável sobre transparencia-e-confianca; manter consistência da narrativa.",
        "sinais": {
          "positivos": 1,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 18
        }
      }
    },
    {
      "id": "c-002",
      "plataforma": "rede social A",
      "texto": "Gostei da iniciativa, mas falta detalhar o cronograma e o custo para a cidade.",
      "curtidas": 4,
      "analise": {
        "sentimento": "misto",
        "prioridade": "atencao",
        "argumentos": [
          "cronograma-e-custo"
        ],
        "diagnostico": "Esclarecimento recomendado: há dúvida ou crítica recorrente sobre cronograma-e-custo.",
        "sinais": {
          "positivos": 1,
          "negativos": 1,
          "urgencias": 0,
          "forcaReacao": 4
        }
      }
    },
    {
      "id": "c-003",
      "plataforma": "rede social B",
      "texto": "Péssimo, isso parece propaganda e não responde a reclamação sobre o atendimento.",
      "curtidas": 31,
      "analise": {
        "sentimento": "negativo",
        "prioridade": "critica",
        "argumentos": [
          "atendimento-e-filas"
        ],
        "diagnostico": "Resposta recomendada em até 24h: risco reputacional em atendimento-e-filas, com sinais de urgência ou alta repercussão.",
        "sinais": {
          "positivos": 0,
          "negativos": 3,
          "urgencias": 0,
          "forcaReacao": 31
        }
      }
    },
    {
      "id": "c-004",
      "plataforma": "rede social B",
      "texto": "Estou confuso. O link abre uma matéria, mas não diz onde enviar documentos.",
      "curtidas": 9,
      "analise": {
        "sentimento": "negativo",
        "prioridade": "atencao",
        "argumentos": [
          "documentos-e-orientacao"
        ],
        "diagnostico": "Esclarecimento recomendado: há dúvida ou crítica recorrente sobre documentos-e-orientacao.",
        "sinais": {
          "positivos": 0,
          "negativos": 1,
          "urgencias": 0,
          "forcaReacao": 9
        }
      }
    },
    {
      "id": "c-005",
      "plataforma": "rede social A",
      "texto": "Parabéns pela transparência, o balanço ficou muito bom e fácil de entender.",
      "curtidas": 52,
      "analise": {
        "sentimento": "positivo",
        "prioridade": "informativa",
        "argumentos": [
          "transparencia-e-confianca"
        ],
        "diagnostico": "Percepção favorável sobre transparencia-e-confianca; manter consistência da narrativa.",
        "sinais": {
          "positivos": 3,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 52
        }
      }
    },
    {
      "id": "c-006",
      "plataforma": "rede social A",
      "texto": "Crítica: o áudio do vídeo está ruim e legenda não apareceu para mim.",
      "curtidas": 12,
      "analise": {
        "sentimento": "negativo",
        "prioridade": "atencao",
        "argumentos": [
          "qualidade-de-midia"
        ],
        "diagnostico": "Esclarecimento recomendado: há dúvida ou crítica recorrente sobre qualidade-de-midia.",
        "sinais": {
          "positivos": 0,
          "negativos": 2,
          "urgencias": 0,
          "forcaReacao": 12
        }
      }
    },
    {
      "id": "c-007",
      "plataforma": "rede social B",
      "texto": "Neutro. Recebi o aviso, vou verificar com a equipe do bairro.",
      "curtidas": 3,
      "analise": {
        "sentimento": "neutro",
        "prioridade": "informativa",
        "argumentos": [
          "tema-geral"
        ],
        "diagnostico": "Menção predominantemente neutra sobre tema-geral; manter monitoramento.",
        "sinais": {
          "positivos": 0,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 3
        }
      }
    },
    {
      "id": "c-008",
      "plataforma": "rede social B",
      "texto": "Urgente: moradores dizem que o problema continua e pedem resposta oficial hoje.",
      "curtidas": 27,
      "analise": {
        "sentimento": "negativo",
        "prioridade": "critica",
        "argumentos": [
          "participacao-comunitaria"
        ],
        "diagnostico": "Resposta recomendada em até 24h: risco reputacional em participacao-comunitaria, com sinais de urgência ou alta repercussão.",
        "sinais": {
          "positivos": 0,
          "negativos": 1,
          "urgencias": 2,
          "forcaReacao": 27
        }
      }
    }
  ],
  "radar": [
    {
      "id": "m-001",
      "fonte": "Fonte local 01",
      "tipoFonte": "portal-noticias",
      "titulo": "Projeto municipal gera debate sobre transparência",
      "texto": "Moradores pedem esclarecimento sobre cronograma e custo do projeto.",
      "data": "2026-11-18T08:30:00-03:00",
      "alcanceEstimado": 8200,
      "engajamentoEstimado": 310,
      "referenciaPublica": "fonte-demo-01",
      "analise": {
        "sentimento": "positivo",
        "prioridade": "informativa",
        "argumentos": [
          "transparencia-e-confianca",
          "cronograma-e-custo",
          "participacao-comunitaria"
        ],
        "diagnostico": "Percepção favorável sobre transparencia-e-confianca; manter consistência da narrativa.",
        "sinais": {
          "positivos": 1,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 310
        }
      }
    },
    {
      "id": "m-002",
      "fonte": "Fonte local 02",
      "tipoFonte": "pagina-cidade",
      "titulo": "Reunião pública recebe elogios de comerciantes",
      "texto": "Comerciantes elogiam escuta e pedem continuidade das reuniões.",
      "data": "2026-11-18T12:10:00-03:00",
      "alcanceEstimado": 2600,
      "engajamentoEstimado": 190,
      "referenciaPublica": "fonte-demo-02",
      "analise": {
        "sentimento": "positivo",
        "prioridade": "informativa",
        "argumentos": [
          "participacao-comunitaria"
        ],
        "diagnostico": "Percepção favorável sobre participacao-comunitaria; manter consistência da narrativa.",
        "sinais": {
          "positivos": 2,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 190
        }
      }
    },
    {
      "id": "m-003",
      "fonte": "Fonte local 03",
      "tipoFonte": "influenciador",
      "titulo": "Vídeo comenta atendimento no centro",
      "texto": "Críticas ao atendimento e pedido urgente de resposta oficial.",
      "data": "2026-11-19T10:00:00-03:00",
      "alcanceEstimado": 15100,
      "engajamentoEstimado": 2100,
      "referenciaPublica": "fonte-demo-03",
      "analise": {
        "sentimento": "negativo",
        "prioridade": "critica",
        "argumentos": [
          "atendimento-e-filas",
          "qualidade-de-midia"
        ],
        "diagnostico": "Resposta recomendada em até 24h: risco reputacional em atendimento-e-filas, com sinais de urgência ou alta repercussão.",
        "sinais": {
          "positivos": 0,
          "negativos": 2,
          "urgencias": 1,
          "forcaReacao": 2100
        }
      }
    },
    {
      "id": "m-004",
      "fonte": "Fonte local 04",
      "tipoFonte": "portal-noticias",
      "titulo": "Balanço mensal é publicado com dados de serviços",
      "texto": "Publicação apresenta balanço e dados de serviços de forma neutra.",
      "data": "2026-11-19T18:40:00-03:00",
      "alcanceEstimado": 6800,
      "engajamentoEstimado": 260,
      "referenciaPublica": "fonte-demo-04",
      "analise": {
        "sentimento": "neutro",
        "prioridade": "informativa",
        "argumentos": [
          "transparencia-e-confianca"
        ],
        "diagnostico": "Menção predominantemente neutra sobre transparencia-e-confianca; manter monitoramento.",
        "sinais": {
          "positivos": 0,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 260
        }
      }
    },
    {
      "id": "m-005",
      "fonte": "Fonte local 05",
      "tipoFonte": "pagina-cidade",
      "titulo": "Grupo questiona falta de detalhes sobre documentos",
      "texto": "Usuários dizem estar confusos sobre onde enviar documentos.",
      "data": "2026-11-20T09:15:00-03:00",
      "alcanceEstimado": 4300,
      "engajamentoEstimado": 520,
      "referenciaPublica": "fonte-demo-05",
      "analise": {
        "sentimento": "negativo",
        "prioridade": "critica",
        "argumentos": [
          "documentos-e-orientacao"
        ],
        "diagnostico": "Resposta recomendada em até 24h: risco reputacional em documentos-e-orientacao, com sinais de urgência ou alta repercussão.",
        "sinais": {
          "positivos": 0,
          "negativos": 2,
          "urgencias": 0,
          "forcaReacao": 520
        }
      }
    },
    {
      "id": "m-006",
      "fonte": "Fonte local 06",
      "tipoFonte": "veiculo-local",
      "titulo": "Entrevista destaca transparência do balanço",
      "texto": "Entrevistado elogia transparência e clareza do balanço mensal.",
      "data": "2026-11-20T15:35:00-03:00",
      "alcanceEstimado": 5100,
      "engajamentoEstimado": 180,
      "referenciaPublica": "fonte-demo-06",
      "analise": {
        "sentimento": "positivo",
        "prioridade": "informativa",
        "argumentos": [
          "transparencia-e-confianca"
        ],
        "diagnostico": "Percepção favorável sobre transparencia-e-confianca; manter consistência da narrativa.",
        "sinais": {
          "positivos": 3,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 180
        }
      }
    },
    {
      "id": "m-007",
      "fonte": "Fonte local 07",
      "tipoFonte": "portal-noticias",
      "titulo": "Empresários pedem agenda ampliada de reuniões",
      "texto": "Empresários pedem mais reuniões e detalhamento de cronograma.",
      "data": "2026-11-21T08:05:00-03:00",
      "alcanceEstimado": 3300,
      "engajamentoEstimado": 140,
      "referenciaPublica": "fonte-demo-07",
      "analise": {
        "sentimento": "neutro",
        "prioridade": "informativa",
        "argumentos": [
          "cronograma-e-custo"
        ],
        "diagnostico": "Menção predominantemente neutra sobre cronograma-e-custo; manter monitoramento.",
        "sinais": {
          "positivos": 0,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 140
        }
      }
    },
    {
      "id": "m-008",
      "fonte": "Fonte local 08",
      "tipoFonte": "influenciador",
      "titulo": "Post mostra fila e crítica demora",
      "texto": "Post crítico mostra fila e reclama de demora no atendimento.",
      "data": "2026-11-21T11:25:00-03:00",
      "alcanceEstimado": 9800,
      "engajamentoEstimado": 1350,
      "referenciaPublica": "fonte-demo-08",
      "analise": {
        "sentimento": "negativo",
        "prioridade": "critica",
        "argumentos": [
          "atendimento-e-filas"
        ],
        "diagnostico": "Resposta recomendada em até 24h: risco reputacional em atendimento-e-filas, com sinais de urgência ou alta repercussão.",
        "sinais": {
          "positivos": 0,
          "negativos": 3,
          "urgencias": 2,
          "forcaReacao": 1350
        }
      }
    },
    {
      "id": "m-009",
      "fonte": "Fonte local 09",
      "tipoFonte": "portal-noticias",
      "titulo": "Nota factual sobre calendário de serviços",
      "texto": "Nota informa calendário de serviços sem avaliação negativa.",
      "data": "2026-11-21T16:45:00-03:00",
      "alcanceEstimado": 4700,
      "engajamentoEstimado": 110,
      "referenciaPublica": "fonte-demo-09",
      "analise": {
        "sentimento": "neutro",
        "prioridade": "informativa",
        "argumentos": [
          "tema-geral"
        ],
        "diagnostico": "Menção predominantemente neutra sobre tema-geral; manter monitoramento.",
        "sinais": {
          "positivos": 0,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 110
        }
      }
    },
    {
      "id": "m-010",
      "fonte": "Fonte local 10",
      "tipoFonte": "pagina-cidade",
      "titulo": "Mutirão recebe participação recorde",
      "texto": "Moradores comemoram participação recorde e organização do mutirão.",
      "data": "2026-11-22T09:50:00-03:00",
      "alcanceEstimado": 5900,
      "engajamentoEstimado": 870,
      "referenciaPublica": "fonte-demo-10",
      "analise": {
        "sentimento": "positivo",
        "prioridade": "oportunidade",
        "argumentos": [
          "participacao-comunitaria"
        ],
        "diagnostico": "Oportunidade de amplificação: repercusão positiva relevante em participacao-comunitaria.",
        "sinais": {
          "positivos": 2,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 870
        }
      }
    },
    {
      "id": "m-011",
      "fonte": "Fonte local 11",
      "tipoFonte": "veiculo-local",
      "titulo": "Artigo critica ausência de resposta sobre documentos",
      "texto": "Artigo critica ausência de resposta e cobra posicionamento oficial.",
      "data": "2026-11-22T13:20:00-03:00",
      "alcanceEstimado": 7200,
      "engajamentoEstimado": 640,
      "referenciaPublica": "fonte-demo-11",
      "analise": {
        "sentimento": "negativo",
        "prioridade": "critica",
        "argumentos": [
          "documentos-e-orientacao"
        ],
        "diagnostico": "Resposta recomendada em até 24h: risco reputacional em documentos-e-orientacao, com sinais de urgência ou alta repercussão.",
        "sinais": {
          "positivos": 0,
          "negativos": 2,
          "urgencias": 0,
          "forcaReacao": 640
        }
      }
    },
    {
      "id": "m-012",
      "fonte": "Fonte local 12",
      "tipoFonte": "influenciador",
      "titulo": "Cobertura cultural elogia divulgação da agenda",
      "texto": "Cobertura elogiou divulgação da agenda e clareza das informações.",
      "data": "2026-11-22T18:10:00-03:00",
      "alcanceEstimado": 11100,
      "engajamentoEstimado": 980,
      "referenciaPublica": "fonte-demo-12",
      "analise": {
        "sentimento": "positivo",
        "prioridade": "oportunidade",
        "argumentos": [
          "transparencia-e-confianca"
        ],
        "diagnostico": "Oportunidade de amplificação: repercusão positiva relevante em transparencia-e-confianca.",
        "sinais": {
          "positivos": 2,
          "negativos": 0,
          "urgencias": 0,
          "forcaReacao": 980
        }
      }
    }
  ],
  "alertasSimulados": [
    {
      "prioridade": "critica",
      "fonte": "Fonte local 03",
      "titulo": "Vídeo comenta atendimento no centro",
      "diagnostico": "Resposta recomendada em até 24h: risco reputacional em atendimento-e-filas, com sinais de urgência ou alta repercussão.",
      "status": "simulado-nao-enviado"
    },
    {
      "prioridade": "critica",
      "fonte": "Fonte local 05",
      "titulo": "Grupo questiona falta de detalhes sobre documentos",
      "diagnostico": "Resposta recomendada em até 24h: risco reputacional em documentos-e-orientacao, com sinais de urgência ou alta repercussão.",
      "status": "simulado-nao-enviado"
    },
    {
      "prioridade": "critica",
      "fonte": "Fonte local 08",
      "titulo": "Post mostra fila e crítica demora",
      "diagnostico": "Resposta recomendada em até 24h: risco reputacional em atendimento-e-filas, com sinais de urgência ou alta repercussão.",
      "status": "simulado-nao-enviado"
    },
    {
      "prioridade": "oportunidade",
      "fonte": "Fonte local 10",
      "titulo": "Mutirão recebe participação recorde",
      "diagnostico": "Oportunidade de amplificação: repercusão positiva relevante em participacao-comunitaria.",
      "status": "simulado-nao-enviado"
    },
    {
      "prioridade": "critica",
      "fonte": "Fonte local 11",
      "titulo": "Artigo critica ausência de resposta sobre documentos",
      "diagnostico": "Resposta recomendada em até 24h: risco reputacional em documentos-e-orientacao, com sinais de urgência ou alta repercussão.",
      "status": "simulado-nao-enviado"
    },
    {
      "prioridade": "oportunidade",
      "fonte": "Fonte local 12",
      "titulo": "Cobertura cultural elogia divulgação da agenda",
      "diagnostico": "Oportunidade de amplificação: repercusão positiva relevante em transparencia-e-confianca.",
      "status": "simulado-nao-enviado"
    }
  ],
  "editorial": [
    {
      "pautaId": "pauta-001",
      "titulo": "Balanço de serviços e agenda pública da semana",
      "linguagens": [
        {
          "id": "institucional",
          "nome": "Institucional",
          "objetivo": "informar com precisão e tom oficial",
          "texto": "Comunicado institucional — Balanço de serviços e agenda pública da semana. Síntese sobre balanço de serviços, agenda pública e orientações para envio de documentos. As orientações oficiais serão atualizadas nos canais formais e qualquer envio ocorrerá somente após aprovação humana registrada."
        },
        {
          "id": "comunitaria",
          "nome": "Popular/comunitária",
          "objetivo": "aproximar a linguagem do cotidiano local",
          "texto": "Resumo para a comunidade: Balanço de serviços e agenda pública da semana. Em linguagem direta, Síntese sobre balanço de serviços, agenda pública e orientações para envio de documentos. A ideia é explicar o que muda na prática e abrir espaço para dúvidas antes de qualquer divulgação."
        },
        {
          "id": "analitica",
          "nome": "Analítica",
          "objetivo": "organizar contexto, evidências e próximos passos",
          "texto": "Leitura analítica — Balanço de serviços e agenda pública da semana. Contexto: Síntese sobre balanço de serviços, agenda pública e orientações para envio de documentos. Pontos de acompanhamento: evidências publicadas, reações dos canais locais, pendências de esclarecimento e próxima janela de validação."
        }
      ]
    },
    {
      "pautaId": "pauta-002",
      "titulo": "Resposta sobre documentos e atendimento",
      "linguagens": [
        {
          "id": "institucional",
          "nome": "Institucional",
          "objetivo": "informar com precisão e tom oficial",
          "texto": "Comunicado institucional — Resposta sobre documentos e atendimento. Esclarecimento sobre fluxo de documentos e melhorias no atendimento. As orientações oficiais serão atualizadas nos canais formais e qualquer envio ocorrerá somente após aprovação humana registrada."
        },
        {
          "id": "comunitaria",
          "nome": "Popular/comunitária",
          "objetivo": "aproximar a linguagem do cotidiano local",
          "texto": "Resumo para a comunidade: Resposta sobre documentos e atendimento. Em linguagem direta, Esclarecimento sobre fluxo de documentos e melhorias no atendimento. A ideia é explicar o que muda na prática e abrir espaço para dúvidas antes de qualquer divulgação."
        },
        {
          "id": "analitica",
          "nome": "Analítica",
          "objetivo": "organizar contexto, evidências e próximos passos",
          "texto": "Leitura analítica — Resposta sobre documentos e atendimento. Contexto: Esclarecimento sobre fluxo de documentos e melhorias no atendimento. Pontos de acompanhamento: evidências publicadas, reações dos canais locais, pendências de esclarecimento e próxima janela de validação."
        }
      ]
    }
  ],
  "aprovacao": {
    "agendados": [
      {
        "titulo": "Balanço de serviços e agenda pública da semana",
        "destino": "Fonte local 01",
        "agendadoPara": "2026-11-23T12:00:00.000Z",
        "status": "agendado-simulado"
      },
      {
        "titulo": "Balanço de serviços e agenda pública da semana",
        "destino": "Fonte local 04",
        "agendadoPara": "2026-11-23T12:45:00.000Z",
        "status": "agendado-simulado"
      },
      {
        "titulo": "Balanço de serviços e agenda pública da semana",
        "destino": "Fonte local 10",
        "agendadoPara": "2026-11-23T13:30:00.000Z",
        "status": "agendado-simulado"
      }
    ],
    "retidos": [
      {
        "pautaId": "pauta-002",
        "titulo": "Resposta sobre documentos e atendimento",
        "status": "retido-sem-aprovacao-ok",
        "motivo": "A regra da POC exige confirmação humana textual OK antes de escalonar."
      }
    ]
  },
  "manifesto": {
    "quantidadeCanais": 12,
    "quantidades": {
      "comentarios": 8,
      "mencoesRadar": 12,
      "alertas": 6,
      "registrosCrm": 12,
      "pautasAgendadasSimuladas": 3,
      "pautasRetidasSemOk": 1,
      "midiasSimuladasDrive": 2
    },
    "artefatos": [
      {
        "arquivo": "relatorios/relatorio-executivo.pdf",
        "bytes": 3390,
        "sha256": "812c7e3a598f7b335ec8dd1e2f91c01764e73742c8e3a9af8d57054088707c44"
      },
      {
        "arquivo": "relatorios/balanco-mensal.pdf",
        "bytes": 2483,
        "sha256": "08ad03ebf8cbb8490633d1ce52e0f089289b174a95d308b335162041125a9beb"
      },
      {
        "arquivo": "relatorios/clipping-mensal.pdf",
        "bytes": 7990,
        "sha256": "477bcad23f7481a926f01e5573577b372a7f51c28e6edc5f4fc6c01e178363d0"
      },
      {
        "arquivo": "painel/index.html",
        "bytes": 23494,
        "sha256": "adf48ea5073b6f2df4e65a77ddb0a9fcaa35597c784918229249420fee30f7f3"
      },
      {
        "arquivo": "whatsapp/alertas.json",
        "bytes": 3141,
        "sha256": "7bf7a7a5af82e6264289d32577efa249fcb665cbf1968dd7bf9844fb3f0f8b4c"
      },
      {
        "arquivo": "whatsapp/fila-envio-escalonado.json",
        "bytes": 1299,
        "sha256": "499e10dffaf502f03b61218deebc90aada0cdf2b0c836040a19daa2e04e1488c"
      },
      {
        "arquivo": "editorial/adaptacoes-editoriais.json",
        "bytes": 2876,
        "sha256": "d1e14c7d205da1511ec84b7794c188625291e708bdc71572159f52c7c02de95b"
      },
      {
        "arquivo": "crm/registros-clipping.json",
        "bytes": 6020,
        "sha256": "b2ea9a4e10076fb3332f9f3e452f6507cd4ed8fc8c693c4c54006636ecf93038"
      },
      {
        "arquivo": "crm/registros-clipping.csv",
        "bytes": 3198,
        "sha256": "dccfe244af2dd652e23dd8a2d283dd2ebffe7b86859f32de8592cc993843c796"
      },
      {
        "arquivo": "drive/uploads-simulados.json",
        "bytes": 739,
        "sha256": "1027f0b4d4d9af653b1fb887f3f3c621b2fe845c6077eb6d23bf49970f55d387"
      },
      {
        "arquivo": "whatsapp/diagnosticos-sob-demanda.json",
        "bytes": 429,
        "sha256": "0267709eb0fa5f88fed10cd05cbe257e30559e5a7482657c7faea978d21b0efe"
      }
    ]
  },
  "limites": [
    "Dados de redes sociais são fixtures sintéticas; integração real exige credenciais e permissões oficiais.",
    "Alertas de mensageria são payloads JSON não enviados; integração real depende de provedor/credenciais.",
    "Upload em armazenamento em nuvem é simulado com links armazenamento-simulado://; nenhum arquivo externo foi enviado.",
    "CRM é representado em JSON/CSV local; planilhas ou bases operacionais exigem credenciais e destino real.",
    "Prints automáticos de clipping não foram capturados; apenas a lacuna e o formato da evidência estão documentados.",
    "Classificação de IA usa heurística local determinística; provedor real de IA não foi chamado.",
    "Agendamento semanal/mensal em agendador em servidor não foi implantado nesta POC."
  ]
};
