// SPDX-License-Identifier: MIT. Copyright (c) 2026 Rasmus Pagh.
// The test page: take the multiple-choice problems of a QTI package (an
// example from the repository or an uploaded file) and have them graded.
// Everything runs in the browser; answers are kept only in this browser.
'use strict';

// The example packages in the repository, relative to the repository root.
// A test keeps this list equal to the committed *-qti.zip files.
const EXAMPLES = [
  'ad-exams/danish/ad-problems-2023-april-qti.zip',
  'ad-exams/danish/ad-problems-2023-trial-qti.zip',
  'ad-exams/danish/ad-problems-2024-april-qti.zip',
  'ad-exams/danish/ad-problems-2024-june-qti.zip',
  'ad-exams/danish/ad-problems-2025-june-qti.zip',
  'ad-exams/danish/ad-problems-2025-march-qti.zip',
  'ad-exams/danish/ad-problems-2026-april-qti.zip',
  'ad-exams/danish/ad-problems-2026-june-qti.zip',
  'ad-exams/english/ad-problems-2023-april-qti.zip',
  'ad-exams/english/ad-problems-2023-trial-qti.zip',
  'ad-exams/english/ad-problems-2024-april-qti.zip',
  'ad-exams/english/ad-problems-2024-june-qti.zip',
  'ad-exams/english/ad-problems-2025-june-qti.zip',
  'ad-exams/english/ad-problems-2025-march-qti.zip',
  'ad-exams/english/ad-problems-2026-april-qti.zip',
  'ad-exams/english/ad-problems-2026-june-qti.zip',
  'dma-exams/danish/dma-problems-2026-april-qti.zip',
  'dma-exams/danish/dma-problems-2026-january-qti.zip',
  'dma-exams/danish/dma-problems-2026-trial-qti.zip',
  'dma-exams/english/dma-problems-2026-april-qti.zip',
  'dma-exams/english/dma-problems-2026-january-qti.zip',
  'dma-exams/english/dma-problems-2026-trial-qti.zip',
];

const COURSES = { ad: 'Algorithms and Data Structures (AD)', dma: 'Discrete Mathematics and Algorithms (DMA)' };
const STORAGE_PREFIX = 'latex2quiz-test:';

