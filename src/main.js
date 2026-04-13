import { CVD_TYPES, simulateImageData } from './cvd.js';
import { parseHex, contrastRatio, isAAPassing, isAAAPassing, luminance } from './contrast.js';
import { t, TRANSLATIONS } from './i18n.js';

// ── State ──────────────────────────────────────────────────────────────────────
let lang = navigator.language.startsWith('ja') ? 'ja' : 'en';
let theme = 'light';
let currentImageData = null;
let color1 = { r: 0, g: 0, b: 0 };
let color2 = { r: 255, g: 255, b: 255 };

// ── DOM refs ───────────────────────────────────────────────────────────────────
const dropZone    = document.getElementById('drop-zone');
const fileInput   = document.getElementById('file-input');
const gridEl      = document.getElementById('cvd-grid');
const color1Input = document.getElementById('color1');
const color2Input = document.getElementById('color2');
const hex1Input   = document.getElementById('hex1');
const hex2Input   = document.getElementById('hex2');
const ratioEl     = document.getElementById('contrast-ratio');
const badgeAAnEl  = document.getElementById('badge-aan');
const badgeAALEl  = document.getElementById('badge-aal');
const badgeAAANEl = document.getElementById('badge-aaan');
const badgeAAALEl = document.getElementById('badge-aaal');
const previewEl   = document.getElementById('contrast-preview');
const langBtn     = document.getElementById('lang-btn');
const themeBtn    = document.getElementById('theme-btn');
const suggestGrid = document.getElementById('suggest-grid');

// ── Init ───────────────────────────────────────────────────────────────────────
function init() {
  buildGrid();
  updateI18n();
  updateContrast();
  updateSuggestions();
  bindEvents();
}

// ── Build CVD grid ─────────────────────────────────────────────────────────────
function buildGrid() {
  gridEl.innerHTML = '';
  CVD_TYPES.forEach(({ id, nameEn, nameJa, descEn, descJa }) => {
    const card = document.createElement('div');
    card.className = 'cvd-card';
    card.dataset.type = id;
    card.innerHTML = `
      <canvas class="cvd-canvas" width="300" height="200"></canvas>
      <div class="cvd-card-info">
        <span class="cvd-name" data-en="${nameEn}" data-ja="${nameJa}">${lang === 'ja' ? nameJa : nameEn}</span>
        <span class="cvd-desc" data-en="${descEn}" data-ja="${descJa}">${lang === 'ja' ? descJa : descEn}</span>
      </div>
      <button class="download-btn" data-type="${id}" title="${t(lang, 'downloadBtn')}">↓</button>
    `;
    gridEl.appendChild(card);
  });
  if (currentImageData) renderAll();
}

// ── Image loading ──────────────────────────────────────────────────────────────
function loadImageFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width  = img.naturalWidth;
    tmpCanvas.height = img.naturalHeight;
    const ctx = tmpCanvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    currentImageData = ctx.getImageData(0, 0, tmpCanvas.width, tmpCanvas.height);
    URL.revokeObjectURL(url);
    renderAll();
    dropZone.classList.add('has-image');
    dropZone.querySelector('.drop-label').textContent = file.name;
  };
  img.src = url;
}

function renderAll() {
  if (!currentImageData) return;
  const cards = gridEl.querySelectorAll('.cvd-card');
  cards.forEach(card => {
    const type = card.dataset.type;
    const canvas = card.querySelector('canvas');
    const simData = simulateImageData(currentImageData, type);
    resizeAndDraw(canvas, simData);
  });
}

function resizeAndDraw(canvas, imageData) {
  const maxW = canvas.parentElement.offsetWidth || 300;
  const ratio = imageData.height / imageData.width;
  canvas.width  = maxW;
  canvas.height = Math.round(maxW * ratio);
  const ctx = canvas.getContext('2d');
  // draw imageData to an off-screen canvas, then scale
  const tmp = new OffscreenCanvas(imageData.width, imageData.height);
  tmp.getContext('2d').putImageData(imageData, 0, 0);
  ctx.drawImage(tmp, 0, 0, canvas.width, canvas.height);
}

// ── Contrast checker ───────────────────────────────────────────────────────────
function updateContrast() {
  const ratio = contrastRatio(color1, color2);
  ratioEl.textContent = ratio.toFixed(2) + ':1';

  const setBadge = (el, pass) => {
    el.textContent = t(lang, pass ? 'pass' : 'fail');
    el.className = 'badge ' + (pass ? 'pass' : 'fail');
  };

  setBadge(badgeAAnEl,  isAAPassing(ratio, 'normal'));
  setBadge(badgeAALEl,  isAAPassing(ratio, 'large'));
  setBadge(badgeAAANEl, isAAAPassing(ratio, 'normal'));
  setBadge(badgeAAALEl, isAAAPassing(ratio, 'large'));

  previewEl.style.color      = rgbToHex(color1);
  previewEl.style.background = rgbToHex(color2);
}

