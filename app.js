(() => {
  'use strict';
  const c = window.BIRTHDAY;
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = value || ''; };
  const photo = (img, data) => {
    img.src = data.src; img.alt = data.alt || '';
    img.width = data.width || 900; img.height = data.height || 1125;
    img.decoding = 'async';
  };
  let opened = false;
  const openSite = () => {
    if (opened) return;
    opened = true;
    document.body.classList.add('site-unlocked');
    $('entry-quiz').hidden = true;
    $('site-content').hidden = false;
    $('page-background').hidden = false;
  // A real fixed image avoids negative stacking layers and CSS URL resolution.
  $('background-image').src = c.hero.src;
  photo($('hero-image'), c.hero); text('hero-caption', c.hero.caption);
  c.gallery.forEach(group => {
    // The removed huss section stays removed; keep its settings saved in content.js.
    if (group.layout === 'clip') return;
    const block = document.createElement('div');
    block.className = 'photo-group';
    if (group.note) {
      const note = document.createElement('p'); note.className = 'photo-note';
      note.textContent = group.note; block.append(note);
    }
    const images = document.createElement('div');
    images.className = group.photos.length > 1 ? 'photo-grid' : 'single-photo';
    group.photos.forEach(data => {
      const figure = document.createElement('figure');
      const img = document.createElement('img'); img.loading = 'lazy'; photo(img, data);
      const caption = document.createElement('figcaption'); caption.textContent = data.caption || '';
      figure.append(img, caption); images.append(figure);
    });
    block.append(images); $('gallery').append(block);
  });
  photo($('ending-image'), c.ending); text('ending-caption', c.ending.caption);
  let index = 0;
  const showMessage = (navigate = false) => {
    const message = c.messages[index];
    text('message-from', `From ${message.name}`);
    text('ending-title', message.title || c.endingTitle);
    text('signature', message.signature ?? message.name);
    $('personal-message').replaceChildren();
    message.body.split(/\n\s*\n/).forEach(value => {
      const p = document.createElement('p'); p.textContent = value; $('personal-message').append(p);
    });
    text('message-count', `${index + 1} / ${c.messages.length}`);
    $('previous-message').disabled = index === 0;
    $('next-message').disabled = index === c.messages.length - 1;
    if (navigate) $('ending-title').focus();
  };
  $('previous-message').addEventListener('click', () => { if (index > 0) { index--; showMessage(true); } });
  $('next-message').addEventListener('click', () => { if (index < c.messages.length - 1) { index++; showMessage(true); } });
  showMessage();
    $('birthday-title').setAttribute('tabindex', '-1');
    $('birthday-title').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  // Cosmetic entry puzzle for a static site, not authentication.
  const normalize = value => String(value).normalize('NFKD')
    .replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const quiz = c.entryQuiz;
  const questions = quiz?.questions || [];
  let questionIndex = 0;
  let mistakes = 0;
  let radarTimer;
  const rainbowLayer = document.createElement('div');
  rainbowLayer.className = 'rainbow-layer';
  rainbowLayer.setAttribute('aria-hidden', 'true');
  document.body.append(rainbowLayer);
  const rainbowFlood = document.createElement('div');
  rainbowFlood.className = 'rainbow-flood'; rainbowFlood.hidden = true;
  rainbowFlood.setAttribute('aria-hidden', 'true');
  document.body.append(rainbowFlood);
  const showRainbowFlood = () => {
    rainbowFlood.hidden = false;
    $('rainbow-alert').hidden = false;
    rainbowLayer.classList.add('rainbow-persistent');
  };
  let rainbowTimer;
  const showRainbows = () => {
    clearTimeout(rainbowTimer);
    rainbowLayer.replaceChildren();
    for (let index = 0; index < 7; index++) {
      const rainbow = document.createElement('span');
      rainbow.className = 'rainbow-emoji';
      rainbow.textContent = '🌈';
      rainbow.style.setProperty('--row', `${8 + index * 13}%`);
      rainbow.style.setProperty('--delay', `${index * 70}ms`);
      rainbow.style.setProperty('--tilt', `${index % 2 ? -18 : 18}deg`);
      rainbowLayer.append(rainbow);
    }
    if (mistakes < 2) rainbowTimer = setTimeout(() => rainbowLayer.replaceChildren(), 1800);
  };
  const bumpRadar = () => {
    mistakes++;
    showRainbows();
    if (mistakes >= 2) showRainbowFlood();
    text('radar-count', `${mistakes} wrong ${mistakes === 1 ? 'answer' : 'answers'}`);
    const messages = c.entryQuiz.radarMessages || [];
    text('radar-message', messages[Math.min(mistakes, messages.length) - 1] || '');
    Array.from($('radar-level').children).forEach((segment, index) => {
      segment.classList.toggle('lit', index < Math.min(mistakes, 6));
    });
    const screen = $('radar-screen');
    clearTimeout(radarTimer);
    screen.classList.remove('radar-hit');
    // Restart the short sweep on every incorrect submission.
    void screen.offsetWidth;
    screen.classList.add('radar-hit');
    radarTimer = setTimeout(() => screen.classList.remove('radar-hit'), 800);
  };
  const input = $('quiz-answer');
  const choices = $('quiz-choices');
  const submit = $('quiz-submit');
  const ready = questions.length > 0 && questions.every(question =>
    question.prompt && Array.isArray(question.answers) && question.answers.some(answer => normalize(answer)));
  text('quiz-title', quiz?.title || 'Before you get in.');
  if (!ready) {
    text('quiz-feedback', 'The entry quiz is being set up.');
    return;
  }
  const showQuestion = () => {
    text('quiz-progress', `${questionIndex + 1} / ${questions.length}`);
    text('quiz-question', questions[questionIndex].prompt);
    text('quiz-feedback', '');
    const question = questions[questionIndex];
    const hasChoices = Boolean(question.choices?.length);
    choices.replaceChildren();
    choices.hidden = !hasChoices;
    input.hidden = hasChoices; input.disabled = hasChoices;
    if (hasChoices) question.choices.forEach(choice => {
      const label = document.createElement('label');
      label.className = 'quiz-choice';
      const radio = document.createElement('input');
      radio.type = 'radio'; radio.name = 'quiz-choice';
      radio.value = choice.value; radio.required = true;
      const caption = document.createElement('span'); caption.textContent = choice.label;
      label.append(radio, caption); choices.append(label);
    });
    input.value = ''; submit.disabled = false;
    input.removeAttribute('aria-invalid');
    choices.removeAttribute('aria-invalid');
  };
  $('quiz-form').addEventListener('submit', event => {
    event.preventDefault();
    const answer = normalize(input.hidden ? choices.querySelector('input:checked')?.value || '' : input.value);
    if (!answer) return;
    if (!questions[questionIndex].answers.some(value => normalize(value) === answer)) {
      bumpRadar();
      text('quiz-feedback', `${quiz.wrongAnswer || 'Not quite. Try again.'} ${mistakes} wrong ${mistakes === 1 ? 'answer' : 'answers'}.`);
      if (input.hidden) {
        choices.setAttribute('aria-invalid', 'true');
        choices.querySelector('input:checked')?.focus();
      } else { input.setAttribute('aria-invalid', 'true'); input.select(); }
      return;
    }
    questionIndex++;
    if (questionIndex === questions.length) {
      clearTimeout(rainbowTimer); rainbowLayer.replaceChildren();
      rainbowFlood.hidden = true; $('rainbow-alert').hidden = true;
      rainbowLayer.classList.remove('rainbow-persistent');
      openSite(); return;
    }
    showQuestion();
    if (input.hidden) choices.querySelector('input')?.focus();
    else input.focus();
  });
  showQuestion();
})();
