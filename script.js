document.body.classList.add('js');

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobileMenu');
const experience = document.querySelector('#experience');
const experienceStage = document.querySelector('#experienceStage');
const scrollVideo = document.querySelector('#scrollVideo');
const videoSource = scrollVideo ? scrollVideo.querySelector('source') : null;
const filmProgress = document.querySelector('#filmProgress');
const pageProgress = document.querySelector('#pageProgress');
const videoCurrent = document.querySelector('#videoCurrent');
const videoDuration = document.querySelector('#videoDuration');
const mediaStatus = document.querySelector('#mediaStatus');
const heroCopy = document.querySelector('.hero-copy');
const heroBottom = document.querySelector('.hero-bottom');
const languageButtons = [...document.querySelectorAll('[data-set-lang]')];
const videoBreakpoint = window.matchMedia('(max-width: 759px), (max-width: 900px) and (max-height: 680px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let framePending = false;
let heroProgress = 0;
let desiredVideoTime = 0;
let pendingSeek = false;
let activeVideoPath = '';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const formatClock = (seconds) => {
  const total = Math.max(0, Math.floor(seconds || 0));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};
const smoothstep = (start, end, value) => {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
};

function setMenu(open) {
  header.classList.toggle('menu-active', open);
  mobileMenu.classList.toggle('is-open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  menuToggle.setAttribute('aria-expanded', String(open));
  const language = document.body.dataset.language;
  menuToggle.setAttribute('aria-label', open
    ? (language === 'it' ? 'Chiudi menu' : 'Close menu')
    : (language === 'it' ? 'Apri menu' : 'Open menu'));
}

menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});
mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') setMenu(false);
});

function setLanguage(language) {
  if (language !== 'it' && language !== 'en') return;
  document.body.dataset.language = language;
  document.documentElement.lang = language;
  languageButtons.forEach((button) => {
    const active = button.dataset.setLang === language;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-placeholder-it]').forEach((field) => {
    field.placeholder = language === 'it' ? field.dataset.placeholderIt : field.dataset.placeholderEn;
  });
  document.querySelectorAll('option[data-it][data-en]').forEach((option) => {
    option.textContent = option.dataset[language];
  });
  setMenu(menuToggle.getAttribute('aria-expanded') === 'true');
  updateMediaError();
}

languageButtons.forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.setLang)));
setLanguage('it');

function updateMediaError() {
  if (!mediaStatus || !scrollVideo || !scrollVideo.error) return;
  mediaStatus.textContent = document.body.dataset.language === 'it'
    ? 'Il video non è disponibile in questo momento.'
    : 'The film is unavailable right now.';
}

// There is intentionally no play() call and no autoplay attribute. A scroll
// position seeks directly to its matching frame; quick scrolls never fast-play.
function seekVideoToScroll() {
  if (!scrollVideo || !Number.isFinite(scrollVideo.duration) || scrollVideo.duration <= 0 || scrollVideo.readyState < 1) return;
  if (scrollVideo.seeking) {
    pendingSeek = true;
    return;
  }
  const target = clamp(desiredVideoTime, 0, Math.max(0, scrollVideo.duration - 0.04));
  pendingSeek = false;
  if (Math.abs(scrollVideo.currentTime - target) < 0.035) return;
  try {
    scrollVideo.currentTime = target;
  } catch (_) {
    // The visible poster remains as a safe fallback if the browser delays seeking.
  }
}

function selectVideoSource() {
  if (!scrollVideo || !videoSource) return;
  const nextPath = videoBreakpoint.matches
    ? videoSource.dataset.mobileSrc
    : videoSource.dataset.desktopSrc;
  if (!nextPath || nextPath === activeVideoPath) return;
  activeVideoPath = nextPath;
  scrollVideo.classList.remove('is-ready');
  videoSource.src = nextPath;
  scrollVideo.load();
}

