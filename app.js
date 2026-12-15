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
  const video = $('message-video');
  const fail = () => {
    text('video-status', 'The message couldn’t load. Check your connection and try again.');
    $('retry-video').hidden = false;
  };
  const play = () => {
    text('video-status', ''); $('retry-video').hidden = true;
    const request = video.play();
    if (request) request.catch(() => {
      if (video.error) fail();
      else text('video-status', 'Tap play on the video to start the message.');
    });
  };
  $('play-message').addEventListener('click', () => {
    $('video-stage').hidden = false;
    $('play-message').hidden = true;
    const source = document.createElement('source'); source.src = c.video.src; source.type = c.video.type;
    video.append(source); video.load(); video.muted = false;
    play();
  }, { once: true });
  video.addEventListener('error', fail, true);
  $('retry-video').addEventListener('click', () => { video.load(); play(); });
})();
