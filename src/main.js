import './styles/tokens.css';
import './styles/phone.css';
import './styles/statusbar.css';
import './styles/springboard.css';
import './styles/app-shell.css';

import './apps/index.js';
import { createPhone } from './phone/phone.js';
import { createStatusBar } from './phone/statusbar.js';
import { createSpringboard } from './phone/springboard.js';
import { createAppManager, getApp } from './phone/appManager.js';
import { createAssistive } from './phone/assistive.js';

const app = document.querySelector('#app');
app.innerHTML = `
  <header class="site-header">
    <a class="wordmark" href="./"><span>Archivo visual / Vol. 01</span><strong>ARTE</strong></a>
    <div class="meta"><span>Unidad de memoria 01</span><span>2008 — 2026</span></div>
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

createAssistive(() => manager.pressHome());
