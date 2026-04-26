/**
 * DMC1 공식 진화 트리
 * humulos.com 차트 기반
 */

export interface EvolutionRoute {
  from: number;
  to: number;
  label: string;
}

export const DMC1_ROSTER = [
  { id: 0, name: 'Botamon', stage: 'Egg', emoji: '🥚' },
  { id: 1, name: 'Koromon', stage: 'Baby I', emoji: '🐣' },
  { id: 2, name: 'Agumon', stage: 'Baby II', emoji: '🦖' },
  { id: 3, name: 'Betamon', stage: 'Baby II', emoji: '🐟' },
  { id: 4, name: 'Greymon', stage: 'Child', emoji: '🦕' },
  { id: 5, name: 'Devimon', stage: 'Child', emoji: '😈' },
  { id: 6, name: 'Airdramon', stage: 'Child', emoji: '🦅' },
  { id: 7, name: 'Numemon', stage: 'Child', emoji: '🤢' },
  { id: 8, name: 'Tyranomon', stage: 'Child', emoji: '🦖' },
  { id: 9, name: 'Meramon', stage: 'Child', emoji: '🔥' },
  { id: 10, name: 'Seadramon', stage: 'Child', emoji: '🌊' },
  { id: 11, name: 'MetalGreymon', stage: 'Adult', emoji: '🤖' },
  { id: 12, name: 'Monzaemon', stage: 'Adult', emoji: '🧸' },
  { id: 13, name: 'Mamemon', stage: 'Adult', emoji: '🦣' },
  { id: 14, name: 'BlitzGreymon', stage: 'Perfect', emoji: '⚡' },
  { id: 15, name: 'ShinMonzaemon', stage: 'Perfect', emoji: '👑' },
  { id: 16, name: 'BanchoMamemon', stage: 'Perfect', emoji: '💪' },
  { id: 17, name: 'OmegamonAlter-S', stage: 'Ultimate', emoji: '🐲' },
];

// 진화 경로 (ROM 조건 기반 단순화)
export const EVOLUTION_ROUTES: EvolutionRoute[] = [
  // 알 → 유아기 (자동, 게임 시작)
  { from: 0, to: 1, label: 'Botamon → Koromon' },

  // 유아기 → 유년기 (15분, 실수횟수)
  { from: 1, to: 2, label: 'Koromon → Agumon (실수<3)' },
  { from: 1, to: 3, label: 'Koromon → Betamon (실수≥3)' },

  // 유년기 → 성장기 (훈련도)
  { from: 2, to: 4, label: 'Agumon → Greymon (훈련도≥50)' },
  { from: 2, to: 5, label: 'Agumon → Devimon (훈련도<50)' },
  { from: 2, to: 8, label: 'Agumon → Tyranomon (행복도<30)' },

  { from: 3, to: 9, label: 'Betamon → Meramon (훈련도≥50)' },
  { from: 3, to: 10, label: 'Betamon → Seadramon (훈련도<50)' },
  { from: 3, to: 7, label: 'Betamon → Numemon (행복도<30)' },

  // 성장기 → 성숙기 (전투 승리 15회 이상, 승률 80% 이상)
  // 단순화: 훈련도 75 이상
  { from: 4, to: 11, label: 'Greymon → MetalGreymon' },
  { from: 5, to: 11, label: 'Devimon → MetalGreymon' },
  { from: 6, to: 11, label: 'Airdramon → MetalGreymon' },
  { from: 8, to: 12, label: 'Tyranomon → Monzaemon' },
  { from: 9, to: 13, label: 'Meramon → Mamemon' },
  { from: 10, to: 13, label: 'Seadramon → Mamemon' },
  { from: 7, to: 12, label: 'Numemon → Monzaemon' },

  // 성숙기 → 완전체 (훈련도 100, 행복도 75)
  { from: 11, to: 14, label: 'MetalGreymon → BlitzGreymon' },
  { from: 12, to: 15, label: 'Monzaemon → ShinMonzaemon' },
  { from: 13, to: 16, label: 'Mamemon → BanchoMamemon' },
];

/**
 * 진화 조건 검사
 */
export function canEvolve(
  currentDigimonId: number,
  age: number,
  trainLevel: number,
  happiness: number,
  mistakes: number,
): number | null {
  // 최소 나이 조건
  const ageMinutes = age;

  for (const route of EVOLUTION_ROUTES) {
    if (route.from !== currentDigimonId) continue;

    // 유아기 → 유년기 (15분, 실수횟수)
    if (route.from === 1) {
      if (ageMinutes >= 15) {
        if (route.to === 2 && mistakes < 3) return route.to;
        if (route.to === 3 && mistakes >= 3) return route.to;
      }
    }

    // 유년기 → 성장기 (훈련도 + 행복도)
    if ([2, 3].includes(route.from)) {
      if (ageMinutes >= 30) {
        if (trainLevel >= 50 && route.label.includes('≥50')) return route.to;
        if (trainLevel < 50 && route.label.includes('<50')) return route.to;
        if (happiness < 30 && route.label.includes('행복도<30')) return route.to;
      }
    }

    // 성장기 → 성숙기 (훈련도 75)
    if ([4, 5, 6, 7, 8, 9, 10].includes(route.from)) {
      if (ageMinutes >= 60 && trainLevel >= 75) {
        return route.to;
      }
    }

    // 성숙기 → 완전체 (훈련도 100 + 행복도 75)
    if ([11, 12, 13].includes(route.from)) {
      if (ageMinutes >= 120 && trainLevel >= 100 && happiness >= 75) {
        return route.to;
      }
    }
  }

  return null;
}

export function getDigimon(id: number) {
  return DMC1_ROSTER.find((d) => d.id === id);
}
