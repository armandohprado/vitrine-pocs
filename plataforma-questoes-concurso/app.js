const SIMULATED_QUESTIONS = [
  {
    statement: 'SIMULADO — Se uma equipe percorre 72 km em 3 horas, qual é a velocidade média?',
    alternatives: ['18 km/h', '21 km/h', '24 km/h', '27 km/h'],
    correctIndex: 2,
    explanation: 'Divide-se a distância pelo tempo: 72 ÷ 3 = 24 km/h.'
  },
  {
    statement: 'SIMULADO — Quanto é 15% de 80?',
    alternatives: ['10', '12', '14', '16'],
    correctIndex: 1,
    explanation: '15% equivale a 0,15; 80 × 0,15 = 12.'
  },
  {
    statement: 'SIMULADO — Assinale a frase com o verbo haver usado corretamente no sentido de existir.',
    alternatives: ['Havia muitos candidatos.', 'Haviam muitos candidatos.', 'Havia de haverem candidatos.', 'Haviam candidatos na sala ontem e haverão hoje.'],
    correctIndex: 0,
    explanation: 'Haver no sentido de existir é impessoal e permanece na terceira pessoa do singular.'
  },
  {
    statement: 'SIMULADO — Qual prática melhora a retenção de conteúdo em estudos?',
    alternatives: ['leitura única sem revisão', 'revisões espaçadas e prática ativa', 'troca constante de material', 'estudo apenas na véspera'],
    correctIndex: 1,
    explanation: 'Revisão espaçada e recuperação ativa fortalecem a memória de longo prazo.'
  }
];

const state = {
  access: 'blocked',
  answers: {},
  index: 0,
  history: []
};

const $ = selector => document.querySelector(selector);

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function letter(index) {
  return String.fromCharCode(65 + index);
}

function show(selector, visible) {
  $(selector).hidden = !visible;
}

function setAccess(access, hintText) {
  state.access = access;
  const badge = $('[data-access-badge]');
  badge.textContent = access === 'active' ? 'SIMULADO: acesso ativo' : 'SIMULADO: acesso bloqueado';
  badge.classList.toggle('is-active', access === 'active');
  $('[data-start-quiz]').disabled = access !== 'active';
  $('.hint').textContent = hintText || (access === 'active' ? 'Acesso simulado liberado.' : 'Libere o acesso simulado para iniciar.');
}

function addEventLog(type, description) {
  const item = document.createElement('li');
  item.append(element('strong', '', type), document.createTextNode(` — ${description}`));
  $('[data-event-log]').prepend(item);
}

function scoreAttempt(questions, answers) {
  let correctCount = 0;
  for (const [index, question] of questions.entries()) {
    if (answers[index] === question.correctIndex) correctCount += 1;
  }
  return {
    correctCount,
    scorePercent: Math.round((correctCount / questions.length) * 1000) / 10
  };
}

$('[data-event-purchase]').addEventListener('click', () => {
  setAccess('active');
  addEventLog('purchase_approved SIMULADO', 'acesso ativado na camada local da vitrine');
});

$('[data-event-refund]').addEventListener('click', () => {
  const quizInProgress = !$('[data-quiz-box]').hidden;
  setAccess('blocked', quizInProgress ? 'Acesso bloqueado; a tentativa em andamento foi interrompida.' : undefined);
  if (quizInProgress) {
    state.answers = {};
    state.index = 0;
    show('[data-quiz-box]', false);
    show('[data-result-box]', false);
    show('[data-quiz-start]', true);
  }
  addEventLog('refund SIMULADO', quizInProgress ? 'acesso bloqueado; sessão simulada encerrada antes da correção' : 'acesso bloqueado na camada local da vitrine');
});

$('[data-start-quiz]').addEventListener('click', () => {
  state.answers = {};
  state.index = 0;
  show('[data-quiz-start]', false);
  show('[data-result-box]', false);
  show('[data-quiz-box]', true);
  renderQuestion();
});

