(() => {
  'use strict';

  const LIMIAR_CONFIANCA = 0.45;
  const stopwords = new Set(['a','o','as','os','de','do','da','dos','das','e','ou','em','um','uma','para','com','como','qual','quais','eu','meu','minha','sobre','por','que','no','na','nos','nas','voces','voce']);

  const baseConhecimento = [
    {
      documento: 'politicas.md',
      titulo: 'Troca e devolução',
      texto: 'O cliente pode solicitar troca ou devolução em até 7 dias corridos após o recebimento, conforme o Código de Defesa do Consumidor. O produto deve estar sem sinais de uso, com embalagem e acessórios originais. Para iniciar o atendimento, informe número do pedido e contato de compra.'
    },
    {
      documento: 'politicas.md',
      titulo: 'Frete e prazo de entrega',
      texto: 'O prazo exibido no checkout começa a contar após a confirmação do pagamento e a expedição do pedido. Atrasos logísticos devem ser investigados pelo rastreio antes de qualquer promessa de reembolso.'
    },
    {
      documento: 'politicas.md',
      titulo: 'Cancelamento',
      texto: 'Pedidos ainda não expedidos podem ser cancelados pelo atendimento. Após a expedição, o cliente deve aguardar a entrega e acionar o fluxo de devolução.'
    },
    {
      documento: 'faq.md',
      titulo: 'Atendimento humano',
      texto: 'Quando o agente não encontra informação suficiente, ele informa a limitação e encaminha a conversa para um atendente humano. O cliente não deve receber uma resposta inventada.'
    },
    {
      documento: 'faq.md',
      titulo: 'Segurança de dados',
      texto: 'O cliente deve informar apenas dados necessários para localizar o pedido. Documentos completos, senhas e dados de cartão nunca devem ser solicitados no chat.'
    },
    {
      documento: 'produtos.md',
      titulo: 'Garantia',
      texto: 'Produtos novos possuem garantia legal de 90 dias contra vício de fabricação, salvo quando o fabricante oferecer prazo superior. A garantia não cobre mau uso, queda, infiltração ou instalação incorreta.'
    }
  ];

  const produtosSimulados = new Map([
    ['CAM-001', { sku: 'CAM-001', nome: 'Câmera IP Full HD', estoque: 12, disponivel: true }],
    ['SEN-002', { sku: 'SEN-002', nome: 'Sensor de presença inteligente', estoque: 0, disponivel: false }]
  ]);

  const pedidosSimulados = new Map([
    ['100000123', {
      numero: '100000123',
      contato: 'cliente@example.com',
      status: 'shipped',
      pagamento: 'aprovado',
      itens: [{ sku: 'CAM-001', nome: 'Câmera IP Full HD', quantidade: 1 }]
    }]
  ]);

  const rastreiosSimulados = new Map([
    ['100000123', {
      pedido: '100000123',
      notaFiscal: 'NF-e fictícia 00012345',
      expedicao: 'expedição registrada em data fictícia',
      transportadora: 'Transportadora fictícia',
      codigoRastreio: 'SIM123456789',
      status: 'em trânsito',
      ultimoEvento: 'Objeto em transferência entre unidades'
    }]
  ]);

  const fronteiras = [
    'catálogo simulado no navegador',
    'pedido e rastreio simulados no navegador',
    'fila humana simulada sem integração externa'
  ];

  function normalizar(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function tokens(texto) {
    return normalizar(texto)
      .split(/[^\p{L}\p{N}-]+/u)
      .filter(t => t.length > 2 && !stopwords.has(t));
  }

  function buscarNaBase(pergunta, limite = 3) {
    const termosPergunta = tokens(pergunta);
    if (!termosPergunta.length) return [];
    return baseConhecimento.map(secao => {
      const termosSecao = tokens(`${secao.titulo} ${secao.texto}`);
      const conjunto = new Set(termosSecao);
      const sobrepostos = termosPergunta.filter(t => conjunto.has(t));
      const tituloConjunto = new Set(tokens(secao.titulo));
      const bonusTitulo = termosPergunta.filter(t => tituloConjunto.has(t)).length * 0.5;
      const pontuacao = sobrepostos.length + bonusTitulo;
      return {
        documento: secao.documento,
        titulo: secao.titulo,
        trecho: secao.texto,
        pontuacao,
        termos: sobrepostos
      };
    }).filter(r => r.pontuacao > 0).sort((a, b) => b.pontuacao - a.pontuacao).slice(0, limite);
  }

  function extrairSku(texto) {
    return texto.match(/\b[A-Z]{2,6}-\d{2,5}\b/i)?.[0]?.toUpperCase() || null;
  }

  function extrairNumeroPedido(texto) {
    return texto.match(/\b\d{6,12}\b/)?.[0] || null;
  }

  function perguntaOperacional(texto) {
    return /pedido|compra|rastreio|rastrear|entrega|nota fiscal|nfe|nf-e|expedi/i.test(texto);
  }

  function perguntaProduto(texto) {
    return /produto|preço|preco|estoque|disponibilidade|dispon[ií]vel|sku|custa/i.test(texto);
  }

  function fonteConector(nome) {
    return { tipo: 'conector', nome, modo: 'SIMULADO' };
  }

  function responderComoAgente(mensagem) {
    const sku = extrairSku(mensagem);
    const numeroPedido = extrairNumeroPedido(mensagem);

    if (sku && perguntaProduto(mensagem)) {
      const produto = produtosSimulados.get(sku);
      if (produto) {
        const disponibilidade = produto.disponivel && produto.estoque > 0
          ? `${produto.estoque} unidade(s) disponível(is)`
          : 'sem disponibilidade imediata';
        return {
          texto: `SIMULADO — Encontrei o produto ${produto.nome} (SKU ${produto.sku}), com ${disponibilidade}. O valor comercial foi omitido desta vitrine pública; na POC local, o mesmo contrato de produto retornou dados de catálogo pelo adaptador.`,
          fontes: [fonteConector('catalogo.produto')],
          confianca: 0.94,
          handoff: false,
          fronteiras
        };
      }
    }

    if (numeroPedido && perguntaOperacional(mensagem)) {
      const pedido = pedidosSimulados.get(numeroPedido);
      if (pedido) {
        const rastreio = rastreiosSimulados.get(numeroPedido);
        const itens = pedido.itens.map(i => `${i.quantidade}x ${i.nome}`).join(', ');
        const textoRastreio = rastreio
          ? ` Rastreio fictício ${rastreio.codigoRastreio}: ${rastreio.status}; último evento: ${rastreio.ultimoEvento}. ${rastreio.notaFiscal}; ${rastreio.expedicao}.`
          : ' Ainda não encontrei evento de rastreio associado.';
        return {
          texto: `SIMULADO — Localizei o pedido ${pedido.numero} associado ao contato fictício informado. Status: ${pedido.status}; pagamento: ${pedido.pagamento}; itens: ${itens}.${textoRastreio} Valores comerciais foram omitidos desta vitrine pública.`,
          fontes: [fonteConector('pedidos.pedido'), fonteConector('logistica.rastreio')],
          confianca: 0.96,
          handoff: false,
          fronteiras
        };
      }
    }

    const achados = buscarNaBase(mensagem);
    const melhor = achados[0];
    if (melhor) {
      const confianca = Math.min(0.92, 0.28 + melhor.pontuacao * 0.18);
      if (confianca >= LIMIAR_CONFIANCA) {
        const complemento = achados.length > 1 ? ` Também encontrei orientação relacionada em ${achados[1].titulo}.` : '';
        return {
          texto: `SIMULADO — ${melhor.trecho}${complemento} Fonte utilizada: ${melhor.documento}, seção "${melhor.titulo}".`,
          fontes: achados.map(a => ({ tipo: 'base-conhecimento', documento: a.documento, secao: a.titulo, pontuacao: a.pontuacao })),
          confianca,
          handoff: false,
          fronteiras
        };
      }
    }

    return {
      texto: 'SIMULADO — Não encontrei informação suficiente na base de conhecimento ou nos dados operacionais fictícios para responder com segurança. Vou encaminhar este atendimento para um humano em vez de inventar uma resposta. Enquanto isso, informe número do pedido ou SKU se a dúvida for sobre uma compra ou produto.',
      fontes: melhor ? [{ tipo: 'base-conhecimento', documento: melhor.documento, secao: melhor.titulo, pontuacao: melhor.pontuacao }] : [],
      confianca: melhor ? Math.min(0.44, 0.28 + melhor.pontuacao * 0.18) : 0,
      handoff: true,
      motivoHandoff: 'confiança insuficiente ou ausência de evidência na base/conectores simulados',
      fronteiras
    };
  }

  function descreverFonte(fonte) {
    if (fonte.tipo === 'conector') return `${fonte.nome} (${fonte.modo})`;
    if (fonte.tipo === 'base-conhecimento') return `${fonte.documento} — ${fonte.secao}`;
    return 'fonte não classificada';
  }

  function iniciarInterface() {
    const formulario = document.getElementById('formulario-chat');
    const campoMensagem = document.getElementById('mensagem');
    const lista = document.getElementById('lista-mensagens');
    const estadoVazio = document.getElementById('estado-vazio');
    const estadoCarregando = document.getElementById('estado-carregando');
    const areaMensagens = document.getElementById('area-mensagens');
    const statusConversa = document.getElementById('status-conversa');
    const botaoEnviar = document.getElementById('botao-enviar');
    const botaoLimpar = document.getElementById('botao-limpar');
    const botoesSugestao = document.querySelectorAll('[data-pergunta]');

    if (!formulario || !campoMensagem || !lista) return;

    let emHandoff = false;
    let processando = false;

    function definirCarregando(carregando) {
      processando = carregando;
      areaMensagens.setAttribute('aria-busy', String(carregando));
      estadoCarregando.hidden = !carregando;
      botaoEnviar.disabled = carregando;
      botaoLimpar.disabled = carregando;
      botoesSugestao.forEach(botao => { botao.disabled = carregando; });
      botaoEnviar.textContent = carregando ? 'Enviando...' : 'Enviar mensagem';
    }

    function adicionarMensagem(papel, texto, resposta = null) {
      const item = document.createElement('li');
      item.className = `mensagem ${papel === 'cliente' ? 'mensagem-cliente' : 'mensagem-agente'}`;

      const paragrafo = document.createElement('p');
      paragrafo.textContent = texto;
      item.appendChild(paragrafo);

      const meta = document.createElement('small');
      meta.className = 'meta-mensagem';
      const horario = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      meta.textContent = `${papel === 'agente' ? 'Agente simulado' : 'Você'} · ${horario}`;
      if (resposta?.confianca != null) {
        meta.textContent += ` · confiança ${Math.round(resposta.confianca * 100)}%`;
      }
      item.appendChild(meta);

      if (resposta?.fontes?.length) {
        const fontes = document.createElement('small');
        fontes.className = 'meta-mensagem';
        fontes.textContent = `Fontes: ${resposta.fontes.map(descreverFonte).join('; ')}`;
        item.appendChild(fontes);
      }

      if (resposta?.handoff) {
        const aviso = document.createElement('small');
        aviso.className = 'meta-mensagem';
        aviso.textContent = 'Transferência registrada para atendimento humano simulado.';
        item.appendChild(aviso);
      }

      lista.appendChild(item);
      estadoVazio.hidden = lista.children.length > 0;
      item.scrollIntoView?.({ block: "nearest" });
    }

    function atualizarStatus() {
      statusConversa.textContent = emHandoff ? 'aguardando humano' : 'em andamento';
      statusConversa.classList.toggle('badge-handoff', emHandoff);
      statusConversa.classList.toggle('badge-andamento', !emHandoff);
    }

    function enviarMensagem(textoBruto) {
      const texto = textoBruto.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!texto || texto.length > 1200 || processando) return false;
      adicionarMensagem('cliente', texto);
      campoMensagem.value = '';
      definirCarregando(true);

      window.setTimeout(() => {
        const resposta = responderComoAgente(texto);
        adicionarMensagem('agente', resposta.texto, resposta);
        emHandoff = emHandoff || resposta.handoff;
        atualizarStatus();
        definirCarregando(false);
        campoMensagem.focus();
      }, 260);
      return true;
    }

    formulario.addEventListener('submit', evento => {
      evento.preventDefault();
      enviarMensagem(campoMensagem.value);
    });

    botoesSugestao.forEach(botao => {
      botao.addEventListener('click', () => {
        campoMensagem.value = botao.dataset.pergunta || '';
        enviarMensagem(campoMensagem.value);
      });
    });

    botaoLimpar.addEventListener('click', () => {
      lista.textContent = '';
      estadoVazio.hidden = false;
      campoMensagem.value = '';
      emHandoff = false;
      atualizarStatus();
      campoMensagem.focus();
    });

    window.__vitrineDemo = {
      responderComoAgente,
      buscarNaBase,
      enviarMensagem,
      versao: 'vitrine-v1'
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarInterface, { once: true });
  } else {
    iniciarInterface();
  }
})();
