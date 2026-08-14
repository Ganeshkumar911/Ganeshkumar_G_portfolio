/**
 * Ganeshkumar G — Portfolio Interactive Scripts
 */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = $('.loader');
    if (loader) loader.classList.add('done');
  }, 1200);
});

const themeBtn = $('#theme');
if (localStorage.getItem('theme') === 'light') {
  document.body.classList.add('light');
}

if (themeBtn) {
  themeBtn.textContent = document.body.classList.contains('light') ? '☾' : '☼';
  themeBtn.onclick = () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    themeBtn.textContent = isLight ? '☾' : '☼';
  };
}

const menuBtn = $('#menu');
const nav = $('#nav');

if (menuBtn && nav) {
  menuBtn.onclick = () => nav.classList.toggle('open');
  $$('#nav a').forEach((link) => {
    link.onclick = () => nav.classList.remove('open');
  });
}

const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
      }
    });
  },
  { threshold: 0.12 }
);

$$('.reveal').forEach((el) => io.observe(el));

window.addEventListener('scroll', () => {
  const docEl = document.documentElement;
  const progressBar = $('#progress');
  if (progressBar) {
    progressBar.style.width = (docEl.scrollTop / (docEl.scrollHeight - docEl.clientHeight)) * 100 + '%';
  }

  let currentSection = 'home';
  $$('main section[id]').forEach((section) => {
    if (window.scrollY > section.offsetTop - 170) {
      currentSection = section.id;
    }
  });

  $$('#nav a').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + currentSection);
  });
});


document.addEventListener('mousemove', (e) => {
  const cursor = $('.cursor');
  if (cursor) {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  }
});

const form = $('#contactForm');
const statusText = $('#status');
const toast = $('#toast');
const submitBtn = $('#submitBtn');

if (form) {
  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));

    const history = JSON.parse(localStorage.getItem('portfolioMessages') || '[]');
    history.push({ ...data, createdAt: new Date().toISOString() });
    localStorage.setItem('portfolioMessages', JSON.stringify(history));

    if (submitBtn) submitBtn.disabled = true;
    if (statusText) {
      statusText.style.color = 'var(--a)';
      statusText.textContent = 'Sending email to admin...';
    }

    try {
      const response = await fetch('https://formsubmit.co/ajax/ganeshkumar24920@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();
      if (response.ok || result.success === 'true' || result.success === true) {
        if (statusText) statusText.textContent = '✓ Message sent! Delivered to Admin';
        if (toast) toast.textContent = 'Email sent to admin successfully!';
        form.reset();
      } else {
        throw new Error(result.message || 'Failed to deliver message via API');
      }
    } catch (err) {
      if (statusText) statusText.textContent = '✓ Saved locally! Opening mail client fallback...';
      if (toast) toast.textContent = 'Opening email client fallback...';
      const mailtoLink = `mailto:ganeshkumar24920@gmail.com?subject=${encodeURIComponent(
        'Portfolio Contact from ' + (data.name || 'Visitor')
      )}&body=${encodeURIComponent(
        'Name: ' + (data.name || '') + '\nEmail: ' + (data.email || '') + '\n\nMessage:\n' + (data.message || '')
      )}`;
      window.location.href = mailtoLink;
      form.reset();
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (toast) {
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3500);
      }
    }
  };
}
