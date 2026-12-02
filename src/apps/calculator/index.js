import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { emit, get } from '../../state.js';
import '../../styles/calculator.css';

/** Calculadora con teclas brillantes. También funciona con el teclado (números, + − × ÷, Enter, Esc = C). */
const KEYS = [
  ['C', 'fn'], ['±', 'fn'], ['%', 'fn'], ['÷', 'op'],
  ['7'], ['8'], ['9'], ['×', 'op'],
  ['4'], ['5'], ['6'], ['−', 'op'],
  ['1'], ['2'], ['3'], ['+', 'op'],
  ['0', 'zero'], [','], ['=', 'eq']
];
const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => (b === 0 ? NaN : a / b) };
const fmt = (n) => {
  if (!Number.isFinite(n)) return 'Error';
  const s = Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-7 && n !== 0) ? n.toExponential(6) : String(Number(n.toPrecision(12)));
  return s.replace('.', ',');
};

let inst = null;

registerApp({
  id: 'calculator',
  name: 'Calculadora',
  icon: icons.calculator,
  theme: 'dark',

  mount(el) {
    el.innerHTML = `
      <div class="ca-display" role="status" aria-live="polite"><small class="ca-pending"></small><output class="ca-value">0</output></div>
      <div class="ca-keys">${KEYS.map(([k, cls = 'num']) => `<button class="ca-key ca-${cls}" type="button" data-k="${k}">${k}</button>`).join('')}</div>`;

    let display = '0';
    let acc = null;
    let op = null;
    let fresh = true;
    const value = el.querySelector('.ca-value');
    const opEl = el.querySelector('.ca-pending');
    const paint = () => {
      value.textContent = display;
      value.style.fontSize = display.length > 9 ? `calc(var(--u) * ${Math.max(30, 64 - (display.length - 9) * 5)})` : '';
      opEl.textContent = op ? `${fmt(acc)} ${op}` : '';
      el.querySelector('.ca-key[data-k="C"]').textContent = display !== '0' && !fresh ? 'C' : 'AC';
      el.querySelectorAll('.ca-key.ca-op').forEach((b) => b.classList.toggle('on', b.dataset.k === op && fresh));
    };
    const num = () => Number(display.replace(',', '.'));
    const press = (k) => {
      emit('sfx', 'key');
      if (/^\d$/.test(k)) {
        if (fresh || display === '0') display = k; else if (display.replace(/[-,]/g, '').length < 12) display += k;
        fresh = false;
      } else if (k === ',') {
        if (fresh) { display = '0,'; fresh = false; } else if (!display.includes(',')) display += ',';
      } else if (k === 'C') {
        if (!fresh && display !== '0') { display = '0'; fresh = true; } else { display = '0'; acc = null; op = null; fresh = true; }
      } else if (k === '±') {
        display = display.startsWith('-') ? display.slice(1) : display === '0' ? '0' : `-${display}`;
      } else if (k === '%') {
        display = fmt(num() / 100); fresh = true;
      } else if (OPS[k]) {
        if (op && !fresh) { acc = OPS[op](acc, num()); display = fmt(acc); } else if (!op || acc === null) acc = num();
        op = k; fresh = true;
      } else if (k === '=') {
        if (op) { acc = OPS[op](acc, num()); display = fmt(acc); op = null; acc = null; fresh = true; }
      }
      paint();
    };

    el.querySelector('.ca-keys').addEventListener('click', (e) => {
      const b = e.target.closest('.ca-key');
      if (b) press(b.dataset.k === 'AC' ? 'C' : b.dataset.k);
    });
    const map = { '+': '+', '-': '−', '*': '×', x: '×', '/': '÷', Enter: '=', '=': '=', ',': ',', '.': ',', '%': '%', Backspace: 'back' };
    const onKey = (e) => {
      if (get('lock') !== 'unlocked') return;
      let k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (e.key === 'Delete') k = 'C';
      if (!k) return;
      e.preventDefault();
      if (k === 'back') {
        if (!fresh) { display = display.length > 1 && display !== '-0' ? display.slice(0, -1) : '0'; if (display === '-') display = '0'; paint(); }
        return;
      }
      el.querySelector(`.ca-key[data-k="${k}"]`)?.classList.add('pressed');
      setTimeout(() => el.querySelector(`.ca-key[data-k="${k}"]`)?.classList.remove('pressed'), 120);
      press(k);
    };
    window.addEventListener('keydown', onKey);
    inst = { onKey };
    paint();
  },

  unmount() {
    if (inst) window.removeEventListener('keydown', inst.onKey);
    inst = null;
  }
});