// The texts of a test, in the language of its package (Danish or English).
const TEXTS = {
  en: {
    info: (problems, points) => `${problems} multiple-choice problems, ${points} points.`,
    skipped: count => ` Written problems are left out (${count}).`,
    position: (index, count) => `Problem ${index} of ${count}`,
    previous: 'Previous',
    next: 'Next',
    submit: 'Submit for grading',
    restart: 'Take the test again',
    total: (score, max, percent) => `${score} of ${max} points (${percent} %)`,
    score: (score, max) => `Score: ${score} of ${max} points`,
    notAnswered: ' (not answered)',
    option: number => `Option ${number}`,
    correctOption: 'correct option',
    help: 'Tick the options you consider correct.',
    helpYesNo: 'Tick the options you consider correct, numbered as in the problem. ' +
      'An option you leave unticked counts as answered "no".',
    helpUnanswered: 'A problem with no option ticked counts as not answered and scores 0.',
    confirmUnanswered: (count, total) => `${count} of ${total} problems are not answered. Submit anyway?`,
    confirmSubmit: 'Submit your answers for grading?',
    confirmRestart: 'Clear your answers and take the test again?',
    startQuiz: 'Start quiz',
    continueQuiz: 'Continue quiz',
    seeResults: 'See results',
    back: '← Back to start',
    scoringTitle: 'Scoring',
    scoringYesNo: 'Each problem has one or more correct options; tick those you consider correct. ' +
      'Every option counts the same: an option you judge correctly (a correct option ticked, or a wrong ' +
      'option left unticked) gives 1/n of the problem\'s points, and an option you judge wrongly gives ' +
      'minus 1/n, where n is the number of options. So ticking a wrong option, or leaving a correct one ' +
      'unticked, costs points.',
    scoringPlain: 'Each problem has one or more correct options; tick those you consider correct. ' +
      'Ticking a correct option gives a share of the problem\'s points, and the correct options together ' +
      'give full points. Ticking a wrong option gives negative points: the wrong options together deduct ' +
      'the problem\'s full points. An option left unticked gives 0.',
    scoringOther: 'Each problem is graded by the scoring rules in the package.',
    floor: 'A problem never scores below 0, and a problem with nothing ticked scores 0.',
    noFloor: 'A problem can score below 0, but a problem with nothing ticked scores 0.',
  },
  da: {
    info: (problems, points) => `${problems} multiple choice-opgaver, ${points} point.`,
    skipped: count => ` De skriftlige opgaver er udeladt (${count}).`,
    position: (index, count) => `Opgave ${index} af ${count}`,
    previous: 'Forrige',
    next: 'Næste',
    submit: 'Aflever til bedømmelse',
    restart: 'Tag testen igen',
    total: (score, max, percent) => `${score} af ${max} point (${percent} %)`,
    score: (score, max) => `Point: ${score} af ${max}`,
    notAnswered: ' (ikke besvaret)',
    option: number => `Svarmulighed ${number}`,
    correctOption: 'korrekt svarmulighed',
    help: 'Sæt kryds ved de svarmuligheder, du mener er korrekte.',
    helpYesNo: 'Sæt kryds ved de svarmuligheder, du mener er korrekte, nummereret som i opgaven. ' +
      'En svarmulighed uden kryds tæller som svaret "nej".',
    helpUnanswered: 'En opgave uden kryds tæller som ikke besvaret og giver 0 point.',
    confirmUnanswered: (count, total) => `${count} af ${total} opgaver er ikke besvaret. Vil du aflevere alligevel?`,
    confirmSubmit: 'Vil du aflevere dine svar til bedømmelse?',
    confirmRestart: 'Vil du slette dine svar og tage testen igen?',
    startQuiz: 'Start quizzen',
    continueQuiz: 'Fortsæt quizzen',
    seeResults: 'Se resultatet',
    back: '← Tilbage til forsiden',
    scoringTitle: 'Pointgivning',
    scoringYesNo: 'Hver opgave har en eller flere korrekte svarmuligheder; sæt kryds ved dem, du mener er ' +
      'korrekte. Alle svarmuligheder tæller lige meget: en svarmulighed, du bedømmer rigtigt (kryds ved en ' +
      'korrekt eller intet kryds ved en forkert), giver 1/n af opgavens point, og en svarmulighed, du ' +
      'bedømmer forkert, giver minus 1/n, hvor n er antallet af svarmuligheder. Et kryds ved en forkert ' +
      'svarmulighed, eller intet kryds ved en korrekt, koster altså point.',
    scoringPlain: 'Hver opgave har en eller flere korrekte svarmuligheder; sæt kryds ved dem, du mener er ' +
      'korrekte. Et kryds ved en korrekt svarmulighed giver en andel af opgavens point, og de korrekte ' +
      'svarmuligheder giver tilsammen fuldt point. Et kryds ved en forkert svarmulighed giver minuspoint: ' +
      'de forkerte svarmuligheder trækker tilsammen opgavens fulde point fra. En svarmulighed uden kryds giver 0.',
    scoringOther: 'Hver opgave bedømmes efter pakkens egne regler.',
    floor: 'En opgave giver aldrig under 0 point, og en opgave uden kryds giver 0 point.',
    noFloor: 'En opgave kan give under 0 point, men en opgave uden kryds giver 0 point.',
  },
};

// The language of a package: that of its first item, if Danish.
function languageOf(items) {
  return /^da\b/i.test(items[0].lang) ? 'da' : 'en';
}

let T = TEXTS.en;

const $ = id => document.getElementById(id);

// ---------------------------------------------------------------- examples

function exampleLabel(path) {
  const match = /^(\w+)-exams\/(\w+)\/\w+-problems-(\d{4})-(\w+)-qti\.zip$/.exec(path);
  if (!match) return path;
  const [, , language, year, session] = match;
  const name = session === 'trial' ? 'trial exam' : session[0].toUpperCase() + session.slice(1);
  return `${year} ${name} (${language === 'danish' ? 'Danish' : 'English'})`;
}

function fillExamples() {
  const select = $('example');
  const groups = {};
  for (const path of EXAMPLES) {
    const course = path.split('-')[0];
    if (!groups[course]) {
      groups[course] = document.createElement('optgroup');
      groups[course].label = COURSES[course] || course.toUpperCase();
      select.append(groups[course]);
    }
    groups[course].append(new Option(exampleLabel(path), path));
  }
}

// ----------------------------------------------------------- QTI packages

const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp' };

