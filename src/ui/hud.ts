export interface HudState {
  distanceKm: number;
  nearMissCount: number;
  score: number;
  cash: number;
  speedKmh: number;
  gear: number;
  rpmFrac: number;
  nitro: number;
  combo: number;
}

export interface WheelieHudState {
  active: boolean;
  elapsedSeconds: number;
  fillFrac: number;
}

export interface HudCallbacks {
  onPause?: () => void;
  onToggleMute?: () => void;
  onToggleCam?: () => void;
  onTouchKey?: (key: string, pressed: boolean) => void;
}

export interface HudView {
  show: () => void;
  hide: () => void;
  update: (state: HudState) => void;
  setTimerVisible: (visible: boolean) => void;
  setTimer: (seconds: number) => void;
  setGoal: (text: string) => void;
  setMuted: (muted: boolean) => void;
  setWindOpacity: (opacity: number) => void;
  updateWheelie: (state: WheelieHudState) => void;
  showBonusPopup: (text: string, colorClass?: string) => void;
  clearBonusPopups: () => void;
  bind: (callbacks: HudCallbacks) => () => void;
}

function requireEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required HUD element: #${id}`);
  }
  return el as T;
}

export function createHudView(): HudView {
  const hud = requireEl<HTMLDivElement>('hud');
  const windLines = requireEl<HTMLDivElement>('windLines');

  const wheelieHud = requireEl<HTMLDivElement>('wheelieHud');
  const wheelieFill = requireEl<HTMLDivElement>('wheelieFill');
  const wheelieTimer = requireEl<HTMLDivElement>('wheelieTimer');

  const distEl = requireEl<HTMLDivElement>('hudDist');
  const nearMissEl = requireEl<HTMLDivElement>('hudNearMiss');
  const scoreEl = requireEl<HTMLDivElement>('hudScore');
  const comboEl = requireEl<HTMLSpanElement>('hudCombo');
  const cashEl = requireEl<HTMLSpanElement>('hudCash');

  const timerBox = requireEl<HTMLDivElement>('timerBox');
  const timerEl = requireEl<HTMLSpanElement>('hudTimer');
  const bonusBanner = requireEl<HTMLDivElement>('bonusBanner');

  const goalEl = requireEl<HTMLDivElement>('hudGoal');
  const gearEl = requireEl<HTMLDivElement>('hudGear');
  const speedEl = requireEl<HTMLDivElement>('hudSpeed');
  const nitroTxtEl = requireEl<HTMLSpanElement>('hudNitroTxt');
  const rpmBar = requireEl<HTMLDivElement>('rpmBar');
  const nitroBar = requireEl<HTMLDivElement>('nitroBar');

  const btnPause = requireEl<HTMLButtonElement>('btnPause');
  const btnMute = requireEl<HTMLButtonElement>('btnMute');
  const btnCam = requireEl<HTMLButtonElement>('btnCam');
  const touchButtons = Array.from(
    hud.querySelectorAll<HTMLButtonElement>('[data-key]'),
  );

  return {
    show() {
      hud.classList.remove('hidden');
    },

    hide() {
      hud.classList.add('hidden');
    },

    update(state: HudState) {
      distEl.textContent = `${state.distanceKm.toFixed(2)} km`;
      nearMissEl.textContent = String(state.nearMissCount);
      scoreEl.textContent = String(Math.floor(state.score));
      cashEl.textContent = `$${Math.floor(state.cash)}`;
      speedEl.textContent = String(Math.floor(state.speedKmh));
      gearEl.textContent = String(state.gear);

      const rpmPct = Math.floor(Math.max(0, Math.min(1, state.rpmFrac)) * 100);
      const nitroPct = Math.floor(Math.max(0, Math.min(100, state.nitro)));
      rpmBar.style.width = `${rpmPct}%`;
      nitroBar.style.width = `${nitroPct}%`;
      nitroTxtEl.textContent = `NOS ${nitroPct}%`;

      comboEl.classList.toggle('hidden', state.combo <= 1);
      comboEl.textContent = `x${state.combo}`;

      const windOpacity =
        state.speedKmh > 150
          ? Math.min(0.85, (state.speedKmh - 150) / 120)
          : 0;
      windLines.style.opacity = String(windOpacity);
    },

    setTimerVisible(visible: boolean) {
      timerBox.classList.toggle('hidden', !visible);
    },

    setTimer(seconds: number) {
      timerEl.textContent = Math.max(0, seconds).toFixed(1);
    },

    setGoal(text: string) {
      goalEl.textContent = text;
    },

    setMuted(muted: boolean) {
      btnMute.textContent = muted ? '🔇 MUTE' : '🔊 SFX';
    },

    setWindOpacity(opacity: number) {
      windLines.style.opacity = String(Math.max(0, Math.min(1, opacity)));
    },

    updateWheelie(state: WheelieHudState) {
      wheelieHud.style.display = state.active ? 'block' : 'none';
      wheelieTimer.textContent = `${state.elapsedSeconds.toFixed(1)}s`;
      const clampedFill = Math.max(0, Math.min(1, state.fillFrac));
      wheelieFill.style.height = `${clampedFill * 100}%`;
    },

    showBonusPopup(text: string, colorClass = 'text-amber-300') {
      const el = document.createElement('div');
      el.className = `bonus-pop font-speed text-lg font-bold italic drop-shadow ${colorClass}`;
      el.textContent = text;
      bonusBanner.appendChild(el);
      window.setTimeout(() => el.remove(), 1100);
    },

    clearBonusPopups() {
      bonusBanner.replaceChildren();
    },

    bind(callbacks: HudCallbacks) {
      const cleanups: Array<() => void> = [];

      const onPause = () => callbacks.onPause?.();
      const onMute = () => callbacks.onToggleMute?.();
      const onCam = () => callbacks.onToggleCam?.();

      btnPause.addEventListener('click', onPause);
      btnMute.addEventListener('click', onMute);
      btnCam.addEventListener('click', onCam);
      cleanups.push(() => {
        btnPause.removeEventListener('click', onPause);
        btnMute.removeEventListener('click', onMute);
        btnCam.removeEventListener('click', onCam);
      });

      const releaseEvents = [
        'pointerup',
        'pointercancel',
        'lostpointercapture',
      ] as const;

      for (const btn of touchButtons) {
        const key = btn.dataset.key ?? '';
        const handleDown = (e: Event) => {
          e.preventDefault();
          btn.classList.add('pressed');
          callbacks.onTouchKey?.(key, true);
        };
        const handleUp = (e: Event) => {
          e.preventDefault();
          btn.classList.remove('pressed');
          callbacks.onTouchKey?.(key, false);
        };
        const handleContextMenu = (e: Event) => {
          e.preventDefault();
        };

        btn.addEventListener('pointerdown', handleDown);
        for (const eventName of releaseEvents) {
          btn.addEventListener(eventName, handleUp);
        }
        btn.addEventListener('contextmenu', handleContextMenu);

        cleanups.push(() => {
          btn.removeEventListener('pointerdown', handleDown);
          for (const eventName of releaseEvents) {
            btn.removeEventListener(eventName, handleUp);
          }
          btn.removeEventListener('contextmenu', handleContextMenu);
        });
      }

      return () => {
        for (const cleanup of cleanups) {
          cleanup();
        }
      };
    },
  };
}
