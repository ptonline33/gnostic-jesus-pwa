"use strict";

const STORAGE_KEY = 'gnostic-jesus-pwa-v1';
const $ = (sel) => document.querySelector(sel);

const state = {
  data: null,
  section: null,
  chapter: 0,
  read: {},
  notes: {},
  last: null,
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return {
      read: saved.read || {},
      notes: saved.notes || {},
      last: saved.last || null,
    };
  } catch {
    return { read:{}, notes:{}, last:null };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    read: state.read, notes: state.notes, last: state.last,
  }));
}

function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function keyFor(ch) {
  return String(ch.title).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

function uniqueChapters() {
  if (!state.data) return [];
  return state.data.sections.filter(s => s.id !== 'full').flatMap(s => s.chapters);
}

function labelClass(label) {
  if (label.includes('Canonical')) return 'canonical';
  if (label.includes('Historical')) return 'context';
  if (label.includes('Interpretation')) return 'interpretation';
  return '';
}

function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  $('#view-' + name).classList.add('active');
  window.scrollTo(0, 0);
}

/* ---------- home ---------- */
function updateProgress() {
  const all = uniqueChapters();
  const done = all.filter(c => state.read[keyFor(c)]).length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;
  $('#stat-big').textContent = pct + '%';
  $('#progress-fill').style.width = pct + '%';
  $('#progress-text').textContent = `${done} / ${all.length}`;
  const sections = state.data.sections.filter(s => s.id !== 'full');
  const sectionsDone = sections.filter(s => s.chapters.every(c => state.read[keyFor(c)])).length;
  $('#sections-read').textContent = `${sectionsDone} / ${sections.length}`;
  $('#chapter-count').textContent = `${all.length} chapters · ${sections.length} sections`;
}

function renderHome() {
  updateProgress();
  const q = $('#search').value.trim().toLowerCase();
  const grid = $('#section-grid');
  grid.innerHTML = '';
  let total = 0;
  const sections = state.data.sections.filter(s => !q || s.id !== 'full');

  sections.forEach(sec => {
    const chapters = q ? sec.chapters.filter(c => {
      const hay = [sec.title, sec.subtitle, c.title, c.label, c.reflection, ...c.paragraphs].join(' ').toLowerCase();
      return hay.includes(q);
    }) : sec.chapters;
    if (q && chapters.length === 0) return;
    total += chapters.length;

    const readCount = chapters.filter(c => state.read[keyFor(c)]).length;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'section-card' + (sec.featured && !q ? ' full-book' : '');
    card.innerHTML =
      (sec.featured && !q ? '<span class="badge">Complete edition</span>' : '') +
      `<span class="icon" aria-hidden="true">${esc(sec.icon)}</span>` +
      `<h3>${esc(sec.title)}</h3>` +
      `<p class="sub">${esc(sec.subtitle)}</p>` +
      '<div class="meta-row">' +
        `<span class="pill">${chapters.length} chapter${chapters.length === 1 ? '' : 's'}</span>` +
        `<span class="pill ${readCount === chapters.length && chapters.length ? 'read' : ''}">${readCount}/${chapters.length} read</span>` +
      '</div>';
    card.addEventListener('click', () => openSection(sec.id, q ? 0 : undefined));
    grid.appendChild(card);
  });

  if (!total) {
    grid.innerHTML = '<div class="no-results"><strong>No chapters match.</strong><p>Try “Mary”, “kingdom”, “canon”, or “Nag Hammadi”.</p></div>';
  }
}

/* ---------- reader ---------- */
function openSection(id, chapterIndex) {
  const sec = state.data.sections.find(s => s.id === id);
  if (!sec) return;
  state.section = sec;
  state.chapter = typeof chapterIndex === 'number' ? chapterIndex : 0;
  state.last = { section: id, chapter: state.chapter };
  saveState();
  renderSection();
  showView('section');
}

function renderSection() {
  const sec = state.section;
  $('#section-head').innerHTML =
    `<span class="icon" aria-hidden="true">${esc(sec.icon)}</span>` +
    `<div><h2>${esc(sec.title)}</h2><p class="sub">${esc(sec.subtitle)}</p></div>`;
  $('#section-meta').innerHTML =
    `<span class="meta-chip">${sec.chapters.length} chapters</span>` +
    `<span class="meta-chip">${sec.id === 'full' ? 'All original sections' : esc(sec.chapters[0].label)}</span>`;
  renderTabs();
  renderChapter();
}

function renderTabs() {
  const wrap = $('#chapter-tabs');
  const sec = state.section;
  wrap.innerHTML = '';
  sec.chapters.forEach((ch, i) => {
    const key = keyFor(ch);
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `${i + 1}. ${ch.title}`;
    b.setAttribute('role', 'tab');
    if (state.read[key]) b.classList.add('read');
    if (i === state.chapter) b.classList.add('active');
    b.addEventListener('click', () => selectChapter(i));
    wrap.appendChild(b);
  });
}

