document.body.classList.add('js');

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobileMenu');
const experience = document.querySelector('.experience');
const scrollVideo = document.querySelector('#scroll-video');
const filmProgress = document.querySelector('#filmProgress');
const pageProgress = document.querySelector('#pageProgress');
const videoCurrent = document.querySelector('#videoCurrent');
const videoDuration = document.querySelector('#videoDuration');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileQuery = window.matchMedia('(max-width: 640px)');
let mobilePlayback = mobileQuery.matches;
let framePending = false;
let desiredVideoTime = 0;
let heroProgress = 0;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smoothstep = (a, b, value) => {
  const t = clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const formatClock = (seconds) => {
  const total = Math.max(0, Math.floor(seconds || 0));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

function updateHeader() {
  header.classList.toggle('is-scrolled', window.scrollY > 28);
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  pageProgress.style.width = `${clamp(window.scrollY / maxScroll, 0, 1) * 100}%`;
}

function closeMenu() {
  header.classList.remove('menu-active');
  mobileMenu.classList.remove('is-open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', document.body.dataset.language === 'it' ? 'Apri menu' : 'Open menu');
  document.body.classList.remove('menu-open');
}

menuToggle.addEventListener('click', () => {
  const willOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
  if (willOpen) {
    header.classList.add('menu-active');
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', document.body.dataset.language === 'it' ? 'Chiudi menu' : 'Close menu');
    document.body.classList.add('menu-open');
  } else closeMenu();
});
mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
window.addEventListener('resize', () => { if (window.innerWidth > 960) closeMenu(); });

// Italian / English text switch, including form placeholders and select options.
function setLanguage(language) {
  document.body.dataset.language = language;
  document.documentElement.lang = language;
  document.querySelectorAll('[data-set-lang]').forEach((button) => {
    const active = button.dataset.setLang === language;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-placeholder-it]').forEach((field) => {
    const key = language === 'it' ? 'placeholderIt' : 'placeholderEn';
    field.placeholder = field.dataset[key] || '';
  });
  document.querySelectorAll('option[data-it][data-en]').forEach((option) => {
    option.textContent = option.dataset[language];
  });
  menuToggle.setAttribute('aria-label', document.body.classList.contains('menu-open')
    ? (language === 'it' ? 'Chiudi menu' : 'Close menu')
    : (language === 'it' ? 'Apri menu' : 'Open menu'));
  const whatsapp = document.querySelector('.whatsapp-fab');
  const opening = language === 'it' ? 'Buongiorno Amir, vorrei informazioni per un lavoro.' : 'Hello Amir, I’d like information about a renovation project.';
  whatsapp.href = `https://wa.me/393516419842?text=${encodeURIComponent(opening)}`;
}
document.querySelectorAll('[data-set-lang]').forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.setLang)));
setLanguage('it');

// Scroll position controls the clip timeline. Each seek advances only a small
// step; the browser finishes decoding nearby keyframes before receiving the next.
function nudgeVideoTowardScroll() {
  if (!scrollVideo || mobilePlayback || reduceMotion || scrollVideo.readyState < 1 || scrollVideo.seeking || !Number.isFinite(scrollVideo.duration)) return;
  const remaining = desiredVideoTime - scrollVideo.currentTime;
  if (Math.abs(remaining) < .025) return;
  const step = Math.abs(remaining) < .16 ? remaining : clamp(remaining * .34, -.46, .46);
  try {
    scrollVideo.currentTime = clamp(scrollVideo.currentTime + step, 0, Math.max(0, scrollVideo.duration - .04));
  } catch (_) { /* Keep the poster visible if the browser cannot seek. */ }
}

function playMobileFilm() {
  if (!scrollVideo || !mobilePlayback || reduceMotion) return;
  scrollVideo.muted = true;
  const playAttempt = scrollVideo.play();
  if (playAttempt && typeof playAttempt.catch === 'function') playAttempt.catch(() => {});
}

if (scrollVideo) {
  if (!mobilePlayback || reduceMotion) scrollVideo.pause();
  scrollVideo.addEventListener('loadeddata', () => scrollVideo.classList.add('is-ready'));
  scrollVideo.addEventListener('loadedmetadata', () => {
    videoDuration.textContent = formatClock(scrollVideo.duration);
    if (mobilePlayback) {
      playMobileFilm();
    } else {
      desiredVideoTime = heroProgress * scrollVideo.duration;
      nudgeVideoTowardScroll();
      requestMotionUpdate();
    }
  });
  scrollVideo.addEventListener('timeupdate', () => {
    if (mobilePlayback && Number.isFinite(scrollVideo.duration) && scrollVideo.duration > 0) {
      videoCurrent.textContent = formatClock(scrollVideo.currentTime);
      filmProgress.style.width = `${(scrollVideo.currentTime / scrollVideo.duration * 100).toFixed(2)}%`;
    }
  });
  scrollVideo.addEventListener('seeked', () => { if (!mobilePlayback) nudgeVideoTowardScroll(); });
  scrollVideo.addEventListener('error', () => document.querySelector('.experience-stage').classList.add('video-fallback'));
}

