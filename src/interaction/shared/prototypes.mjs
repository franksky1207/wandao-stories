/**
 * Four isolated batch-0 interface exemplars. None is a formal story, question-bank,
 * production version implementation or claim of a finished core gameplay.
 */
export const quizFixture = Object.freeze([
  ['7 × 8 等於多少？', ['48','54','56','64'], 2, '7 × 8 = 56。'],
  ['一個正方形邊長為 5，周長是多少？', ['10','15','20','25'], 2, '四條邊各長 5，所以周長是 20。'],
  ['下列何者是質數？', ['9','15','21','17'], 3, '17 的正因數只有 1 與 17。'],
  ['三角形內角和是多少度？', ['90','180','270','360'], 1, '平面三角形的內角和為 180 度。'],
  ['3/4 換算為百分比是多少？', ['25%','50%','75%','80%'], 2, '3 除以 4 為 0.75，也就是 75%。'],
  ['連續四個整數 2、3、4、5 的總和為何？', ['12','14','16','18'], 1, '2 + 3 + 4 + 5 = 14。'],
  ['81 的正平方根為何？', ['8','9','10','81'], 1, '9 × 9 = 81。'],
  ['如果 x + 4 = 10，x 等於多少？', ['4','5','6','14'], 2, '等式兩邊同減 4，得到 x = 6。'],
  ['圓形的半徑是 4，直徑是多少？', ['2','4','8','16'], 2, '直徑是半徑的兩倍，因此為 8。'],
  ['2 的三次方為何？', ['6','8','9','12'], 1, '2 × 2 × 2 = 8。'],
  ['0.25 等於下列哪個分數？', ['1/2','1/3','1/4','3/4'], 2, '0.25 = 25/100 = 1/4。'],
  ['10、20、30 的平均數是多少？', ['10','15','20','30'], 2, '三數總和為 60，再除以 3 即 20。'],
].map(([prompt, options, correctIndex, explanation], i) => Object.freeze({
  id: 'fixture-q-' + String(i + 1).padStart(2, '0'), prompt,
  options: Object.freeze(options), correctIndex, explanation,
})));

function shuffledQuestions(bank, random) {
  const candidates = [...bank];
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, 10);
}

const quizQuestionMs = 10000;
function recordAnswer(state, selectedIndex, timeout) {
  if (state.review || state.status !== 'active') return state;
  const q = state.question;
  const correct = !timeout && selectedIndex === q.correctIndex;
  const review = { correct, selectedIndex, correctIndex: q.correctIndex,
    explanation: q.explanation, timeout };
  return { ...state, review,
    answers: [...state.answers, { questionId: q.id, correct, selectedIndex, timeout }] };
}
export function createQuizPrototype(bank, random=Math.random) {
  if (!Array.isArray(bank) || bank.length<10 || new Set(bank.map(q=>q.id)).size!==bank.length ||
      bank.some(q=>!q.id||!q.prompt||!Array.isArray(q.options)||q.options.length!==4||new Set(q.options).size!==4||
        !Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>3||!q.explanation))
    throw new Error('問答測資至少10個唯一題目、四個不同選項及唯一正解');
  const validatedBank=structuredClone(bank);
  return Object.freeze({
  kind: 'quiz', timed: true, canPause: false,
  initial() {
    const questions = shuffledQuestions(validatedBank,random);
    return { index: 0, total: 10, questions, question: questions[0],
      remainingMs: quizQuestionMs, review: null, answers: [], result: null };
  },
  reduce(state, action) {
    if (action.type === 'answer' && Number.isInteger(action.index) && action.index >= 0 && action.index < 4)
      return recordAnswer(state, action.index, false);
    if (action.type === 'timeout') return recordAnswer(state, null, true);
    if (action.type !== 'next' || !state.review) return state;
    if (state.index + 1 >= state.total) {
      const correct = state.answers.filter(answer => answer.correct).length;
      return { ...state, status: 'complete', result: { success: correct >= 6, correct, total: 10 } };
    }
    const index = state.index + 1;
    return { ...state, index, question: state.questions[index],
      remainingMs: quizQuestionMs, review: null };
  },
  });
}
export const quizPrototype = createQuizPrototype(quizFixture);

export const participationPrototype = Object.freeze({
  kind: 'participation',
  initial: () => ({ actions: 0, intensity: 0, result: null }),
  reduce(state, action) {
    // The fixture's interactive intensity is feedback ONLY, never a qualification.
    if (action.type === 'interact') return { ...state,
      actions: state.actions + 1, intensity: (state.intensity + 1) % 4 };
    if (action.type === 'finish') return { ...state, status: 'complete', result: { success: true } };
    return state;
  },
});

const target = Object.freeze([true,false,true,false,true,false,true,false,true]);
export const challengePrototype = Object.freeze({
  kind: 'challenge', canPause: true,
  initial: () => ({ cells: Array(9).fill(false), target: [...target], result: null }),
  reduce(state, action) {
    if (action.type === 'toggle' && Number.isInteger(action.index) && action.index >= 0 && action.index < 9) {
      const cells = [...state.cells];
      cells[action.index] = !cells[action.index];
      return { ...state, cells };
    }
    if (action.type === 'finish') {
      const success = state.cells.length === state.target.length
        && state.cells.every((cell, i) => cell === state.target[i]);
      return { ...state, status: 'complete', result: { success } };
    }
    return state;
  },
});

export const narrativeFixture = Object.freeze({
  sceneId: 'bg-01-01',
  npcNames: Object.freeze(['洛芙', '百面先生']),
  paragraphs: Object.freeze([
    Object.freeze({ speaker: '旁白', text: '你踏進廣場。石階上留著幾道尚未擦掉的線條，像是有人剛離開。這是一段介面測試文字，並非正式故事。', visibleNpcIndices: Object.freeze([]), speakerIndex: null }),
    Object.freeze({ speaker: '洛芙', text: '先別緊張，今天只是試走一趟。你可以慢慢讀完這整段，不需要等字一個個出現。', visibleNpcIndices: Object.freeze([0]), speakerIndex: 0 }),
    Object.freeze({ speaker: '百面先生', text: '原來你們在這裡！那就一起看看場景裡兩個人物的位置吧。', visibleNpcIndices: Object.freeze([0,1]), speakerIndex: 1 }),
  ]),
});
export const narrativePrototype = Object.freeze({
  kind: 'narrative',
  initial: () => ({ ...narrativeFixture, index: 0, result: null }),
  reduce(state, action) {
    if (action.type !== 'next') return state;
    if (state.index + 1 >= state.paragraphs.length)
      return { ...state, status: 'complete', result: { success: true } };
    return { ...state, index: state.index + 1 };
  },
});