function renderQuestion() {
  const question = SIMULATED_QUESTIONS[state.index];
  $('[data-quiz-position]').textContent = `Questão ${state.index + 1} de ${SIMULATED_QUESTIONS.length}`;
  const progress = $('[data-quiz-progress]');
  progress.max = SIMULATED_QUESTIONS.length;
  progress.value = state.index + 1;
  progress.textContent = `${state.index + 1} de ${SIMULATED_QUESTIONS.length}`;

  const box = $('[data-question-box]');
  box.replaceChildren();
  const wrapper = element('div', 'question');
  wrapper.append(element('h4', '', question.statement));
  const options = element('fieldset', 'options');
  const legend = element('legend', '', 'Selecione uma alternativa');
  options.append(legend);

  question.alternatives.forEach((alternative, alternativeIndex) => {
    const label = element('label', 'option');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'simulated-answer';
    input.value = String(alternativeIndex);
    input.checked = state.answers[state.index] === alternativeIndex;
    input.addEventListener('change', () => {
      state.answers[state.index] = alternativeIndex;
      updateActions();
    });
    label.append(input, element('span', '', `${letter(alternativeIndex)}) ${alternative}`));
    options.append(label);
  });
  wrapper.append(options);
  box.append(wrapper);
  $('[data-quiz-error]').hidden = true;
  updateActions();
}

function updateActions() {
  const answered = state.answers[state.index] !== undefined;
  $('[data-previous]').disabled = state.index === 0;
  $('[data-next]').hidden = state.index === SIMULATED_QUESTIONS.length - 1;
  $('[data-next]').disabled = !answered;
  $('[data-finish]').hidden = state.index !== SIMULATED_QUESTIONS.length - 1;
  $('[data-finish]').disabled = !SIMULATED_QUESTIONS.every((_, index) => state.answers[index] !== undefined);
}

$('[data-previous]').addEventListener('click', () => {
  if (state.index > 0) {
    state.index -= 1;
    renderQuestion();
  }
});

$('[data-next]').addEventListener('click', () => {
  if (state.answers[state.index] === undefined) {
    const error = $('[data-quiz-error]');
    error.textContent = 'Selecione uma alternativa antes de avançar.';
    error.hidden = false;
    return;
  }
  state.index += 1;
  renderQuestion();
});

$('[data-finish]').addEventListener('click', () => {
  const result = scoreAttempt(SIMULATED_QUESTIONS, state.answers);
  renderResult(result);
  addHistory(result);
  show('[data-quiz-box]', false);
  show('[data-result-box]', true);
});

function renderResult(result) {
  $('[data-score]').textContent = `${result.scorePercent}%`;
  $('[data-score-summary]').textContent = `${result.correctCount} de ${SIMULATED_QUESTIONS.length} corretas · correção local SIMULADA`;
  const list = $('[data-review-list]');
  list.replaceChildren();

  SIMULATED_QUESTIONS.forEach((question, index) => {
    const selected = state.answers[index];
    const correct = selected === question.correctIndex;
    const item = element('article', 'review-item');
    item.append(element('span', `review-pill ${correct ? 'correct' : 'wrong'}`, correct ? 'Acertou' : 'Errou'));
    item.append(element('h4', '', `${index + 1}. ${question.statement}`));
    item.append(element('p', '', `Sua resposta: ${letter(selected)}) ${question.alternatives[selected]}`));
    item.append(element('p', '', `Gabarito: ${letter(question.correctIndex)}) ${question.alternatives[question.correctIndex]}`));
    item.append(element('p', '', `Comentário: ${question.explanation}`));
    list.append(item);
  });
}

function addHistory(result) {
  state.history.unshift({
    time: new Date(),
    correctCount: result.correctCount,
    total: SIMULATED_QUESTIONS.length,
    scorePercent: result.scorePercent
  });
  const tbody = $('[data-history-body]');
  tbody.replaceChildren();
  for (const item of state.history) {
    const row = document.createElement('tr');
    row.append(
      element('td', '', item.time.toLocaleTimeString('pt-BR')),
      element('td', '', `${item.correctCount}/${item.total}`),
      element('td', '', `${item.scorePercent}%`)
    );
    tbody.append(row);
  }
}

$('[data-restart]').addEventListener('click', () => {
  state.answers = {};
  state.index = 0;
  show('[data-result-box]', false);
  show('[data-quiz-start]', true);
});

setAccess('blocked');
addEventLog('estado inicial SIMULADO', 'nenhum evento externo real foi recebido');