function rgbToHex({ r, g, b }) {
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

function hexToRgb(hex) {
  try { return parseHex(hex); } catch { return null; }
}

// ── Safe color pair suggestions ────────────────────────────────────────────────
const SUGGESTION_PAIRS = [
  ['#0072B2', '#FFFFFF'], // blue / white
  ['#E69F00', '#000000'], // orange / black
  ['#009E73', '#FFFFFF'], // green / white
  ['#CC79A7', '#000000'], // pink / black
  ['#56B4E9', '#000000'], // sky blue / black
  ['#F0E442', '#000000'], // yellow / black
  ['#D55E00', '#FFFFFF'], // vermillion / white
  ['#000000', '#FFFFFF'], // black / white
];

function updateSuggestions() {
  suggestGrid.innerHTML = '';
  SUGGESTION_PAIRS.forEach(([fg, bg]) => {
    const ratio = contrastRatio(parseHex(fg), parseHex(bg));
    const pair = document.createElement('div');
    pair.className = 'suggest-pair';
    pair.style.background = bg;
    pair.style.color = fg;
    pair.title = `${fg} / ${bg} — ${ratio.toFixed(1)}:1`;
    pair.innerHTML = `<span class="suggest-label">Aa</span><span class="suggest-ratio">${ratio.toFixed(1)}:1</span>`;
    pair.addEventListener('click', () => {
      color1 = parseHex(fg);
      color2 = parseHex(bg);
      color1Input.value = fg;
      color2Input.value = bg;
      hex1Input.value = fg.toUpperCase();
      hex2Input.value = bg.toUpperCase();
      updateContrast();
    });
    suggestGrid.appendChild(pair);
  });
}

// ── i18n ───────────────────────────────────────────────────────────────────────
function updateI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    el.textContent = t(lang, key);
  });
  // update CVD card names/descs
  document.querySelectorAll('.cvd-name').forEach(el => {
    el.textContent = el.dataset[lang];
  });
  document.querySelectorAll('.cvd-desc').forEach(el => {
    el.textContent = el.dataset[lang];
  });
  // update badges
  updateContrast();
  langBtn.textContent = t(lang, 'langToggle');
  document.documentElement.lang = lang;
}

// ── Events ─────────────────────────────────────────────────────────────────────
function bindEvents() {
  // File picker
  dropZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', e => loadImageFile(e.target.files[0]));

  // Drag-drop
  dropZone.addEventListener('dragover', e => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
    dropZone.querySelector('.drop-label').textContent = t(lang, 'dropZoneActive');
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
    dropZone.querySelector('.drop-label').textContent = t(lang, 'dropZone');
  });
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    loadImageFile(e.dataTransfer.files[0]);
  });

  // Color pickers
  color1Input.addEventListener('input', () => {
    color1 = hexToRgb(color1Input.value) || color1;
    hex1Input.value = color1Input.value.toUpperCase();
    updateContrast();
  });
  color2Input.addEventListener('input', () => {
    color2 = hexToRgb(color2Input.value) || color2;
    hex2Input.value = color2Input.value.toUpperCase();
    updateContrast();
  });

  // Hex text inputs
  hex1Input.addEventListener('input', () => {
    const rgb = hexToRgb(hex1Input.value);
    if (rgb) { color1 = rgb; color1Input.value = rgbToHex(rgb); updateContrast(); }
  });
  hex2Input.addEventListener('input', () => {
    const rgb = hexToRgb(hex2Input.value);
    if (rgb) { color2 = rgb; color2Input.value = rgbToHex(rgb); updateContrast(); }
  });

  // Download buttons
  gridEl.addEventListener('click', e => {
    const btn = e.target.closest('.download-btn');
    if (!btn || !currentImageData) return;
    const type = btn.dataset.type;
    const card = btn.closest('.cvd-card');
    const canvas = card.querySelector('canvas');
    const link = document.createElement('a');
    link.download = `colorblind-${type}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  // Language toggle
  langBtn.addEventListener('click', () => {
    lang = lang === 'en' ? 'ja' : 'en';
    updateI18n();
  });

  // Theme toggle
  themeBtn.addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    themeBtn.textContent = theme === 'dark'
      ? (lang === 'ja' ? 'ライトモード' : 'Light mode')
      : t(lang, 'themeToggle');
  });
}

init();
