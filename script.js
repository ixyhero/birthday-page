// ===== Aasta footer'is =====
const yearElement = document.getElementById('year');
if (yearElement) {
  yearElement.textContent = `© ${new Date().getFullYear()}`;
}

// ===== Reveal animatsioonid =====
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    },
    { threshold: 0.15 }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}

// ==========================================================
// ===== PLAYLIST (10 LUGU) ================================
// ==========================================================
const playlist = [
  { title: 'Lugu 01', artist: 'Artist 1', src: 'assets/audio/cancion-01.mp3' },
  { title: 'Lugu 02', artist: 'Artist 2', src: 'assets/audio/cancion-02.mp3' },
  { title: 'Lugu 03', artist: 'Artist 3', src: 'assets/audio/cancion-03.mp3' },
  { title: 'Lugu 04', artist: 'Artist 4', src: 'assets/audio/cancion-04.mp3' },
  { title: 'Lugu 05', artist: 'Artist 5', src: 'assets/audio/cancion-05.mp3' },
  { title: 'Lugu 06', artist: 'Artist 6', src: 'assets/audio/cancion-06.mp3' },
  { title: 'Lugu 07', artist: 'Artist 7', src: 'assets/audio/cancion-07.mp3' },
  { title: 'Lugu 08', artist: 'Artist 8', src: 'assets/audio/cancion-08.mp3' },
  { title: 'Lugu 09', artist: 'Artist 9', src: 'assets/audio/cancion-09.mp3' },
  { title: 'Lugu 10', artist: 'Artist 10', src: 'assets/audio/cancion-010.mp3' }
];

const audio = new Audio();
audio.preload = 'metadata';
let currentIndex = 0;

const nowPlayingTitle = document.getElementById('nowPlayingTitle');
const nowPlayingArtist = document.getElementById('nowPlayingArtist');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progressFill = document.getElementById('progressFill');
const progressBar = document.getElementById('progressBar');
const playlistEl = document.getElementById('playlist');
const musicToggle = document.getElementById('musicToggle');

function renderPlaylist() {
  if (!playlistEl) return;
  playlistEl.innerHTML = playlist
    .map(
      (song, i) => `
      <li class="playlist-item ${i === currentIndex ? 'active' : ''}" data-index="${i}">
        <span class="playlist-item-number">${String(i + 1).padStart(2, '0')}</span>
        <div class="playlist-item-info">
          <span class="playlist-item-title">${song.title}</span>
          <span class="playlist-item-artist">${song.artist}</span>
        </div>
      </li>
    `
    )
    .join('');

  document.querySelectorAll('.playlist-item').forEach((item) => {
    item.addEventListener('click', () => {
      const idx = parseInt(item.dataset.index);
      loadSong(idx, true);
    });
  });
}

function updateNowPlaying() {
  const song = playlist[currentIndex];
  if (nowPlayingTitle) nowPlayingTitle.textContent = song.title;
  if (nowPlayingArtist) nowPlayingArtist.textContent = song.artist;

  document.querySelectorAll('.playlist-item').forEach((item, i) => {
    item.classList.toggle('active', i === currentIndex);
  });
}

function loadSong(index, autoplay = false) {
  currentIndex = (index + playlist.length) % playlist.length;
  audio.src = playlist[currentIndex].src;
  updateNowPlaying();

  if (autoplay) {
    audio.play()
      .then(() => { if (playPauseBtn) playPauseBtn.textContent = '❚❚'; })
      .catch((err) => console.warn('Ei saanud esitada:', err));
  }
}

function togglePlay() {
  if (!audio.src) loadSong(currentIndex);

  if (audio.paused) {
    audio.play()
      .then(() => { if (playPauseBtn) playPauseBtn.textContent = '❚❚'; })
      .catch((err) => console.warn(err));
  } else {
    audio.pause();
    if (playPauseBtn) playPauseBtn.textContent = '▶';
  }
}

function nextSong() { loadSong(currentIndex + 1, true); }
function prevSong() { loadSong(currentIndex - 1, true); }

if (playPauseBtn) playPauseBtn.addEventListener('click', togglePlay);
if (prevBtn) prevBtn.addEventListener('click', prevSong);
if (nextBtn) nextBtn.addEventListener('click', nextSong);

if (progressBar) {
  progressBar.addEventListener('click', (e) => {
    if (!audio.duration) return;
    const rect = progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audio.currentTime = percent * audio.duration;
  });
}

audio.addEventListener('timeupdate', () => {
  if (audio.duration && progressFill) {
    progressFill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
  }
});

audio.addEventListener('ended', nextSong);

renderPlaylist();
loadSong(0, false);

// ==========================================================
// ===== ERILINE LUGU (cancion-011.mp3) ====================
// ==========================================================
const specialAudio = new Audio('assets/audio/cancion-011.mp3');
specialAudio.preload = 'metadata';

const specialPlayBtn = document.getElementById('specialPlayBtn');
const specialProgressBar = document.getElementById('specialProgressBar');
const specialProgressFill = document.getElementById('specialProgressFill');

function syncMusicToggle() {
  if (!musicToggle) return;
  const playing = !audio.paused;
  musicToggle.textContent = playing ? '❚❚ Muusika' : '♫ Muusika';
  musicToggle.setAttribute('aria-pressed', String(playing));
}

// Kunagi ei mängi kaks asja korraga:
audio.addEventListener('play', () => {
  if (!specialAudio.paused) {
    specialAudio.pause();
    if (specialPlayBtn) specialPlayBtn.textContent = '▶';
  }
});

specialAudio.addEventListener('play', () => {
  if (!audio.paused) {
    audio.pause();
    if (playPauseBtn) playPauseBtn.textContent = '▶';
    syncMusicToggle();
  }
});

