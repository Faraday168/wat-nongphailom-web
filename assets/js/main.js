const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const navToggle = $('.nav-toggle');
const mainNav = $('.main-nav');
if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
}

async function getJSON(path, fallback = []) {
  try {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Cannot load ${path}`);
    const data = await response.json();
    return Array.isArray(data) ? data : data.items || data;
  } catch (error) {
    console.warn(error);
    return fallback;
  }
}

function formatBaht(value) {
  return Number(value || 0).toLocaleString('th-TH');
}

function safeText(value, fallback = '') {
  return value === undefined || value === null || value === '' ? fallback : String(value);
}

function pageKey() {
  const file = location.pathname.split('/').pop().replace('.html', '') || 'index';
  return file === 'index' ? 'home' : file;
}

function imageOrIcon(item, fallbackIcon = '🛕') {
  if (item.image) {
    return `<div class="thumb image-thumb"><img src="${item.image}" alt="${item.title || ''}"></div>`;
  }
  return `<div class="thumb">${item.icon || fallbackIcon}</div>`;
}

function card(item) {
  const href = item.link ? ` href="${item.link}"` : '';
  const tag = item.category || item.type || 'ข่าววัด';
  return `<article class="content-card">
    ${imageOrIcon(item)}
    <div class="content-body">
      <span class="tag">${tag}</span>
      <h3>${safeText(item.title, 'ไม่มีหัวข้อ')}</h3>
      <p>${safeText(item.excerpt, `${item.date || ''} ${item.time || ''} ${item.location || ''}`)}</p>
      ${item.link ? `<a class="text-link"${href}>อ่านต่อ →</a>` : ''}
    </div>
  </article>`;
}

function eventCard(item) {
  const calendarText = `${item.title} ${item.location || ''}`;
  const calendarLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(calendarText)}&details=${encodeURIComponent(item.excerpt || 'กิจกรรมวัด')}&location=${encodeURIComponent(item.location || '')}`;
  return `<article class="content-card">
    ${imageOrIcon(item, '📅')}
    <div class="content-body">
      <span class="tag">${item.type || 'กิจกรรม'}</span>
      <h3>${safeText(item.title, 'กิจกรรมวัด')}</h3>
      <p><strong>วันที่:</strong> ${safeText(item.date)}</p>
      <p><strong>เวลา:</strong> ${safeText(item.time)}</p>
      <p><strong>สถานที่:</strong> ${safeText(item.location)}</p>
      ${item.excerpt ? `<p>${item.excerpt}</p>` : ''}
      <a class="text-link" href="${calendarLink}" target="_blank" rel="noopener">เพิ่มลง Google Calendar →</a>
    </div>
  </article>`;
}

function donationCard(item) {
  const percent = Math.min(100, Math.round((Number(item.current || 0) / Number(item.goal || 1)) * 100));
  return `<article class="content-card donation-card">
    <div class="content-body">
      <span class="tag">${item.status || 'โครงการบอกบุญ'}</span>
      <h3>${safeText(item.title, 'โครงการบอกบุญ')}</h3>
      <p>${safeText(item.excerpt)}</p>
      <div class="progress"><span style="width:${percent}%"></span></div>
      <p><strong>${formatBaht(item.current)}</strong> / ${formatBaht(item.goal)} บาท</p>
      ${item.qr ? `<div class="qr"><img src="${item.qr}" alt="QR Code ${item.title}"></div>` : ''}
      <p><strong>${safeText(item.bank)}</strong><br>เลขบัญชี ${safeText(item.account)}</p>
    </div>
  </article>`;
}

async function applySiteSettings() {
  const site = await getJSON('data/site.json', {});
  const settings = site.settings || {};
  const home = site.homepage || {};

  document.documentElement.style.setProperty('--wood', settings.primaryColor || '#7A5636');
  document.documentElement.style.setProperty('--gold', settings.goldColor || '#C9A227');
  document.documentElement.style.setProperty('--sage', settings.greenColor || '#5F7A61');
  document.documentElement.style.setProperty('--cream', settings.creamColor || '#F3E8D2');
  document.documentElement.style.setProperty('--ivory', settings.backgroundColor || '#FAF7EF');
  if (settings.heroImage) document.documentElement.style.setProperty('--hero-image', `url('${settings.heroImage}')`);

  $$('.brand-mark').forEach((el) => el.textContent = settings.logoText || 'นผล.');
  $$('.brand strong').forEach((el) => el.textContent = settings.siteName || 'วัดหนองไผ่ล้อม');
  $$('.brand small').forEach((el) => el.textContent = settings.siteSubtitle || 'ปากช่อง นครราชสีมา');
  $$('.admin-link').forEach((el) => el.textContent = settings.adminButtonText || 'เข้าสู่ระบบแอดมิน');

  const current = pageKey();
  const page = (site.pages || []).find((p) => p.key === current);
  if (page && $('.page-hero')) {
    $('.page-hero .eyebrow').textContent = page.eyebrow || '';
    $('.page-hero h1').textContent = page.title || '';
    $('.page-hero p:not(.eyebrow)').textContent = page.description || '';
    document.title = `${page.title} | ${settings.siteName || 'วัดหนองไผ่ล้อม'}`;
  }

  if (current === 'home') {
    if ($('.hero .eyebrow')) $('.hero .eyebrow').textContent = home.heroEyebrow || '';
    if ($('.hero h1')) $('.hero h1').textContent = home.heroTitle || '';
    if ($('.hero-card > p:not(.eyebrow)')) $('.hero-card > p:not(.eyebrow)').textContent = home.heroText || '';
    const buttons = $$('.hero-actions a');
    if (buttons[0]) { buttons[0].textContent = home.primaryButtonText || 'ร่วมบุญออนไลน์'; buttons[0].href = home.primaryButtonLink || 'donation.html'; }
    if (buttons[1]) { buttons[1].textContent = home.secondaryButtonText || 'ดูปฏิทินกิจกรรม'; buttons[1].href = home.secondaryButtonLink || 'events.html'; }
    if ($('#home-news-title')) $('#home-news-title').textContent = home.newsSectionTitle || 'ประกาศและเรื่องราวจากวัด';
    if ($('#home-events-title')) $('#home-events-title').textContent = home.eventsSectionTitle || 'กิจกรรมที่กำลังจะมาถึง';
    if ($('#home-dharma-title')) $('#home-dharma-title').textContent = home.dharmaSectionTitle || 'คลังธรรมะสำหรับทุกวัย';
    if ($('#home-donation-title')) $('#home-donation-title').textContent = home.donationBoxTitle || 'ร่วมบุญตามกำลังศรัทธา';
    if ($('#home-donation-text')) $('#home-donation-text').textContent = home.donationBoxText || '';
    if ($('#quick-links')) {
      $('#quick-links').innerHTML = (home.quickLinks || []).map((item) => `<a class="quick-card" href="${item.link || '#'}"><span>${item.icon || '🙏'}</span><strong>${item.title || ''}</strong><small>${item.subtitle || ''}</small></a>`).join('');
    }
    document.title = `${settings.siteName || 'วัดหนองไผ่ล้อม'} | ${settings.siteSubtitle || ''}`;
  }

  if (current === 'contact') {
    if ($('#contact-facebook')) $('#contact-facebook').textContent = settings.facebookName || '';
    if ($('#contact-phone')) $('#contact-phone').textContent = settings.phone || '';
    if ($('#contact-address')) $('#contact-address').textContent = settings.address || '';
    if ($('#map-link')) $('#map-link').href = `https://maps.google.com/?q=${encodeURIComponent(settings.mapQuery || settings.address || '')}`;
    if ($('#map-frame')) $('#map-frame').src = `https://www.google.com/maps?q=${encodeURIComponent(settings.mapQuery || settings.address || '')}&output=embed`;
  }

  $$('.footer-site-name').forEach((el) => el.textContent = settings.siteName || 'วัดหนองไผ่ล้อม');
  $$('.footer-text').forEach((el) => el.textContent = settings.footerText || '');
  $$('.footer-phone').forEach((el) => el.textContent = `โทร: ${settings.phone || ''}`);
  $$('.footer-facebook').forEach((el) => el.textContent = `Facebook: ${settings.facebookName || ''}`);

  return site;
}

async function initHome() {
  if ($('#latest-news')) {
    const news = await getJSON('data/news.json');
    $('#latest-news').innerHTML = news.slice(0, 3).map(card).join('');
  }
  if ($('#home-events')) {
    const events = await getJSON('data/events.json');
    $('#home-events').innerHTML = events.slice(0, 3).map((e) => `<div class="list-item"><strong>${e.title}</strong><small>${e.date} • ${e.time} • ${e.location}</small></div>`).join('');
  }
  if ($('#home-dharma')) {
    const dharma = await getJSON('data/dharma.json');
    $('#home-dharma').innerHTML = dharma.slice(0, 3).map(card).join('');
  }
}

async function initNews() {
  if ($('#news-list')) {
    const data = await getJSON('data/news.json');
    $('#news-list').innerHTML = data.map(card).join('');
  }
}

async function initEvents() {
  if ($('#events-list')) {
    const data = await getJSON('data/events.json');
    $('#events-list').innerHTML = data.map(eventCard).join('');
  }
}

async function initDharma() {
  if ($('#dharma-list')) {
    const data = await getJSON('data/dharma.json');
    const render = (filter = 'all') => {
      const filtered = filter === 'all' ? data : data.filter((item) => item.category === filter);
      $('#dharma-list').innerHTML = filtered.map(card).join('');
    };
    render();
    $$('.filter-bar button').forEach((button) => {
      button.addEventListener('click', () => {
        $$('.filter-bar button').forEach((b) => b.classList.remove('active'));
        button.classList.add('active');
        render(button.dataset.filter);
      });
    });
  }
}

async function initDonation() {
  if ($('#donation-list')) {
    const data = await getJSON('data/donations.json');
    $('#donation-list').innerHTML = data.map(donationCard).join('');
  }
}

async function boot() {
  await applySiteSettings();
  await Promise.all([initHome(), initNews(), initEvents(), initDharma(), initDonation()]);
}

boot();