if ('IntersectionObserver' in window && scrollVideo) {
  const filmVisibilityObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!mobilePlayback || reduceMotion) return;
      if (entry.isIntersecting) playMobileFilm();
      else scrollVideo.pause();
    });
  }, { threshold: .12 });
  filmVisibilityObserver.observe(experience);
}

if (mobileQuery.addEventListener) {
  mobileQuery.addEventListener('change', (event) => {
    mobilePlayback = event.matches;
    if (mobilePlayback) {
      playMobileFilm();
    } else if (scrollVideo) {
      scrollVideo.pause();
      if (Number.isFinite(scrollVideo.duration) && scrollVideo.duration > 0) {
        desiredVideoTime = heroProgress * scrollVideo.duration;
        nudgeVideoTowardScroll();
      }
    }
    requestMotionUpdate();
  });
}

function updateMotion() {
  framePending = false;
  const rect = experience.getBoundingClientRect();
  const range = Math.max(1, experience.offsetHeight - window.innerHeight);
  heroProgress = clamp(-rect.top / range, 0, 1);

  if (mobilePlayback) {
    // Mobile uses a normal-flow hero with muted playback while visible, avoiding a sticky scroll trap.
    experience.style.setProperty('--video-scale', '1.025');
    experience.style.setProperty('--video-x', '0%');
    experience.style.setProperty('--video-y', '0%');
    experience.style.setProperty('--copy-opacity', '1');
    experience.style.setProperty('--copy-y', '0px');
    experience.style.setProperty('--footer-opacity', '1');
    experience.style.setProperty('--footer-y', '0px');
    experience.style.setProperty('--frame-rotate', '0deg');
    experience.style.setProperty('--frame-opacity', '.32');
  } else {
    filmProgress.style.width = `${(heroProgress * 100).toFixed(2)}%`;
    if (!reduceMotion) {
      if (scrollVideo && Number.isFinite(scrollVideo.duration) && scrollVideo.duration > 0) {
        desiredVideoTime = heroProgress * scrollVideo.duration;
        videoCurrent.textContent = formatClock(desiredVideoTime);
        nudgeVideoTowardScroll();
      }
      const slowDolly = 1.025 + heroProgress * .045;
      experience.style.setProperty('--video-scale', slowDolly.toFixed(3));
      experience.style.setProperty('--video-x', `${(-heroProgress * .5).toFixed(2)}%`);
      experience.style.setProperty('--video-y', `${(-heroProgress * .45).toFixed(2)}%`);
      const textFade = smoothstep(.2, .95, heroProgress);
      experience.style.setProperty('--copy-opacity', (1 - textFade * .82).toFixed(3));
      experience.style.setProperty('--copy-y', `${(-heroProgress * 32).toFixed(1)}px`);
      experience.style.setProperty('--footer-opacity', (1 - smoothstep(.03, .35, heroProgress)).toFixed(3));
      experience.style.setProperty('--footer-y', `${(heroProgress * 12).toFixed(1)}px`);
      experience.style.setProperty('--frame-rotate', `${((heroProgress - .5) * -.8).toFixed(2)}deg`);
      experience.style.setProperty('--frame-opacity', (.32 - heroProgress * .12).toFixed(3));
    }
  }
  updateHeader();
}

function requestMotionUpdate() {
  if (!framePending) {
    framePending = true;
    window.requestAnimationFrame(updateMotion);
  }
}
requestMotionUpdate();
window.addEventListener('scroll', requestMotionUpdate, { passive: true });
window.addEventListener('resize', requestMotionUpdate);

// Language-aware WhatsApp enquiry. The visitor reviews and sends the message in WhatsApp.
const quoteForm = document.querySelector('#quoteForm');
quoteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!quoteForm.reportValidity()) return;
  const fields = new FormData(quoteForm);
  const lang = document.body.dataset.language;
  const message = lang === 'it'
    ? `Buongiorno Amir, vorrei informazioni per un lavoro.\nNome: ${fields.get('name')}\nTelefono: ${fields.get('phone')}\nIntervento: ${fields.get('service')}\nProgetto: ${fields.get('message')}`
    : `Hello Amir, I’d like information about a renovation project.\nName: ${fields.get('name')}\nPhone: ${fields.get('phone')}\nWork: ${fields.get('service')}\nProject: ${fields.get('message')}`;
  const whatsappUrl = `https://wa.me/393516419842?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  const feedback = quoteForm.querySelector('.form-feedback');
  feedback.textContent = lang === 'it'
    ? 'WhatsApp si apre in una nuova scheda. Il messaggio verrà inviato solo dopo la tua conferma.'
    : 'WhatsApp is opening in a new tab. The message is sent only after you confirm it.';
});

document.querySelector('#year').textContent = new Date().getFullYear();

// Soft reveals for the service steps and about/contact content.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        instance.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
  revealItems.forEach((item) => observer.observe(item));
} else revealItems.forEach((item) => item.classList.add('is-visible'));