if (specialPlayBtn) {
  specialPlayBtn.addEventListener('click', () => {
    if (specialAudio.paused) {
      specialAudio.play()
        .then(() => { specialPlayBtn.textContent = '❚❚'; })
        .catch((err) => console.warn('Erilist lugu ei saanud esitada:', err));
    } else {
      specialAudio.pause();
      specialPlayBtn.textContent = '▶';
    }
  });
}

if (specialProgressBar) {
  specialProgressBar.addEventListener('click', (e) => {
    if (!specialAudio.duration) return;
    const rect = specialProgressBar.getBoundingClientRect();
    specialAudio.currentTime = ((e.clientX - rect.left) / rect.width) * specialAudio.duration;
  });
}

specialAudio.addEventListener('timeupdate', () => {
  if (specialAudio.duration && specialProgressFill) {
    specialProgressFill.style.width = `${(specialAudio.currentTime / specialAudio.duration) * 100}%`;
  }
});

specialAudio.addEventListener('ended', () => {
  if (specialPlayBtn) specialPlayBtn.textContent = '▶';
});

// ==========================================================
// ===== TERE TULEMAST + AUTOPLAY ==========================
// ==========================================================
const welcomeOverlay = document.getElementById('welcomeOverlay');
const welcomeBtn = document.getElementById('welcomeBtn');

function enterExperience() {
  if (welcomeOverlay) welcomeOverlay.classList.add('is-hidden');
  loadSong(0, true); // cancion-01 arranca sola
  syncMusicToggle();
}

if (welcomeBtn) welcomeBtn.addEventListener('click', enterExperience);

if (musicToggle) {
  musicToggle.addEventListener('click', () => {
    togglePlay();
    syncMusicToggle();
  });
}

// ==========================================================
// ===== COUNTDOWN (14. detsember) =========================
// ==========================================================
const BIRTHDAY_MONTH = 12;
const BIRTHDAY_DAY = 14;

const countdown = document.getElementById('countdown');
const countdownMessage = document.getElementById('countdown-message');
const countdownItems = document.querySelectorAll('.countdown-item');

function isBirthdayToday(date = new Date()) {
  return (
    date.getDate() === BIRTHDAY_DAY &&
    date.getMonth() + 1 === BIRTHDAY_MONTH
  );
}

function getNextBirthday() {
  const now = new Date();
  const currentYear = now.getFullYear();

  let target = new Date(currentYear, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY, 0, 0, 0);
  const today = new Date(currentYear, now.getMonth(), now.getDate());

  if (target < today) {
    target = new Date(currentYear + 1, BIRTHDAY_MONTH - 1, BIRTHDAY_DAY, 0, 0, 0);
  }

  return target;
}

function setCountdownValue(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = String(value).padStart(2, '0');
}

function updateCountdown() {
  if (!countdown) return;

  if (isBirthdayToday()) {
    countdownItems.forEach((item) => { item.hidden = true; });
    if (countdownMessage) {
      countdownMessage.hidden = false;
      countdownMessage.textContent = '🎉 Palju õnne sünnipäevaks!';
    }
    return;
  }

  const target = getNextBirthday();
  const now = new Date();

  let diff = Math.max(0, target.getTime() - now.getTime());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  diff -= days * (1000 * 60 * 60 * 24);

  const hours = Math.floor(diff / (1000 * 60 * 60));
  diff -= hours * (1000 * 60 * 60);

  const minutes = Math.floor(diff / (1000 * 60));
  diff -= minutes * (1000 * 60);

  const seconds = Math.floor(diff / 1000);

  setCountdownValue('days', days);
  setCountdownValue('hours', hours);
  setCountdownValue('minutes', minutes);
  setCountdownValue('seconds', seconds);
}

updateCountdown();
setInterval(updateCountdown, 1000);

// ==========================================================
// ===== KONFETI ===========================================
// ==========================================================
const celebrateButton = document.getElementById('celebrate');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (celebrateButton) {
  celebrateButton.addEventListener('click', () => {
    if (prefersReducedMotion) return;

    if (typeof confetti === 'function') {
      const colors = ['#00f5ff', '#ff3cac', '#7c4dff', '#ffd166', '#ffffff'];

      confetti({ particleCount: 90, spread: 75, origin: { y: 0.7 }, colors });

      setTimeout(() => {
        confetti({ particleCount: 70, angle: 60, spread: 65, origin: { x: 0 }, colors });
      }, 180);

      setTimeout(() => {
        confetti({ particleCount: 70, angle: 120, spread: 65, origin: { x: 1 }, colors });
      }, 300);
    }
  });
}

// ==========================================================
// ===== LIGHTBOX ==========================================
// ==========================================================
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');

if (lightbox && lightboxImg && lightboxClose) {
  document.querySelectorAll('.gallery-item img').forEach((img) => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lightboxClose.focus();
    });
  });

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
  };

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });
}

// ==========================================================
// ===== YOUTUBE FACAADID ==================================
// ==========================================================
document.querySelectorAll('.yt-facade').forEach((facade) => {
  const thumb = facade.dataset.thumb;
  if (thumb) facade.style.backgroundImage = `url('${thumb}')`;

  facade.addEventListener('click', () => {
    const id = facade.dataset.yt;

    if (!id || id.startsWith('ID_VIDEO')) {
      console.warn('Puudub YouTube ID data-yt atribuudis');
      return;
    }

    const start = facade.dataset.start ? `&start=${facade.dataset.start}` : '';

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${start}`;
    iframe.title = 'Sünnipäevavideo';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.allowFullscreen = true;

    facade.replaceWith(iframe);
  });
});