// The path of `relative` as seen from the file `base`, both inside the zip.
function resolvePath(base, relative) {
  try {
    return decodeURIComponent(new URL(relative, 'https://zip.invalid/' + base).pathname.slice(1));
  } catch (error) {
    return relative;
  }
}

function elements(node, name) {
  return Array.from(node.getElementsByTagNameNS('*', name));
}

function number(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseXml(text, name) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new Error(`${name} is not well-formed XML.`);
  return doc;
}

// The item files in the order of the manifest, or else in name order.
function itemPaths(files, decode) {
  const manifestName = Object.keys(files).find(name => /(^|\/)imsmanifest\.xml$/i.test(name));
  if (manifestName) {
    const manifest = parseXml(decode(files[manifestName]), manifestName);
    const paths = elements(manifest, 'resource')
      .filter(resource => /imsqti_item/i.test(resource.getAttribute('type') || ''))
      .map(resource => resolvePath(manifestName, resource.getAttribute('href') || ''))
      .filter(path => path in files);
    if (paths.length) return { paths, title: manifestTitle(manifest), id: manifest.documentElement.getAttribute('identifier') };
  }
  const paths = Object.keys(files).filter(name => name.endsWith('.xml') && /assessmentItem/.test(decode(files[name]))).sort();
  return { paths, title: null, id: null };
}

function manifestTitle(manifest) {
  const title = elements(manifest, 'title')[0];
  return title ? title.textContent.trim() : null;
}