if (scrollVideo) {
  scrollVideo.autoplay = false;
  scrollVideo.loop = false;
  scrollVideo.muted = true;
  scrollVideo.pause();
  scrollVideo.addEventListener('loadedmetadata', () => {
    videoDuration.textContent = formatClock(scrollVideo.duration);
    requestMotionUpdate();
    seekVideoToScroll();
  });
  scrollVideo.addEventListener('loadeddata', () => {
    scrollVideo.classList.add('is-ready');
    mediaStatus.textContent = '';
  });
  scrollVideo.addEventListener('seeked', () => {
    if (pendingSeek || Math.abs(scrollVideo.currentTime - desiredVideoTime) > 0.08) seekVideoToScroll();
  });
  scrollVideo.addEventListener('error', updateMediaError);
  // Defensive guard: if a browser tries to start playback, pause it immediately.
  scrollVideo.addEventListener('play', () => scrollVideo.pause());
  selectVideoSource();
}

if (videoBreakpoint.addEventListener) videoBreakpoint.addEventListener('change', selectVideoSource);
else if (videoBreakpoint.addListener) videoBreakpoint.addListener(selectVideoSource);

function updateHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 24);
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  pageProgress.style.width = `${(clamp(window.scrollY / maxScroll, 0, 1) * 100).toFixed(3)}%`;
}

function updateScrollState() {
  framePending = false;
  const travel = Math.max(1, experience.offsetHeight - experienceStage.offsetHeight);
  const sectionTop = experience.getBoundingClientRect().top;
  heroProgress = clamp(-sectionTop / travel, 0, 1);
  filmProgress.style.transform = `scaleX(${heroProgress.toFixed(4)})`;

  if (scrollVideo && Number.isFinite(scrollVideo.duration) && scrollVideo.duration > 0) {
    desiredVideoTime = heroProgress * scrollVideo.duration;
    videoCurrent.textContent = formatClock(desiredVideoTime);
    seekVideoToScroll();
  }

  if (!reduceMotion) {
    const fade = smoothstep(0.22, 0.92, heroProgress);
    heroCopy.style.opacity = String(1 - fade * 0.78);
    heroCopy.style.transform = `translate3d(0,${(-heroProgress * 24).toFixed(1)}px,0)`;
    heroBottom.style.opacity = String(1 - smoothstep(0.03, 0.3, heroProgress));
  }
  updateHeader();
}

function requestMotionUpdate() {
  if (framePending) return;
  framePending = true;
  window.requestAnimationFrame(updateScrollState);
}

window.addEventListener('scroll', requestMotionUpdate, { passive: true });
window.addEventListener('resize', requestMotionUpdate, { passive: true });
requestMotionUpdate();

function updateWhatsAppLink() {
  const language = document.body.dataset.language;
  const text = language === 'it'
    ? 'Buongiorno Amir, vorrei informazioni per un lavoro.'
    : 'Hello Amir, I would like information about a renovation project.';
  document.querySelector('.whatsapp-fab').href = `https://wa.me/393516419842?text=${encodeURIComponent(text)}`;
}
languageButtons.forEach((button) => button.addEventListener('click', updateWhatsAppLink));
updateWhatsAppLink();

const quoteForm = document.querySelector('#quoteForm');
quoteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!quoteForm.reportValidity()) return;
  const fields = new FormData(quoteForm);
  const language = document.body.dataset.language;
  const message = language === 'it'
    ? `Buongiorno Amir, vorrei informazioni per un lavoro.\nNome: ${fields.get('name')}\nTelefono: ${fields.get('phone')}\nIntervento: ${fields.get('service')}\nProgetto: ${fields.get('message')}`
    : `Hello Amir, I would like information about a renovation project.\nName: ${fields.get('name')}\nPhone: ${fields.get('phone')}\nWork: ${fields.get('service')}\nProject: ${fields.get('message')}`;
  const url = `https://wa.me/393516419842?text=${encodeURIComponent(message)}`;
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  if (!opened) window.location.href = url;
  document.querySelector('#formFeedback').textContent = language === 'it'
    ? 'WhatsApp si apre con il messaggio pronto. Lo invierai solo dopo la tua conferma.'
    : 'WhatsApp is opening with your message ready. It will be sent only after you confirm.';
});

document.querySelector('#year').textContent = new Date().getFullYear();
