import './styles/tokens.css';
import './styles/phone.css';
import './styles/statusbar.css';
import './styles/springboard.css';
import './styles/app-shell.css';
import './styles/navstack.css';
import './styles/lockscreen.css';
import './styles/intro.css';
import './styles/media-chrome.css';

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
import { on, get, emit } from './state.js';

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
    </div>
  </header>
  <main class="stage" id="stage"></main>
`;

const parts = createPhone(app.querySelector('#stage'));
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
  onUnlocked: () => { if (!manager.current) enterHome(parts.home, wallpaper); }
});

createLockMedia(lock.mediaSlot);
createVolumeHud(parts.screen, parts.phone);

// Cualquier módulo puede pedir abrir una app (p. ej. abrir un audio desde otra app)
on('app:launch', ({ id, params }) => { if (lock.state === 'unlocked') manager.open(id, params); });

// Botón de inicio: enciende la pantalla si está apagada; con bloqueo da una pista; si no, inicio normal.
const pressHome = () => {
  if (get('landscape')) { emit('landscape:exit'); return; }
  if (lock.state === 'off') lock.wake();
  else if (lock.state === 'locked') lock.nudge();
  else manager.pressHome();
};
parts.homeButton.addEventListener('click', pressHome);
createAssistive(pressHome);

// Botón de encendido: apaga / enciende.
parts.phone.querySelector('[data-hw="power"]').addEventListener('click', () => {
  if (get('landscape')) emit('landscape:exit');
  if (lock.state === 'off') lock.wake();
  else lock.sleep();
});

runIntro({ phone: parts.phone, screen: parts.screen, lock, header: app.querySelector('#siteHeader') });
