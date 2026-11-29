(function () {
  const dados = window.VITRINE_DADOS;
  const classificador = window.ClassificadorReal;

  if (!dados || !classificador) {
    const aviso = document.createElement('div');
    aviso.className = 'shell notice';
    const textoAviso = document.createElement('p');
    textoAviso.textContent = 'Não foi possível carregar os dados estáticos da demonstração.';
    aviso.appendChild(textoAviso);
    document.body.prepend(aviso);
    return;
  }

  const formatadorNumero = new Intl.NumberFormat('pt-BR');
  const formatadorData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

  function texto(id, valor) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.textContent = valor;
  }

  function limpar(elemento) {
    while (elemento.firstChild) elemento.removeChild(elemento.firstChild);
  }

  function criarBadge(textoValor) {
    const badge = document.createElement('span');
    badge.className = `badge badge-${String(textoValor).replace(/[^a-z0-9-]/gi, '').toLowerCase()}`;
    badge.textContent = textoValor;
    return badge;
  }

  function adicionarBadges(container, ...valores) {
    valores.forEach((valor, indice) => {
      if (indice > 0) container.appendChild(document.createTextNode(' '));
      container.appendChild(criarBadge(valor));
    });
  }

  function criarCartaoMetrica(label, valor, observacao) {
    const card = document.createElement('article');
    card.className = 'metric-card';
    const titulo = document.createElement('h4');
    titulo.textContent = label;
    const numero = document.createElement('strong');
    numero.textContent = formatadorNumero.format(valor);
    const nota = document.createElement('span');
    nota.textContent = observacao;
    card.append(titulo, numero, nota);
    return card;
  }

  function preencherMetricas() {
    texto('periodo-demo', `${dados.periodo} — SIMULADO`);
    texto('competencia-demo', `${dados.competencia} — SIMULADO`);
    const alvo = document.getElementById('metricas-demo');
    limpar(alvo);
    [
      ['Alcance combinado', dados.totais.alcance],
      ['Impressões', dados.totais.impressoes],
      ['Interações', dados.totais.interacoes],
      ['Posts analisados', dados.totais.postsPublicados]
    ].forEach(([label, valor]) => alvo.appendChild(criarCartaoMetrica(label, valor, 'SIMULADO · execução da POC')));
  }

  function preencherSentimentos() {
    const alvo = document.getElementById('sentimento-demo');
    limpar(alvo);
    const total = Object.values(dados.sentimentos).reduce((soma, valor) => soma + valor, 0);
    ['positivo', 'negativo', 'neutro', 'misto'].forEach((nome) => {
      const valor = dados.sentimentos[nome] ?? 0;
      const linha = document.createElement('div');
      linha.className = 'bar-row';
      const rotulo = document.createElement('span');
      rotulo.textContent = nome;
      const trilha = document.createElement('div');
      trilha.className = 'bar-track';
      const preenchimento = document.createElement('div');
      preenchimento.className = 'bar-fill';
      preenchimento.style.width = `${total ? Math.round((valor / total) * 100) : 0}%`;
      trilha.appendChild(preenchimento);
      const numero = document.createElement('strong');
      numero.textContent = String(valor);
      linha.append(rotulo, trilha, numero);
      alvo.appendChild(linha);
    });
  }

  function preencherAlertas() {
    const alvo = document.getElementById('alertas-demo');
    limpar(alvo);
    dados.alertasSimulados.slice(0, 4).forEach((alerta) => {
      const item = document.createElement('article');
      item.className = `alert-item ${alerta.prioridade}`;
      const badges = document.createElement('div');
      adicionarBadges(badges, alerta.prioridade, 'SIMULADO');
      const titulo = document.createElement('h4');
      titulo.textContent = alerta.titulo;
      const fonte = document.createElement('p');
      fonte.className = 'radar-meta';
      fonte.textContent = `${alerta.fonte} · ${alerta.status}`;
      const diagnostico = document.createElement('p');
      diagnostico.textContent = alerta.diagnostico;
      item.append(badges, titulo, fonte, diagnostico);
      alvo.appendChild(item);
    });
  }

  function preencherRadar() {
    const alvo = document.getElementById('radar-demo');
    limpar(alvo);
    dados.radar.forEach((item) => {
      const artigo = document.createElement('article');
      artigo.className = `radar-item ${item.analise.prioridade}`;
      const badges = document.createElement('div');
      adicionarBadges(badges, item.analise.prioridade, item.analise.sentimento, 'SIMULADO');
      const titulo = document.createElement('h4');
      titulo.textContent = item.titulo;
      const meta = document.createElement('p');
      meta.className = 'radar-meta';
      meta.textContent = `${item.fonte} · ${item.tipoFonte} · referência ${item.referenciaPublica} · alcance estimado ${formatadorNumero.format(item.alcanceEstimado)}`;
      const textoMencao = document.createElement('p');
      textoMencao.textContent = item.texto;
      const diagnostico = document.createElement('p');
      diagnostico.textContent = item.analise.diagnostico;
      artigo.append(badges, titulo, meta, textoMencao, diagnostico);
      alvo.appendChild(artigo);
    });
  }

  function preencherFluxo() {
    const agendados = document.getElementById('agendados-demo');
    const retidos = document.getElementById('retidos-demo');
    limpar(agendados);
    limpar(retidos);
    dados.aprovacao.agendados.forEach((item) => {
      const artigo = document.createElement('article');
      artigo.className = 'workflow-item';
      const badges = document.createElement('div');
      adicionarBadges(badges, item.status, 'SIMULADO');
      const titulo = document.createElement('h4');
      titulo.textContent = item.titulo;
      const meta = document.createElement('p');
      meta.className = 'workflow-meta';
      meta.textContent = `${item.destino} · janela ${formatadorData.format(new Date(item.agendadoPara))} · nenhum envio real`;
      artigo.append(badges, titulo, meta);
      agendados.appendChild(artigo);
    });
    dados.aprovacao.retidos.forEach((item) => {
      const artigo = document.createElement('article');
      artigo.className = 'workflow-item';
      const badges = document.createElement('div');
      adicionarBadges(badges, item.status, 'SIMULADO');
      const titulo = document.createElement('h4');
      titulo.textContent = item.titulo;
      const motivo = document.createElement('p');
      motivo.textContent = item.motivo;
      artigo.append(badges, titulo, motivo);
      retidos.appendChild(artigo);
    });
  }

  function preencherEditorial() {
    const alvo = document.getElementById('editorial-demo');
    limpar(alvo);
    const primeira = dados.editorial[0];
    primeira.linguagens.forEach((linguagem) => {
      const card = document.createElement('article');
      card.className = 'card';
      const selo = document.createElement('p');
      selo.appendChild(criarBadge('SIMULADO'));
      const titulo = document.createElement('h4');
      titulo.textContent = linguagem.nome;
      const objetivo = document.createElement('p');
      objetivo.className = 'muted';
      objetivo.textContent = linguagem.objetivo;
      const textoLinguagem = document.createElement('p');
      textoLinguagem.textContent = linguagem.texto;
      card.append(selo, titulo, objetivo, textoLinguagem);
      alvo.appendChild(card);
    });
  }

  function preencherArtefatos() {
    const alvo = document.getElementById('artefatos-demo');
    limpar(alvo);
    dados.manifesto.artefatos.forEach((artefato) => {
      const linha = document.createElement('tr');
      const arquivo = document.createElement('td');
      arquivo.textContent = artefato.arquivo;
      const bytes = document.createElement('td');
      bytes.textContent = formatadorNumero.format(artefato.bytes);
      const hash = document.createElement('td');
      hash.className = 'hash';
      hash.textContent = artefato.sha256;
      linha.append(arquivo, bytes, hash);
      alvo.appendChild(linha);
    });
  }

  function preencherLimites() {
    const alvo = document.getElementById('limites-demo');
    limpar(alvo);
    dados.limites.forEach((limite) => {
      const card = document.createElement('article');
      card.className = 'card';
      const selo = document.createElement('p');
      selo.appendChild(criarBadge('SIMULADO'));
      const textoLimite = document.createElement('p');
      textoLimite.textContent = limite;
      card.append(selo, textoLimite);
      alvo.appendChild(card);
    });
  }

  function extrairNumero(regex, textoValor) {
    const resultado = regex.exec(textoValor);
    return resultado ? Number(resultado[1]) : null;
  }

  function preencherResumoExecucao() {
    const porNome = Object.fromEntries(dados.execucaoReal.verificacao.map((item) => [item.nome, item]));
    const testes = extrairNumero(/pass\s+(\d+)/, porNome.test.saida);
    const arquivosSintaxe = extrairNumero(/em\s+(\d+)\s+arquivo/, porNome.check.saida);
    const artefatosValidados = extrairNumero(/validados:\s*(\d+)/, porNome['validar-artefatos'].saida);
    const gerados = extrairNumero(/gerados:\s*(\d+)/, porNome.poc.saida);
    texto('resumo-execucao', `Node ${dados.execucaoReal.node}, pnpm ${dados.execucaoReal.pnpm}; sintaxe válida em ${arquivosSintaxe} arquivos; ${testes} testes passaram; pipeline gerou ${gerados} artefatos; validador confirmou ${artefatosValidados} artefatos versionados; auditoria de dependências sem vulnerabilidades conhecidas.`);
    texto('data-execucao', formatadorData.format(new Date(dados.execucaoReal.geradoEm)));
  }

  function montarTranscricao() {
    return dados.execucaoReal.verificacao.map((item) => `\n$ ${item.comando}\n${item.saida}\n[exit code ${item.codigoSaida}]`).join('\n').trimStart();
  }

  function configurarReplay() {
    const terminal = document.getElementById('terminal-replay');
    const botao = document.getElementById('replay-button');
    const transcricao = montarTranscricao();
    let timer = null;

    function mostrarCompleto() {
      if (timer) window.clearInterval(timer);
      terminal.textContent = transcricao;
      terminal.scrollTop = terminal.scrollHeight;
    }

    function animar() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        mostrarCompleto();
        return;
      }
      if (timer) window.clearInterval(timer);
      terminal.textContent = '';
      let posicao = 0;
      timer = window.setInterval(() => {
        posicao = Math.min(transcricao.length, posicao + 72);
        terminal.textContent = transcricao.slice(0, posicao);
        terminal.scrollTop = terminal.scrollHeight;
        if (posicao >= transcricao.length) {
          window.clearInterval(timer);
          timer = null;
        }
      }, 24);
    }

    botao.addEventListener('click', animar);
    mostrarCompleto();
  }

  function configurarClassificador() {
    const form = document.getElementById('classificador-form');
    const campo = document.getElementById('texto-classificador');
    const resultado = document.getElementById('classificador-resultado');

    document.querySelectorAll('[data-exemplo]').forEach((botao) => {
      botao.addEventListener('click', () => {
        campo.value = botao.dataset.exemplo;
        campo.focus();
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const analise = classificador.classificarTexto({ texto: campo.value, curtidas: 27 });
      limpar(resultado);
      const badges = document.createElement('p');
      adicionarBadges(badges, analise.sentimento, analise.prioridade, 'SIMULADO');
      const lista = document.createElement('dl');
      [
        ['Argumentos', analise.argumentos.join(', ')],
        ['Diagnóstico', analise.diagnostico],
        ['Sinais', `positivos ${analise.sinais.positivos}; negativos ${analise.sinais.negativos}; urgências ${analise.sinais.urgencias}`]
      ].forEach(([rotulo, valor]) => {
        const dt = document.createElement('dt');
        dt.textContent = rotulo;
        const dd = document.createElement('dd');
        dd.textContent = valor;
        lista.append(dt, dd);
      });
      resultado.append(badges, lista);
    });
  }

  preencherMetricas();
  preencherSentimentos();
  preencherAlertas();
  preencherRadar();
  preencherFluxo();
  preencherEditorial();
  preencherArtefatos();
  preencherLimites();
  preencherResumoExecucao();
  configurarReplay();
  configurarClassificador();
})();
