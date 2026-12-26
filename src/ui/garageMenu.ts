export type RoadMode = 'oneway' | 'twoway';
export type GameMode = 'career' | 'endless' | 'timetrial' | 'freeride';
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type UpgradeStat = 'power' | 'handle' | 'brake';

export interface GarageBikeViewModel {
  name: string;
  price: number;
  owned: boolean;
  powerStat: number;
  handleStat: number;
  brakeStat: number;
  topSpeedKmh: number;
}

export interface GarageViewModel {
  cash: number;
  bestScore: number;
  level: number;
  bike: GarageBikeViewModel;
}

export interface GarageCallbacks {
  onPrevBike?: () => void;
  onNextBike?: () => void;
  onRide?: () => void;
  onUpgrade?: (stat: UpgradeStat) => void;
  onSelectRoadMode?: (mode: RoadMode) => void;
  onSelectGameMode?: (mode: GameMode) => void;
  onSelectTimeOfDay?: (time: TimeOfDay) => void;
}

export interface GarageMenuView {
  show: () => void;
  hide: () => void;
  render: (model: GarageViewModel) => void;
  setRoadMode: (mode: RoadMode) => void;
  setGameMode: (mode: GameMode) => void;
  setTimeOfDay: (time: TimeOfDay) => void;
  setModeInfo: (text: string) => void;
  bind: (callbacks: GarageCallbacks) => () => void;
}

function requireEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required garage element: #${id}`);
  }
  return el as T;
}

export function createGarageMenuView(): GarageMenuView {
  const titleScreen = requireEl<HTMLDivElement>('titleScreen');
  const menuLevel = requireEl<HTMLSpanElement>('menuLevel');
  const menuCash = requireEl<HTMLDivElement>('menuCash');
  const menuBest = requireEl<HTMLDivElement>('menuBest');

  const prevBikeBtn = requireEl<HTMLButtonElement>('prevBikeBtn');
  const nextBikeBtn = requireEl<HTMLButtonElement>('nextBikeBtn');
  const rideBtn = requireEl<HTMLButtonElement>('rideBtn');

  const bikeName = requireEl<HTMLDivElement>('bikeName');
  const statPwr = requireEl<HTMLElement>('statPwr');
  const statHdl = requireEl<HTMLElement>('statHdl');
  const statBrk = requireEl<HTMLElement>('statBrk');
  const statTop = requireEl<HTMLElement>('statTop');

  const upgPower = requireEl<HTMLButtonElement>('upgPower');
  const upgHandle = requireEl<HTMLButtonElement>('upgHandle');
  const upgBrake = requireEl<HTMLButtonElement>('upgBrake');

  const modeInfo = requireEl<HTMLDivElement>('modeInfo');
  const modeButtons = Array.from(
    titleScreen.querySelectorAll<HTMLButtonElement>('.mode-btn'),
  );
  const gameButtons = Array.from(
    titleScreen.querySelectorAll<HTMLButtonElement>('.game-btn'),
  );
  const timeButtons = Array.from(
    titleScreen.querySelectorAll<HTMLButtonElement>('.time-btn'),
  );

  function setRoadMode(mode: RoadMode) {
    for (const btn of modeButtons) {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    }
  }

  function setGameMode(mode: GameMode) {
    for (const btn of gameButtons) {
      btn.classList.toggle('active', btn.dataset.game === mode);
    }
  }

  function setTimeOfDay(time: TimeOfDay) {
    for (const btn of timeButtons) {
      btn.classList.toggle('active', btn.dataset.time === time);
    }
  }

  return {
    show() {
      titleScreen.classList.remove('hidden');
    },

    hide() {
      titleScreen.classList.add('hidden');
    },

    render(model: GarageViewModel) {
      menuCash.textContent = `$${model.cash.toLocaleString()}`;
      menuBest.textContent = `Best: ${Math.floor(model.bestScore)}`;
      menuLevel.textContent = String(model.level);

      bikeName.textContent = model.bike.name;
      statPwr.textContent = String(model.bike.powerStat);
      statHdl.textContent = String(model.bike.handleStat);
      statBrk.textContent = String(model.bike.brakeStat);
      statTop.textContent = `${model.bike.topSpeedKmh} km/h`;

      rideBtn.textContent = model.bike.owned
        ? 'RIDE NOW'
        : `BUY $${model.bike.price.toLocaleString()}`;
    },

    setRoadMode,
    setGameMode,
    setTimeOfDay,

    setModeInfo(text: string) {
      modeInfo.textContent = text;
    },

    bind(callbacks: GarageCallbacks) {
      const cleanups: Array<() => void> = [];

      const onPrev = () => callbacks.onPrevBike?.();
      const onNext = () => callbacks.onNextBike?.();
      const onRide = () => callbacks.onRide?.();

      prevBikeBtn.addEventListener('click', onPrev);
      nextBikeBtn.addEventListener('click', onNext);
      rideBtn.addEventListener('click', onRide);
      cleanups.push(() => {
        prevBikeBtn.removeEventListener('click', onPrev);
        nextBikeBtn.removeEventListener('click', onNext);
        rideBtn.removeEventListener('click', onRide);
      });

      const upgradeButtons: Array<[HTMLButtonElement, UpgradeStat]> = [
        [upgPower, 'power'],
        [upgHandle, 'handle'],
        [upgBrake, 'brake'],
      ];
      for (const [btn, stat] of upgradeButtons) {
        const handleClick = () => callbacks.onUpgrade?.(stat);
        btn.addEventListener('click', handleClick);
        cleanups.push(() => btn.removeEventListener('click', handleClick));
      }

      for (const btn of modeButtons) {
        const mode = btn.dataset.mode as RoadMode | undefined;
        if (!mode) continue;
        const handleClick = () => {
          setRoadMode(mode);
          callbacks.onSelectRoadMode?.(mode);
        };
        btn.addEventListener('click', handleClick);
        cleanups.push(() => btn.removeEventListener('click', handleClick));
      }

      for (const btn of gameButtons) {
        const game = btn.dataset.game as GameMode | undefined;
        if (!game) continue;
        const handleClick = () => {
          setGameMode(game);
          callbacks.onSelectGameMode?.(game);
        };
        btn.addEventListener('click', handleClick);
        cleanups.push(() => btn.removeEventListener('click', handleClick));
      }

      for (const btn of timeButtons) {
        const time = btn.dataset.time as TimeOfDay | undefined;
        if (!time) continue;
        const handleClick = () => {
          setTimeOfDay(time);
          callbacks.onSelectTimeOfDay?.(time);
        };
        btn.addEventListener('click', handleClick);
        cleanups.push(() => btn.removeEventListener('click', handleClick));
      }

      return () => {
        for (const cleanup of cleanups) {
          cleanup();
        }
      };
    },
  };
}