function renderChapter() {
  const sec = state.section;
  const ch = sec.chapters[state.chapter];
  const key = keyFor(ch);
  const sectionTag = ch.section ? `<span class="chapter-label context">${esc(ch.section)}</span>` : '';

  $('#chapter-content').innerHTML =
    `<h2>${state.chapter + 1}. ${esc(ch.title)}</h2>` +
    sectionTag +
    `<span class="chapter-label ${labelClass(ch.label)}">${esc(ch.label)}</span>` +
    ch.paragraphs.map(p => `<p>${esc(p)}</p>`).join('');

  const isRead = !!state.read[key];
  $('#reflect').innerHTML =
    `<div class="read-row"><button class="btn ${isRead ? 'teal' : 'primary'}" id="mark-read" type="button">${isRead ? '✓ Chapter read' : '✓ Mark chapter read'}</button></div>` +
    `<h3>Reflect</h3><p>${esc(ch.reflection)}</p>`;
  $('#mark-read').addEventListener('click', () => {
    state.read[key] = !state.read[key];
    saveState();
    renderTabs();
    updateProgress();
    const btn = $('#mark-read');
    btn.textContent = state.read[key] ? '✓ Chapter read' : '✓ Mark chapter read';
    btn.classList.toggle('teal', state.read[key]);
    btn.classList.toggle('primary', !state.read[key]);
  });

  const note = $('#note-text');
  note.value = state.notes[key] || '';
  note.dataset.key = key;
  $('#my-notes').open = !!state.notes[key];

  const n = sec.chapters.length;
  const nav = $('#chapter-nav');
  nav.innerHTML =
    `<button class="btn" id="prev-ch" ${state.chapter === 0 ? 'disabled' : ''} type="button">← Previous</button>` +
    `<button class="btn primary" id="next-ch" type="button">${state.chapter === n - 1 ? 'Back to sections →' : 'Next chapter →'}</button>`;
  if (state.chapter > 0) $('#prev-ch').addEventListener('click', () => selectChapter(state.chapter - 1));
  $('#next-ch').addEventListener('click', () => {
    if (state.chapter < n - 1) selectChapter(state.chapter + 1);
    else { showView('home'); renderHome(); }
  });

  state.last = { section: sec.id, chapter: state.chapter };
  saveState();
}

function selectChapter(i) {
  if (i < 0 || i >= state.section.chapters.length) return;
  state.chapter = i;
  renderTabs();
  renderChapter();
  $('#chapter-content').scrollIntoView({ behavior:'smooth', block:'start' });
}

/* ---------- install ---------- */
let deferredPrompt = null;
function setupInstall() {
  const btn = $('#install-btn');
  const toast = $('#install-toast');
  if (window.matchMedia('(display-mode: standalone)').matches) { btn.hidden = true; return; }
  btn.hidden = false;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
  btn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (outcome === 'accepted') { btn.hidden = true; toast.hidden = true; }
      return;
    }
    toast.hidden = false;
  });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; btn.hidden = true; toast.hidden = true; });
  $('#dismiss-toast').addEventListener('click', () => { toast.hidden = true; });
}

/* ---------- init ---------- */
async function init() {
  const saved = loadState();
  state.read = saved.read;
  state.notes = saved.notes;
  state.last = saved.last;

  const res = await fetch('./data.json');
  if (!res.ok) throw new Error('HTTP ' + res.status);
  state.data = await res.json();

  $('#notice').textContent = state.data.notice || '';
  renderHome();
  setupInstall();
  registerSW();

  $('#search').addEventListener('input', renderHome);
  $('#reset-progress').addEventListener('click', () => {
    if (confirm('Reset all chapter checkmarks and notes saved in this browser?')) {
      state.read = {}; state.notes = {}; state.last = null;
      saveState(); renderHome();
    }
  });
  $('#back-btn').addEventListener('click', () => { showView('home'); renderHome(); });
  $('#note-text').addEventListener('input', e => {
    state.notes[e.target.dataset.key] = e.target.value;
    saveState();
  });

  if (state.last && state.data.sections.some(s => s.id === state.last.section)) {
    openSection(state.last.section, state.last.chapter);
  }
}

async function registerSW() {
  if ('serviceWorker' in navigator) {
    try { await navigator.serviceWorker.register('./sw.js'); }
    catch (e) { console.warn('SW registration failed', e); }
  }
}

init().catch(err => {
  console.error(err);
  $('#notice').textContent = 'Could not load content.';
  $('#section-grid').innerHTML = '<div class="no-results"><strong>Could not load data.json.</strong><p>Serve this folder over HTTP, for example: python3 -m http.server 8010</p></div>';
});
