// Small interactive enhancements; no dependencies needed.
const doc = document.documentElement;
const themeButton = document.querySelector('#theme-toggle');
const header = document.querySelector('#site-header');
const menuButton = document.querySelector('#menu-button');
const navLinks = document.querySelector('#nav-links');

function setTheme(theme) {
  doc.dataset.theme = theme;
  themeButton.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  themeButton.innerHTML = theme === 'dark'
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z"/></svg>';
}
let savedTheme;
try { savedTheme = localStorage.getItem('portfolio-theme'); } catch (_) {}
setTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'light');
themeButton.addEventListener('click', () => {
  const next = doc.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(next);
  try { localStorage.setItem('portfolio-theme', next); } catch (_) {}
});

menuButton.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
});

const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 20);
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.09 });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('in'));
}

const sections = document.querySelectorAll('main section[id]');
const mainNavLinks = document.querySelectorAll('.nav-links a[href^="#"]');
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    mainNavLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  }), { rootMargin: '-28% 0px -65% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}

document.querySelector('#year').textContent = new Date().getFullYear();

// Contact: compose in Gmail or copy the message, without a backend.
const emailAddress = 'ishta.p.jain006@gmail.com';
const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
function getMessage() {
  const data = new FormData(form);
  return `${data.get('message')}\n\nFrom: ${data.get('name')} (${data.get('email')})`;
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const url = new URL('https://mail.google.com/mail/');
  url.search = new URLSearchParams({view:'cm', fs:'1', to:emailAddress,
    su:`Portfolio enquiry from ${data.get('name')}`, body:getMessage()});
  window.open(url.href, '_blank', 'noopener,noreferrer');
  status.textContent = 'Send the draft in Gmail to complete your message.';
});
async function copyText(value, output) {
  try {
    await navigator.clipboard.writeText(value);
    output.textContent = 'Copied to clipboard.';
  } catch {
    output.textContent = 'Copy manually: ' + value;
  }
}
document.querySelector('#copy-email').addEventListener('click', () => copyText(emailAddress, document.querySelector('#copy-status')));
document.querySelector('#copy-message').addEventListener('click', () => {
  if (form.reportValidity()) copyText(getMessage(), status);
});
