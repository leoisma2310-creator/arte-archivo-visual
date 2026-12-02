import { registerApp } from '../../phone/appManager.js';
import { icons } from '../../phone/icons.js';
import { get } from '../../state.js';
import { createNavStack } from '../ui/navstack.js';
import '../../styles/notes.css';

/**
 * Notas: libreta amarilla bajo una franja de cuero cosido.
 * Las notas se guardan en este navegador (localStorage) y se pueden crear, editar y borrar.
 */
const KEY = 'vault:notes';
const SEED = [
  { id: 'n1', text: 'Bienvenido a Vault\n\nEste teléfono guarda fotos, canciones y fragmentos.\nEscribe aquí lo que no cabe en una foto.', t: Date.now() },
  { id: 'n2', text: 'Ideas\n\n– revelar el carrete de diciembre\n– grabar la nota del concierto\n– código: ya sabes cuál', t: Date.now() - 86400000 }
];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || SEED; } catch { return SEED; } };
const save = (list) => localStorage.setItem(KEY, JSON.stringify(list));
const titleOf = (n) => (n.text.trim().split('\n')[0] || 'Nota nueva').slice(0, 40);
const when = (t) => {
  const d = new Date(t);
  const today = new Date();
  return d.toDateString() === today.toDateString()
    ? new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(d)
    : new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' }).format(d);
};
const plus = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M3 10h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const trash = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

let inst = null;

registerApp({
  id: 'notes',
  name: 'Notas',
  icon: icons.notes,
  theme: 'dark', // barra de cuero oscura → barra de estado clara

  mount(el) {
    el.classList.add('has-stack');
    el.innerHTML = '<div class="nt-stack"></div>';
    const stack = createNavStack(el.querySelector('.nt-stack'));
    let notes = load();

    const listPage = {
      title: 'Notas',
      right: `<button class="nav-btn nt-add" type="button" aria-label="Nota nueva">${plus}</button>`,
      render(content, page) {
        const paint = () => {
          notes.sort((a, b) => b.t - a.t);
          content.innerHTML = notes.length
            ? `<ul class="nt-list">${notes.map((n) => `<li><button class="nt-row" type="button" data-id="${n.id}"><span class="nt-row-title">${esc(titleOf(n))}</span><span class="nt-row-time">${when(n.t)}</span></button></li>`).join('')}</ul>`
            : '<p class="nt-empty">Sin notas. Pulsa + para escribir.</p>';
        };
        paint();
        inst.repaintList = paint;
        content.addEventListener('click', (e) => {
          const row = e.target.closest('.nt-row');
          if (row) stack.push(editPage(notes.find((n) => n.id === row.dataset.id)));
        });
        page.querySelector('.nt-add').addEventListener('click', () => {
          const n = { id: `n${Date.now()}`, text: '', t: Date.now() };
          notes.unshift(n);
          save(notes);
          paint();
          stack.push(editPage(n, true));
        });
      }
    };

    const editPage = (note, fresh = false) => ({
      title: titleOf(note),
      className: 'nt-edit-page',
      right: `<button class="nav-btn nt-del" type="button" aria-label="Borrar nota">${trash}</button>`,
      onLeave() {
        if (!note.text.trim()) notes = notes.filter((n) => n !== note); // nota vacía: no se guarda
        save(notes);
        inst.repaintList?.();
      },
      render(content, page) {
        content.innerHTML = `
          <p class="nt-date">${new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(note.t))}</p>
          <textarea class="nt-text" aria-label="Texto de la nota" spellcheck="true">${esc(note.text)}</textarea>`;
        const ta = content.querySelector('textarea');
        const h1 = page.querySelector('h1');
        ta.addEventListener('input', () => {
          note.text = ta.value;
          note.t = Date.now();
          h1.textContent = titleOf(note);
          save(notes);
        });
        page.querySelector('.nt-del').addEventListener('click', () => {
          notes = notes.filter((n) => n !== note);
          note.text = '';
          save(notes);
          stack.pop();
        });
        if (fresh) setTimeout(() => ta.focus(), 450);
      }
    });

    const onKey = (e) => {
      if (e.key !== 'Escape' || get('lock') !== 'unlocked' || stack.depth < 2) return;
      e.preventDefault();
      e.stopPropagation();
      stack.pop();
    };
    window.addEventListener('keydown', onKey, true);
    inst = { onKey, repaintList: null };
    stack.push(listPage);
  },

  unmount() {
    if (!inst) return;
    window.removeEventListener('keydown', inst.onKey, true);
    inst = null;
  }
});