// Converts QTI's XHTML content to HTML, keeping only plain markup. Images
// get the package's files as object URLs. Interactions and feedback inside
// the content are left out; `onInteraction` places the choices.
const KEEP = new Set(['div', 'p', 'span', 'br', 'strong', 'em', 'b', 'i', 'u', 'sub', 'sup', 'ul', 'ol', 'li',
  'table', 'thead', 'tbody', 'tr', 'td', 'th', 'pre', 'code', 'blockquote', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr']);
const DROP = new Set(['feedbackBlock', 'feedbackInline', 'rubricBlock', 'modalFeedback', 'script', 'style']);

function convertContent(node, context, onInteraction) {
  const fragment = document.createDocumentFragment();
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      fragment.append(child.textContent);
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;
    const name = child.localName;
    if (DROP.has(name)) continue;
    if (/Interaction$/.test(name)) {
      if (onInteraction) fragment.append(onInteraction(child));
      continue;
    }
    if (name === 'img') {
      const img = document.createElement('img');
      img.src = context.url(resolvePath(context.base, child.getAttribute('src') || ''));
      img.alt = child.getAttribute('alt') || '';
      const width = number(child.getAttribute('width'));
      if (width) img.width = width;
      fragment.append(img);
      continue;
    }
    const element = document.createElement(KEEP.has(name) ? name : 'span');
    element.append(convertContent(child, context, onInteraction));
    fragment.append(element);
  }
  return fragment;
}

function parseItem(xml, path, context) {
  const doc = parseXml(xml, path);
  const root = doc.documentElement;
  const interaction = elements(doc, 'choiceInteraction')[0];
  if (root.localName !== 'assessmentItem' || !interaction) return null;
  const responseId = interaction.getAttribute('responseIdentifier');
  const declaration = elements(doc, 'responseDeclaration')
    .find(element => element.getAttribute('identifier') === responseId);
  const mappingElement = declaration && elements(declaration, 'mapping')[0];
  let mapping = null;
  if (mappingElement) {
    mapping = {
      defaultValue: number(mappingElement.getAttribute('defaultValue')) || 0,
      lowerBound: number(mappingElement.getAttribute('lowerBound')),
      upperBound: number(mappingElement.getAttribute('upperBound')),
      entries: {},
    };
    for (const entry of elements(mappingElement, 'mapEntry')) {
      mapping.entries[entry.getAttribute('mapKey')] = number(entry.getAttribute('mappedValue')) || 0;
    }
  }
  const correctElement = declaration && elements(declaration, 'correctResponse')[0];
  const correct = correctElement ? elements(correctElement, 'value').map(value => value.textContent.trim()) : [];
  const score = elements(doc, 'outcomeDeclaration').find(element => element.getAttribute('identifier') === 'SCORE');
  const normalMaximum = score ? number(score.getAttribute('normalMaximum')) : null;
  const itemContext = { ...context, base: path };
  const choiceElements = elements(interaction, 'simpleChoice');
  const choices = choiceElements.map(choice => ({
    id: choice.getAttribute('identifier'),
    text: (elements(choice, 'img').map(img => img.getAttribute('alt') || '').join(' ') || choice.textContent).trim(),
    element: choice,
  }));
  const item = {
    id: root.getAttribute('identifier') || path,
    title: root.getAttribute('title') || path,
    lang: root.getAttributeNS('http://www.w3.org/XML/1998/namespace', 'lang') || root.getAttribute('xml:lang') || '',
    choices,
    mapping,
    correct,
    maxScore: QuizCore.maxScore(mapping, normalMaximum),
  };
  // Rendering is deferred: the body and the feedback are converted when shown.
  item.body = () => {
    let choiceSlot = null;
    const fragment = convertContent(elements(doc, 'itemBody')[0] || root, itemContext, () => {
      choiceSlot = document.createElement('div');
      choiceSlot.className = 'choice-slot';
      return choiceSlot;
    });
    return { fragment, choiceSlot };
  };
  item.choiceContent = index => convertContent(choiceElements[index], itemContext);
  item.feedback = () => {
    const fragment = document.createDocumentFragment();
    for (const feedback of elements(doc, 'modalFeedback')) fragment.append(convertContent(feedback, itemContext));
    return fragment;
  };
  return item;
}

function loadPackage(buffer, name) {
  let files;
  try {
    files = fflate.unzipSync(new Uint8Array(buffer));
  } catch (error) {
    throw new Error(`${name} is not a ZIP file.`);
  }
  const decoder = new TextDecoder('utf-8');
  const decode = bytes => decoder.decode(bytes);
  const urls = {};
  const context = {
    url(path) {
      if (!(path in files)) return '';
      if (!urls[path]) {
        const extension = path.split('.').pop().toLowerCase();
        urls[path] = URL.createObjectURL(new Blob([files[path]], { type: MIME[extension] || 'application/octet-stream' }));
      }
      return urls[path];
    },
  };
  const { paths, title, id } = itemPaths(files, decode);
  const items = [];
  let skipped = 0;
  for (const path of paths) {
    const item = parseItem(decode(files[path]), path, context);
    if (item) items.push(item);
    else skipped += 1;
  }
  if (!items.length) throw new Error(`${name} contains no multiple-choice items.`);
  return {
    name,
    title: title || name.replace(/(-qti)?\.zip$/i, ''),
    key: STORAGE_PREFIX + (id || name) + ':' + items.map(item => item.id).join(','),
    items,
    skipped,
    release() { Object.values(urls).forEach(url => URL.revokeObjectURL(url)); },
  };
}

// ------------------------------------------------------------------ state

let test = null;
let state = null; // { answers: { itemId: [bool] }, current, submitted }

function freshState() {
  return { answers: {}, current: 0, submitted: false };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(test.key) || 'null');
    if (saved && typeof saved === 'object' && saved.answers) return { ...freshState(), ...saved };
  } catch (error) { /* storage unavailable or corrupt */ }
  return freshState();
}

function saveState() {
  try { localStorage.setItem(test.key, JSON.stringify(state)); } catch (error) { /* not essential */ }
}

function checkedFor(item) {
  const count = QuizCore.itemOptions(item).options.length;
  const saved = state.answers[item.id] || [];
  return Array.from({ length: count }, (_, index) => Boolean(saved[index]));
}

function answered(item) {
  return checkedFor(item).some(Boolean);
}

function setStatus(text, kind = '') {
  const status = $('load-status');
  status.textContent = text;
  status.className = 'hint ' + kind;
}

function format(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0$/, '');
}

// ------------------------------------------------------------- rendering

