import { getDigimon, canEvolve } from './evolutionTree';

/**
 * 다마고치 게임 상태 관리
 */

export interface Digimon {
  id: number;
  name: string;
  stage: string;
  emoji?: string;
  stats?: {
    hp: number;
    dp: number;
    atkA: number;
    atkB: number;
    evoTime: number;
  };
  evolution?: {
    w12: number;
    w13: number;
    w14: number;
    w15: number;
  };
  jogress?: boolean;
}

export interface GameState {
  currentDigimon: Digimon;
  age: number; // 분 단위
  hunger: number; // 0-100
  fatigue: number; // 0-100
  trainLevel: number; // 0-100
  happiness: number; // 0-100
  weight: number; // g
  mistakes: number; // 실수 횟수
  lastFedAt: number; // timestamp
  lastPlayedAt: number;
  lastTrainedAt: number;
  isDead: boolean;
  lastActionAt: number;
  isEvolvingNow?: boolean; // 진화 중 표시
}

export const INITIAL_DIGIMON: Digimon = {
  id: 0,
  name: 'Botamon',
  stage: 'Egg',
  emoji: '🥚',
};

export const createInitialState = (digimon?: Digimon): GameState => {
  const initialDig = digimon || getDigimon(0) || INITIAL_DIGIMON;
  return {
    currentDigimon: initialDig,
    age: 0,
    hunger: 50,
    fatigue: 30,
    trainLevel: 0,
    happiness: 50,
    weight: 100,
    mistakes: 0,
    lastFedAt: Date.now(),
    lastPlayedAt: Date.now(),
    lastTrainedAt: Date.now(),
    isDead: false,
    lastActionAt: Date.now(),
    isEvolvingNow: false,
  };
};

/**
 * 게임 상태 업데이트 로직
 */
export class GameSimulator {
  private state: GameState;

  constructor(state: GameState) {
    this.state = state;
  }

  getState(): GameState {
    return this.state;
  }

  // 매분 호출 — 시간 경과 시뮬레이션
  tick(): GameState {
    if (this.state.isDead) return this.state;

    const now = Date.now();
    const deltaMs = now - this.state.lastActionAt;
    const deltaMinutes = deltaMs / 60000;

    // 배고픔 증가
    this.state.hunger = Math.min(100, this.state.hunger + deltaMinutes * 2);

    // 피로 자연 감소 (행동하지 않으면)
    this.state.fatigue = Math.max(0, this.state.fatigue - deltaMinutes * 0.5);

    // 행복도 감소
    this.state.happiness = Math.max(0, this.state.happiness - deltaMinutes * 0.3);

    // 배고픔 > 80이면 행복도 추가 감소
    if (this.state.hunger > 80) {
      this.state.happiness -= deltaMinutes * 1;
    }

    // 배고픔 범위 초과 = 실수 증가
    if (this.state.hunger >= 100) {
      this.state.mistakes += 1;
    }

    // 죽음 조건: 배고픔 100 + 행복도 0
    if (this.state.hunger >= 100 && this.state.happiness <= 0) {
      this.state.isDead = true;
    }

    this.state.age += Math.floor(deltaMinutes);
    this.state.lastActionAt = now;

    // 진화 체크
    this.checkEvolution();

    return this.state;
  }

  private checkEvolution(): void {
    if (this.state.isEvolvingNow) return;

    const nextId = canEvolve(
      this.state.currentDigimon.id,
      this.state.age,
      this.state.trainLevel,
      this.state.happiness,
      this.state.mistakes,
    );

    if (nextId !== null && nextId !== this.state.currentDigimon.id) {
      const nextDigimon = getDigimon(nextId);
      if (nextDigimon) {
        this.state.isEvolvingNow = true;
        this.state.currentDigimon = nextDigimon;
        // 2초 후 진화 완료 표시 제거 (클라이언트에서 처리)
      }
    }
  }

  feed(): GameState {
    this.tick();
    this.state.hunger = Math.max(0, this.state.hunger - 40);
    this.state.weight += 20;
    this.state.lastFedAt = Date.now();
    this.state.lastActionAt = Date.now();
    return this.state;
  }

  play(): GameState {
    this.tick();
    this.state.happiness = Math.min(100, this.state.happiness + 30);
    this.state.fatigue = Math.min(100, this.state.fatigue + 25);
    this.state.hunger = Math.min(100, this.state.hunger + 15);
    this.state.lastPlayedAt = Date.now();
    this.state.lastActionAt = Date.now();
    return this.state;
  }

  train(): GameState {
    this.tick();
    this.state.trainLevel = Math.min(100, this.state.trainLevel + 20);
    this.state.fatigue = Math.min(100, this.state.fatigue + 30);
    this.state.hunger = Math.min(100, this.state.hunger + 10);
    this.state.lastTrainedAt = Date.now();
    this.state.lastActionAt = Date.now();
    return this.state;
  }

  sleep(): GameState {
    this.tick();
    this.state.fatigue = Math.max(0, this.state.fatigue - 50);
    this.state.hunger = Math.min(100, this.state.hunger + 5);
    this.state.lastActionAt = Date.now();
    return this.state;
  }
}

// LocalStorage
export const saveState = (key: string, state: GameState) => {
  localStorage.setItem(key, JSON.stringify(state));
};

export const loadState = (key: string): GameState | null => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
};
