(function () {
  'use strict';

  var BOARD_URL = 'https://in.pinterest.com/itsvasuu/motivational-wallpapers/';

  var WALLS = [
    { title: 'Trust the Process', file: 'w01-trust-the-process.jpg' },
    { title: 'Stay Focused', file: 'w02-stay-focused.jpg' },
    { title: 'Work Hard', file: 'w03-work-hard.jpg' },
    { title: 'Level Up', file: 'w04-level-up.jpg' },
    { title: 'Chase Your Dreams', file: 'w05-chase-your-dreams.jpg' },
    { title: 'No Limits', file: 'w06-no-limits.jpg' },
    { title: 'Why Not Me?', file: 'w07-why-not-me.jpg' },
    { title: 'No Excuses', file: 'w08-no-excuses.jpg' },
    { title: 'Make It Happen', file: 'w09-make-it-happen.jpg' },
    { title: 'Never Give Up', file: 'w10-never-give-up.jpg' },
    { title: 'Work Hard Stay Humble', file: 'w11-work-hard-stay-humble.jpg' },
    { title: 'Discipline Is Freedom', file: 'w12-discipline-is-freedom.jpg' },
    { title: 'Not Everyone Deserves to Know the Real You', file: 'w13-not-everyone-deserves.jpg' },
    { title: 'Be the Hero of Your Story', file: 'w14-be-the-hero.jpg' },
    { title: 'Sweat Is Your Superpower', file: 'w15-sweat-is-your-superpower.jpg' },
    { title: 'Your Only Limit Is You', file: 'w16-your-only-limit-is-you.jpg' },
    { title: 'A Warrior Never Quits', file: 'w17-a-warrior-never-quits.jpg' },
    { title: 'Dream Big, Work Hard', file: 'w18-dream-big-work-hard.jpg' },
    { title: 'Do It Scared', file: 'w19-do-it-scared.jpg' },
    { title: 'Shut Your Phone and Go Study', file: 'w20-shut-your-phone.jpg' }
  ];

  var grid = document.getElementById('grid');
  var searchInput = document.getElementById('search');
  var sortSelect = document.getElementById('sort');
  var resultCount = document.getElementById('result-count');
  var emptyState = document.getElementById('empty-state');
  var clearSearchBtn = document.getElementById('clear-search');

  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbTitle = document.getElementById('lb-title');
  var lbDownload = document.getElementById('lb-download');
  var lbPin = document.getElementById('lb-pin');
  var lbCount = document.getElementById('lb-count');
  var lbClose = document.getElementById('lb-close');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');

  var currentList = WALLS.slice();
  var currentIndex = 0;

  function downloadName(file) {
    return file.replace(/^w\d+-/, '');
  }

  function tileHTML(wall, index) {
    return '' +
      '<article class="tile">' +
        '<button type="button" class="tile-open" data-index="' + index + '" aria-label="Preview ' + wall.title + '">' +
          '<img src="assets/img/' + wall.file + '" alt="' + wall.title + ' motivational wallpaper" width="736" height="1308" loading="lazy">' +
        '</button>' +
        '<div class="tile-meta">' +
          '<div>' +
            '<h3 class="tile-title">' + wall.title + '</h3>' +
            '<p class="tile-res">736 &times; 1308 &middot; Mobile</p>' +
          '</div>' +
          '<a class="tile-dl" href="assets/img/' + wall.file + '" download="' + downloadName(wall.file) + '" aria-label="Download ' + wall.title + '">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>' +
          '</a>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var query = searchInput.value.trim().toLowerCase();
    var list = WALLS.filter(function (w) {
      return !query || w.title.toLowerCase().indexOf(query) !== -1;
    });
    if (sortSelect.value === 'az') {
      list = list.slice().sort(function (a, b) {
        return a.title.localeCompare(b.title);
      });
    }
    currentList = list;
    grid.innerHTML = list.map(function (w, i) {
      return tileHTML(w, i);
    }).join('');
    resultCount.textContent = 'Showing ' + list.length + ' of 20 walls';
    emptyState.hidden = list.length !== 0;
    grid.hidden = list.length === 0;
  }

  function openLightbox(index) {
    currentIndex = index;
    var wall = currentList[index];
    lbImg.src = 'assets/img/' + wall.file;
    lbImg.alt = wall.title + ' motivational wallpaper';
    lbTitle.textContent = wall.title;
    lbDownload.href = 'assets/img/' + wall.file;
    lbDownload.setAttribute('download', downloadName(wall.file));
    lbPin.href = BOARD_URL;
    lbCount.textContent = (index + 1) + ' of ' + currentList.length;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  function step(delta) {
    var next = (currentIndex + delta + currentList.length) % currentList.length;
    openLightbox(next);
  }

  grid.addEventListener('click', function (e) {
    var btn = e.target.closest('.tile-open');
    if (btn) {
      openLightbox(Number(btn.getAttribute('data-index')));
    }
  });

  document.querySelector('.hero-feature-link').addEventListener('click', function (e) {
    e.preventDefault();
    currentList = WALLS.slice();
    openLightbox(0);
  });

  searchInput.addEventListener('input', render);
  sortSelect.addEventListener('change', render);
  clearSearchBtn.addEventListener('click', function () {
    searchInput.value = '';
    render();
    searchInput.focus();
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () { step(-1); });
  lbNext.addEventListener('click', function () { step(1); });
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  render();
})();
