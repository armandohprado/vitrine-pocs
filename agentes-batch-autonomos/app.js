const execucaoReal = {
  geradoEm: '2026-11-29T02:55:36.238Z',
  comandoTestes: 'pnpm test',
  comandoProva: 'pnpm prove',
  resumoTestes: {
    total: 7,
    passou: 6,
    falhou: 0,
    pulou: 1,
    duracaoMs: 631
  },
  execucoes: [
    {
      rotulo: 'execucao-1',
      iniciadaEm: '2026-11-29T02:55:34.980Z',
      finalizadaEm: '2026-11-29T02:55:35.569Z',
      exitCode: 0,
      status: 'success',
      relatorio: 'runs/2026-11-29T02-55-35-030Z.json',
      stdout: [
        '[ok] api-direct: 31ms',
        '[ok] browser-headless: 499ms',
        '[report-json] {"path":"runs/2026-11-29T02-55-35-030Z.json"}',
        '[fim] relatório em runs/2026-11-29T02-55-35-030Z.json'
      ],
      browser: {
        modo: '--headless=new',
        perfil: 'connectors/.session/browser-profile',
        visitas: 1,
        sessaoReutilizada: false,
        provaReal: true,
        simulado: false
      },
      api: {
        registros: 2,
        fonte: 'fixture HTTP local controlada'
      }
    },
    {
      rotulo: 'execucao-2',
      iniciadaEm: '2026-11-29T02:55:35.569Z',
      finalizadaEm: '2026-11-29T02:55:36.235Z',
      exitCode: 0,
      status: 'success',
      relatorio: 'runs/2026-11-29T02-55-35-617Z.json',
      stdout: [
        '[ok] api-direct: 34ms',
        '[ok] browser-headless: 573ms',
        '[report-json] {"path":"runs/2026-11-29T02-55-35-617Z.json"}',
        '[fim] relatório em runs/2026-11-29T02-55-35-617Z.json'
      ],
      browser: {
        modo: '--headless=new',
        perfil: 'connectors/.session/browser-profile',
        visitas: 2,
        sessaoReutilizada: true,
        provaReal: true,
        simulado: false
      },
      api: {
        registros: 2,
        fonte: 'fixture HTTP local controlada'
      }
    }
  ]
};

const camadaSimulada = {
  marcador: 'SIMULADO',
  chamadas: 0,
  transporteLocal(endpoint) {
    if (endpoint === '/api') {
      return Promise.resolve({
        marcador: 'SIMULADO',
        endpoint: '/api',
        dados: [
          { id: 1, title: 'registro-controlado-1' },
          { id: 2, title: 'registro-controlado-2' }
        ]
      });
    }
    return Promise.reject(new Error(`endpoint local desconhecido: ${endpoint}`));
  }
};

async function buscarJsonComRetrySimulado(endpoint, { retries = 3 } = {}) {
  let ultimoErro;
  for (let tentativa = 0; tentativa <= retries; tentativa += 1) {
    try {
      return await camadaSimulada.transporteLocal(endpoint);
    } catch (erro) {
      ultimoErro = erro;
      if (tentativa >= retries) break;
      await pausa(120 * (2 ** tentativa));
    }
  }
  throw ultimoErro;
}

function pausa(ms) {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

function criarEvento(texto, tipo = 'info') {
  const item = document.createElement('li');
  item.className = tipo === 'ok' ? 'is-ok' : tipo === 'simulado' ? 'is-simulated' : 'is-info';
  const strong = document.createElement('strong');
  strong.textContent = texto;
  item.append(strong);
  return item;
}

function limparLog(log) {
  while (log.firstChild) log.removeChild(log.firstChild);
}

function adicionarEvento(log, texto, tipo) {
  log.append(criarEvento(texto, tipo));
}

function eventosDaExecucao(execucao) {
  const eventos = [
    [`${execucao.rotulo}: iniciada em ${execucao.iniciadaEm}`, 'info'],
    [execucao.stdout[0], 'ok'],
    [`api: ${execucao.api.registros} registros via ${execucao.api.fonte}`, 'info'],
    [execucao.stdout[1], 'ok'],
    [
      `browser: modo ${execucao.browser.modo}, perfil isolado, visita ${execucao.browser.visitas}`,
      'info'
    ],
    [
      `persistência na execução real original: sessão ${execucao.browser.sessaoReutilizada ? 'reutilizada' : 'inicial criada'}; prova real = ${execucao.browser.provaReal}; browser simulado = ${execucao.browser.simulado}`,
      'info'
    ],
    [execucao.stdout[2], 'ok'],
    [execucao.stdout[3], 'ok'],
    [`${execucao.rotulo}: finalizada com exit code ${execucao.exitCode} e status ${execucao.status}`, 'ok']
  ];
  return eventos;
}

async function executarReplay() {
  const botao = document.querySelector('#replay-button');
  const status = document.querySelector('#replay-status');
  const log = document.querySelector('#replay-log');
  botao.disabled = true;
  status.textContent = 'executando';
  limparLog(log);
  adicionarEvento(log, `fonte do replay: verificação real gerada em ${execucaoReal.geradoEm}`, 'info');
  await pausa(420);

  for (const execucao of execucaoReal.execucoes) {
    for (const [texto, tipo] of eventosDaExecucao(execucao)) {
      adicionarEvento(log, texto, tipo);
      await pausa(340);
    }
  }

  adicionarEvento(log, 'resultado consolidado: SUCESSO; contador persistente 1 → 2; cookie reenviado na segunda carga', 'ok');
  adicionarEvento(log, 'observação: a demonstração não executa rede nem backend; apenas reproduz evidência já verificada', 'simulado');
  status.textContent = 'SUCESSO';
  botao.disabled = false;
  botao.textContent = 'Executar novamente';
}

async function consultarApiSimulada() {
  const saida = document.querySelector('#sim-output');
  const registros = document.querySelector('#sim-registros');
  camadaSimulada.chamadas += 1;
  saida.textContent = 'consultando camada local...';
  try {
    const resposta = await buscarJsonComRetrySimulado('/api');
    registros.textContent = `${resposta.dados.length} registros fictícios · ${camadaSimulada.chamadas} consulta(s) local(is)`;
    saida.textContent = JSON.stringify({
      status: 'ok',
      origem: resposta.marcador,
      endpoint: resposta.endpoint,
      chamadaLocal: camadaSimulada.chamadas,
      dados: resposta.dados
    }, null, 2);
  } catch (erro) {
    saida.textContent = JSON.stringify({ status: 'erro', origem: 'SIMULADO', mensagem: erro.message }, null, 2);
  }
}

function iniciarVitrine() {
  document.querySelector('#replay-button').addEventListener('click', executarReplay);
  document.querySelector('#simulate-button').addEventListener('click', consultarApiSimulada);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciarVitrine);
} else {
  iniciarVitrine();
}
