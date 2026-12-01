// Click a screenshot to see it large. Left and right step through the
// screenshots on the page; the X, Escape, or a click outside the picture
// closes it. No dependencies; the page works without this file.
(function () {
  'use strict';

  var shots = Array.prototype.slice.call(document.querySelectorAll('figure.shot img'));
  if (!shots.length || typeof HTMLDialogElement === 'undefined') return;

  var dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Screenshot viewer');
  dialog.innerHTML =
    '<button type="button" class="lb-close" aria-label="Close">&times;</button>' +
    '<button type="button" class="lb-prev" aria-label="Previous screenshot">&#8249;</button>' +
    '<figure class="lb-figure"><img alt=""><figcaption></figcaption></figure>' +
    '<button type="button" class="lb-next" aria-label="Next screenshot">&#8250;</button>';
  document.body.appendChild(dialog);

  var big = dialog.querySelector('img');
  var caption = dialog.querySelector('figcaption');
  var prevBtn = dialog.querySelector('.lb-prev');
  var nextBtn = dialog.querySelector('.lb-next');
  var current = 0;
  var opener = null;

  function captionFor(img) {
    var fig = img.closest('figure');
    var cap = fig ? fig.querySelector('figcaption') : null;
    return (cap && cap.textContent.trim()) || img.alt || '';
  }

  function show(index) {
    current = (index + shots.length) % shots.length;
    var img = shots[current];
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    caption.textContent = captionFor(img) + '  (' + (current + 1) + ' of ' + shots.length + ')';
  }

  function open(index) {
    opener = shots[index];
    show(index);
    dialog.showModal();
  }

  var single = shots.length < 2;
  prevBtn.hidden = single;
  nextBtn.hidden = single;

  shots.forEach(function (img, i) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Enlarge: ' + (img.alt || 'screenshot'));
    img.classList.add('zoomable');
    img.addEventListener('click', function () { open(i); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  prevBtn.addEventListener('click', function () { show(current - 1); });
  nextBtn.addEventListener('click', function () { show(current + 1); });
  dialog.querySelector('.lb-close').addEventListener('click', function () { dialog.close(); });

  // A click on the dark area around the picture closes the viewer.
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', function (e) {
    if (single) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });

  dialog.addEventListener('close', function () {
    big.removeAttribute('src');
    if (opener) opener.focus();
  });
})();