function start(loaded) {
  if (test) test.release();
  test = loaded;
  state = loadState();
  if (state.current >= test.items.length) state.current = 0;
  const language = languageOf(test.items);
  T = TEXTS[language];
  $('intro').lang = language;
  $('quiz').lang = language;
  const info = T.info(test.items.length, format(totalMax())) + (test.skipped ? T.skipped(test.skipped) : '');
  $('test-title').textContent = $('intro-title').textContent = test.title;
  $('test-info').textContent = $('intro-info').textContent = info;
  $('scoring-title').textContent = T.scoringTitle;
  $('scoring').textContent = scoringText();
  $('previous').textContent = T.previous;
  $('next').textContent = T.next;
  $('submit').textContent = T.submit;
  $('restart').textContent = T.restart;
  $('back').textContent = T.back;
  updateStartButton();
  $('intro').hidden = false;
  if (history.state && history.state.view === 'quiz') {
    // Reloaded while taking the test: stay there.
    render();
    showView('quiz');
    return;
  }
  showView('landing');
  $('intro').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// The scoring rules of the test, in words: those of latex2quiz's yes/no or
// plain items, or else a pointer to the package's own rules.
function scoringText() {
  const kinds = new Set(test.items.map(item => !item.mapping ? 'other' : QuizCore.itemOptions(item).yesNo ? 'yesNo' : 'plain'));
  const kind = kinds.size === 1 ? [...kinds][0] : 'other';
  const text = { yesNo: T.scoringYesNo, plain: T.scoringPlain, other: T.scoringOther }[kind];
  const floored = test.items.every(item => item.mapping && item.mapping.lowerBound !== null && item.mapping.lowerBound >= 0);
  return `${text} ${floored ? T.floor : kind === 'other' ? '' : T.noFloor}`.trim();
}

function updateStartButton() {
  const started = test.items.some(answered);
  $('start-quiz').textContent = state.submitted ? T.seeResults : started ? T.continueQuiz : T.startQuiz;
}

function showView(view) {
  $('landing').hidden = view !== 'landing';
  $('quiz').hidden = view !== 'quiz';
  if (view === 'landing' && test) updateStartButton();
  window.scrollTo(0, 0);
}

function startQuiz() {
  if (!state.submitted && !test.items.some(answered)) state.current = 0;
  render();
  showView('quiz');
  history.pushState({ view: 'quiz' }, '', location.href);
}

function backToStart(event) {
  event.preventDefault();
  if (history.state && history.state.view === 'quiz') history.back();
  else showView('landing');
}

function totalMax() {
  return test.items.reduce((sum, item) => sum + item.maxScore, 0);
}

function render() {
  renderNav();
  renderResults();
  renderProblem();
  $('submit').hidden = state.submitted;
  $('restart').hidden = !state.submitted;
  $('test').classList.toggle('graded', state.submitted);
}

function renderNav() {
  const nav = $('nav');
  nav.replaceChildren();
  test.items.forEach((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = index + 1;
    button.className = 'nav-item';
    button.title = item.title;
    if (index === state.current) button.setAttribute('aria-current', 'step');
    if (state.submitted) {
      const score = QuizCore.scoreItem(item, checkedFor(item));
      button.classList.add(score >= item.maxScore ? 'full' : score > 0 ? 'partial' : 'zero');
    } else if (answered(item)) {
      button.classList.add('answered');
    }
    button.addEventListener('click', () => go(index));
    nav.append(button);
  });
}

function renderResults() {
  const results = $('results');
  results.hidden = !state.submitted;
  if (!state.submitted) return;
  const scores = test.items.map(item => QuizCore.scoreItem(item, checkedFor(item)));
  const total = scores.reduce((a, b) => a + b, 0);
  const max = totalMax();
  $('total').textContent = T.total(format(total), format(max), max ? Math.round(100 * total / max) : 0);
  const body = $('score-rows');
  body.replaceChildren();
  test.items.forEach((item, index) => {
    const row = document.createElement('tr');
    const link = document.createElement('a');
    link.href = '#';
    link.textContent = `${index + 1}. ${item.title}`;
    link.addEventListener('click', event => { event.preventDefault(); go(index); });
    const name = document.createElement('td');
    name.append(link);
    const score = document.createElement('td');
    score.className = 'num';
    score.textContent = `${format(scores[index])} / ${format(item.maxScore)}`;
    row.append(name, score);
    body.append(row);
  });
}

function renderProblem() {
  const item = test.items[state.current];
  const { yesNo, options } = QuizCore.itemOptions(item);
  const checked = checkedFor(item);
  const correct = QuizCore.correctOptions(item);
  $('position').textContent = T.position(state.current + 1, test.items.length);
  $('previous').disabled = state.current === 0;
  $('next').disabled = state.current === test.items.length - 1;

  const sheet = $('problem');
  sheet.replaceChildren();
  const { fragment, choiceSlot } = item.body();
  sheet.append(fragment);
  const list = document.createElement('ul');
  list.className = yesNo ? 'options numbered' : 'options';
  options.forEach((option, index) => {
    const row = document.createElement('li');
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = checked[index];
    box.disabled = state.submitted;
    box.addEventListener('change', () => {
      const current = checkedFor(item);
      current[index] = box.checked;
      state.answers[item.id] = current;
      saveState();
      renderNav();
    });
    label.append(box);
    if (yesNo) {
      const text = document.createElement('span');
      text.textContent = option.number;
      label.append(text);
      label.title = T.option(option.number);
    } else {
      const content = document.createElement('div');
      content.className = 'option-content';
      content.append(item.choiceContent(index));
      label.append(content);
    }
    if (state.submitted) {
      if (correct[index]) row.classList.add('correct');
      else if (checked[index]) row.classList.add('wrong');
      const mark = document.createElement('span');
      mark.className = 'mark';
      mark.textContent = correct[index] ? '✓' : '';
      mark.setAttribute('aria-label', correct[index] ? T.correctOption : '');
      label.append(mark);
    }
    row.append(label);
    list.append(row);
  });
  const container = document.createElement('div');
  container.append(list);
  const text = (yesNo ? T.helpYesNo : T.help) + ' ' + T.helpUnanswered;
  const help = document.createElement('span');
  help.className = 'help';
  help.textContent = '?';
  help.title = text;
  help.tabIndex = 0;
  help.setAttribute('role', 'img');
  help.setAttribute('aria-label', text);
  const helpRow = document.createElement('li');
  helpRow.className = 'help-row';
  helpRow.append(help);
  list.append(helpRow);
  (choiceSlot || sheet).append(container);

  if (state.submitted) {
    const result = document.createElement('div');
    result.className = 'item-result';
    const score = QuizCore.scoreItem(item, checked);
    result.textContent = T.score(format(score), format(item.maxScore)) +
      (answered(item) ? '' : T.notAnswered);
    sheet.append(result);
    const feedback = item.feedback();
    if (feedback.childNodes.length) {
      const box = document.createElement('div');
      box.className = 'feedback';
      box.append(feedback);
      sheet.append(box);
    }
  }
}

function go(index) {
  state.current = Math.max(0, Math.min(test.items.length - 1, index));
  saveState();
  render();
  $('position').scrollIntoView({ block: 'nearest' });
}

// ---------------------------------------------------------------- actions

async function openExample() {
  const path = $('example').value;
  setStatus('Loading…');
  $('start-example').disabled = true;
  try {
    const response = await fetch('../' + path);
    if (!response.ok) throw new Error(`Could not load ${path} (HTTP ${response.status}).`);
    start(loadPackage(await response.arrayBuffer(), path.split('/').pop()));
    setStatus('');
    history.replaceState(null, '', '#example=' + encodeURIComponent(path));
  } catch (error) {
    setStatus(error.message, 'error');
  } finally {
    $('start-example').disabled = false;
  }
}

async function openFile() {
  const file = $('upload').files[0];
  if (!file) return;
  setStatus('Loading…');
  try {
    start(loadPackage(await file.arrayBuffer(), file.name));
    setStatus('');
    history.replaceState(null, '', location.pathname);
  } catch (error) {
    setStatus(error.message, 'error');
  }
}

function submit() {
  const unanswered = test.items.filter(item => !answered(item)).length;
  const question = unanswered
    ? T.confirmUnanswered(unanswered, test.items.length)
    : T.confirmSubmit;
  if (!confirm(question)) return;
  state.submitted = true;
  state.current = 0;
  saveState();
  render();
  $('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function restart() {
  if (!confirm(T.confirmRestart)) return;
  state = freshState();
  saveState();
  render();
}

function init() {
  fillExamples();
  $('start-example').addEventListener('click', openExample);
  $('upload').addEventListener('change', openFile);
  $('previous').addEventListener('click', () => go(state.current - 1));
  $('next').addEventListener('click', () => go(state.current + 1));
  $('submit').addEventListener('click', submit);
  $('restart').addEventListener('click', restart);
  $('start-quiz').addEventListener('click', startQuiz);
  $('back').addEventListener('click', backToStart);
  window.addEventListener('popstate', event => {
    showView(test && event.state && event.state.view === 'quiz' ? 'quiz' : 'landing');
  });
  const match = /^#example=(.+)$/.exec(location.hash);
  if (match) {
    const path = decodeURIComponent(match[1]);
    if (EXAMPLES.includes(path)) {
      $('example').value = path;
      openExample();
    }
  }
}

init();
