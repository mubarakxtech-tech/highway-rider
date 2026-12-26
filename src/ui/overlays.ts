export interface GameOverSummary {
  title: string;
  isNewBest: boolean;
  distanceKm: number;
  maxSpeedKmh: number;
  nearMissCount: number;
  wrongWaySeconds: number;
  score: number;
  cashEarned: number;
}

export interface PauseOverlayCallbacks {
  onResume?: () => void;
  onGarage?: () => void;
}

export interface PauseOverlayView {
  show: () => void;
  hide: () => void;
  bind: (callbacks: PauseOverlayCallbacks) => () => void;
}

export interface GameOverOverlayCallbacks {
  onRetry?: () => void;
  onGarage?: () => void;
}

export interface GameOverOverlayView {
  show: (summary: GameOverSummary) => void;
  hide: () => void;
  bind: (callbacks: GameOverOverlayCallbacks) => () => void;
}

function requireEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required overlay element: #${id}`);
  }
  return el as T;
}

export function createPauseOverlayView(): PauseOverlayView {
  const screen = requireEl<HTMLDivElement>('pauseScreen');
  const resumeBtn = requireEl<HTMLButtonElement>('resumeBtn');
  const garageBtn = requireEl<HTMLButtonElement>('pauseGarageBtn');

  return {
    show() {
      screen.classList.remove('hidden');
      screen.classList.add('flex');
    },

    hide() {
      screen.classList.add('hidden');
      screen.classList.remove('flex');
    },

    bind(callbacks: PauseOverlayCallbacks) {
      const onResume = () => callbacks.onResume?.();
      const onGarage = () => callbacks.onGarage?.();

      resumeBtn.addEventListener('click', onResume);
      garageBtn.addEventListener('click', onGarage);

      return () => {
        resumeBtn.removeEventListener('click', onResume);
        garageBtn.removeEventListener('click', onGarage);
      };
    },
  };
}

export function createGameOverOverlayView(): GameOverOverlayView {
  const screen = requireEl<HTMLDivElement>('gameOverScreen');
  const badge = requireEl<HTMLDivElement>('goBadge');
  const titleEl = requireEl<HTMLHeadingElement>('goTitle');
  const distEl = requireEl<HTMLDivElement>('goDist');
  const maxSpeedEl = requireEl<HTMLDivElement>('goMaxSpeed');
  const nearEl = requireEl<HTMLDivElement>('goNear');
  const wrongEl = requireEl<HTMLDivElement>('goWrong');
  const scoreEl = requireEl<HTMLDivElement>('goScore');
  const cashEl = requireEl<HTMLDivElement>('goCash');
  const retryBtn = requireEl<HTMLButtonElement>('retryBtn');
  const garageBtn = requireEl<HTMLButtonElement>('goGarageBtn');

  return {
    show(summary: GameOverSummary) {
      titleEl.textContent = summary.title;
      badge.classList.toggle('hidden', !summary.isNewBest);
      distEl.textContent = `${summary.distanceKm.toFixed(2)} km`;
      maxSpeedEl.textContent = `${Math.floor(summary.maxSpeedKmh)} km/h`;
      nearEl.textContent = String(summary.nearMissCount);
      wrongEl.textContent = `${summary.wrongWaySeconds.toFixed(1)}s`;
      scoreEl.textContent = String(Math.floor(summary.score));
      cashEl.textContent = `+$${Math.floor(summary.cashEarned)}`;

      screen.classList.remove('hidden');
      screen.classList.add('flex');
    },

    hide() {
      screen.classList.add('hidden');
      screen.classList.remove('flex');
    },

    bind(callbacks: GameOverOverlayCallbacks) {
      const onRetry = () => callbacks.onRetry?.();
      const onGarage = () => callbacks.onGarage?.();

      retryBtn.addEventListener('click', onRetry);
      garageBtn.addEventListener('click', onGarage);

      return () => {
        retryBtn.removeEventListener('click', onRetry);
        garageBtn.removeEventListener('click', onGarage);
      };
    },
  };
}
