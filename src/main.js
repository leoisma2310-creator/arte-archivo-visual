import './styles/tokens.css';
import './styles/phone.css';
import './styles/statusbar.css';
import './styles/springboard.css';
import './styles/app-shell.css';
import './styles/navstack.css';
import './styles/lockscreen.css';
import './styles/intro.css';
import './styles/media-chrome.css';
import './styles/system.css';
import './styles/catalog.css';

import './apps/index.js';
import { createPhone } from './phone/phone.js';
import { createStatusBar } from './phone/statusbar.js';
import { createSpringboard } from './phone/springboard.js';
import { createAppManager, getApp } from './phone/appManager.js';
import { createLockScreen } from './phone/lockscreen.js';
import { createAssistive } from './phone/assistive.js';
import { runIntro, enterHome } from './intro/intro.js';
import { createLockMedia } from './audio/lockMedia.js';
import { createVolumeHud } from './phone/volumeHud.js';
import { createControlCenter } from './phone/controlCenter.js';
import { createPasscode } from './phone/passcode.js';
import { createHardware } from './phone/hardware.js';
import { initEffects } from './system/effects.js';
import { initSfx } from './audio/sfx.js';
import { getPref, setPref } from './system/prefs.js';
import { createCatalog } from './catalog/catalog.js';
import { initCursor } from './catalog/cursor.js';
import { on, get, emit } from './state.js';
import { focusSoft } from './ui/focus.js';

const app = document.querySelector('#app');
app.innerHTML = `
  <header class="site-header" id="siteHeader">
    <a class="wordmark" href="./">
      <span class="reveal"><span>Archivo visual / Vol. 01</span></span>
      <strong class="reveal"><span>ARTE</span></strong>
    </a>
    <div class="meta">
      <span class="reveal"><span>Unidad de memoria 01</span></span>
      <span class="reveal"><span>2008 — 2026</span></span>
      <span class="ext-actions">
        <button class="ext-btn" type="button" data-ext="cc" title="Tecla C">Centro de control ↑</button>
        <button class="ext-btn" type="button" data-ext="sound" aria-pressed="true">Sonido: sí</button>
      </span>
    </div>
  </header>
  <main class="stage" id="stage"></main>
`;

const stage = app.querySelector('#stage');
stage.insertAdjacentHTML('beforeend', '<div class="phone-tilt" id="phoneTilt"></div>');
const parts = createPhone(stage.querySelector('#phoneTilt'));
createStatusBar(parts.statusbar);

let manager;
const springboard = createSpringboard(parts.home, {
  getApp,
  launch: (id, params, origin) => manager.open(id, params, origin)
});

manager = createAppManager({
  ...parts,
  findIcon: springboard.findIcon,
  onHomeWhenIdle: () => springboard.setPage(0)
});

const wallpaper = parts.screen.querySelector('.wallpaper');
const lock = createLockScreen(parts.screen, {
  home: parts.home,
  onUnlocked: () => {
    if (!manager.current) {
      enterHome(parts.home, wallpaper);
      // el foco pasa al primer icono para que Tab recorra el teléfono y no salte fuera
      focusSoft(parts.home.querySelector('.sb-page:not([inert]) .sb-icon'));
    }
  }
});

createLockMedia(lock.mediaSlot);
createVolumeHud(parts.screen, parts.phone);
initEffects(parts);
initSfx();
const controlCenter = createControlCenter(parts.screen);
const passcode = createPasscode(parts.screen, lock);
createHardware(parts.screen, parts.phone);
on('app:close', () => manager.close());
on('lock:nudge', () => lock.nudge());

// Catálogo vivo exterior + cursor e inclinación (F7)
createCatalog(stage);
initCursor({ stage, tiltTarget: stage.querySelector('#phoneTilt') });

// Botones exteriores: Centro de control y silencio (CA10.1)
const soundBtn = app.querySelector('[data-ext="sound"]');
const paintSound = (v) => { soundBtn.textContent = `Sonido: ${v ? 'sí' : 'no'}`; soundBtn.setAttribute('aria-pressed', v); };
paintSound(getPref('sfx'));
on('pref:sfx', paintSound);
soundBtn.addEventListener('click', () => setPref('sfx', !getPref('sfx')));
app.querySelector('[data-ext="cc"]').addEventListener('click', () => { if (lock.state !== 'off') controlCenter.toggle(); });

// Cualquier módulo puede pedir abrir una app (p. ej. abrir un audio desde otra app)
on('app:launch', ({ id, params }) => { if (lock.state === 'unlocked') manager.open(id, params); });

// Botón de inicio: enciende la pantalla si está apagada; con bloqueo da una pista; si no, inicio normal.
const pressHome = () => {
  if (get('landscape')) { emit('landscape:exit'); return; }
  if (controlCenter.isOpen) { controlCenter.close(); return; }
  if (passcode.isOpen) { passcode.close(); return; }
  if (lock.state === 'off') lock.wake();
  else if (lock.state === 'locked') lock.nudge();
  else manager.pressHome();
};
parts.homeButton.addEventListener('click', pressHome);
createAssistive({
  home: pressHome,
  controlCenter: () => { if (lock.state !== 'off') controlCenter.open(); },
  lock: () => lock.sleep()
});

// Botón de encendido: apaga / enciende.
parts.phone.querySelector('[data-hw="power"]').addEventListener('click', () => {
  if (get('landscape')) emit('landscape:exit');
  if (lock.state === 'off') lock.wake();
  else lock.sleep();
});

runIntro({ phone: parts.phone, screen: parts.screen, lock, header: app });
