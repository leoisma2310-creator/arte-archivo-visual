import { absUrl } from '../ui/url.js';
// Construye el marco del teléfono y devuelve las capas de la pantalla.
const wallpaperUrl = `${import.meta.env.BASE_URL}wallpapers/fondo.webp`;

export function createPhone(mount) {
  mount.insertAdjacentHTML('beforeend', `
    <div class="phone" id="phone">
      <div class="phone-hw" aria-hidden="true">
        <span class="hw-side hw-mute" data-hw="mute"></span>
        <span class="hw-side hw-vol-up" data-hw="vol-up"></span>
        <span class="hw-side hw-vol-down" data-hw="vol-down"></span>
        <span class="hw-side hw-power" data-hw="power"></span>
        <span class="hw-camera"></span>
        <span class="hw-speaker"></span>
        <span class="hw-sensor"></span>
      </div>
      <div class="screen" id="screen">
        <div class="wallpaper" style="--wallpaper:url('${absUrl(wallpaperUrl)}')"></div>
        <div class="home" id="home"></div>
        <div class="app-layer" id="appLayer"></div>
        <div class="statusbar" id="statusbar"></div>
      </div>
      <button class="hw-home" id="homeButton" type="button" aria-label="Botón de inicio"></button>
    </div>
  `);

  const phone = mount.querySelector('#phone');
  return {
    phone,
    screen: phone.querySelector('#screen'),
    home: phone.querySelector('#home'),
    appLayer: phone.querySelector('#appLayer'),
    statusbar: phone.querySelector('#statusbar'),
    homeButton: phone.querySelector('#homeButton')
  };
}
