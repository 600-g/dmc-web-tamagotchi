'use client';

import { useState, useEffect, useRef } from 'react';
import { GameState, GameSimulator, createInitialState, saveState, loadState, Digimon } from '../lib/gameState';

interface TamagotchiGameProps {
  digimons: Digimon[];
}

export default function TamagotchiGame({ digimons }: TamagotchiGameProps) {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [simulator, setSimulator] = useState<GameSimulator | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  // 초기화
  useEffect(() => {
    const saved = loadState('tamagotchi-save');
    const initialState = saved || createInitialState();
    setGameState(initialState);
    setSimulator(new GameSimulator(initialState));
    setIsLoading(false);
  }, []);

  // 1초마다 틱 (실제로는 10초마다 1분 진행)
  useEffect(() => {
    if (!simulator || !gameState) return;

    tickIntervalRef.current = setInterval(() => {
      const updated = simulator.tick();
      setGameState({ ...updated });
      saveState('tamagotchi-save', updated);
    }, 10000); // 10초 = 게임상 1분

    return () => clearInterval(tickIntervalRef.current);
  }, [simulator, gameState]);

  if (isLoading || !gameState || !simulator) {
    return <div className="flex items-center justify-center h-screen">로딩 중...</div>;
  }

  const handleFeed = () => {
    const updated = simulator.feed();
    setGameState({ ...updated });
    saveState('tamagotchi-save', updated);
  };

  const handlePlay = () => {
    const updated = simulator.play();
    setGameState({ ...updated });
    saveState('tamagotchi-save', updated);
  };

  const handleTrain = () => {
    const updated = simulator.train();
    setGameState({ ...updated });
    saveState('tamagotchi-save', updated);
  };

  const handleSleep = () => {
    const updated = simulator.sleep();
    setGameState({ ...updated });
    saveState('tamagotchi-save', updated);
  };

  const handleReset = () => {
    if (confirm('정말로 게임을 초기화하시겠습니까?')) {
      const fresh = createInitialState();
      setGameState(fresh);
      setSimulator(new GameSimulator(fresh));
      saveState('tamagotchi-save', fresh);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        {/* 헤더 */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-purple-600 mb-2">디지몬 생성일지</h1>
          <p className="text-gray-600">
            나이: <span className="font-bold">{gameState.age}분</span>
          </p>
        </div>

        {/* 게임 화면 */}
        <div className="bg-gradient-to-b from-blue-100 to-blue-50 rounded-lg p-6 mb-6 h-64 flex items-center justify-center relative overflow-hidden">
          {gameState.isDead ? (
            <div className="text-center">
              <p className="text-6xl mb-4">💀</p>
              <p className="text-2xl font-bold text-gray-700">게임 오버</p>
              <p className="text-gray-600 mt-2">{gameState.currentDigimon.name}이 떠났습니다...</p>
            </div>
          ) : (
            <div className="text-center relative">
              <p
                className={`text-8xl transition-all duration-500 ${
                  gameState.isEvolvingNow
                    ? 'scale-150 brightness-150 animate-pulse'
                    : 'scale-100 brightness-100'
                }`}
              >
                {gameState.currentDigimon.emoji || '🦖'}
              </p>
              {gameState.isEvolvingNow && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-4xl animate-spin">✨</div>
                </div>
              )}
              <p className="text-2xl font-bold mt-4">{gameState.currentDigimon.name}</p>
              <p className="text-gray-600 text-sm">{gameState.currentDigimon.stage}</p>

              {gameState.isEvolvingNow && (
                <p className="text-sm font-bold text-purple-600 mt-2 animate-bounce">
                  진화 중...
                </p>
              )}
            </div>
          )}
        </div>

        {/* 상태 게이지 */}
        <div className="space-y-3 mb-6">
          <div>
            <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
              <span>배고픔</span>
              <span>{Math.round(gameState.hunger)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-red-500 h-full transition-all"
                style={{ width: `${gameState.hunger}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
              <span>피로</span>
              <span>{Math.round(gameState.fatigue)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-yellow-500 h-full transition-all"
                style={{ width: `${gameState.fatigue}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
              <span>행복도</span>
              <span>{Math.round(gameState.happiness)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-pink-500 h-full transition-all"
                style={{ width: `${gameState.happiness}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm font-semibold text-gray-700 mb-1">
              <span>훈련도</span>
              <span>{Math.round(gameState.trainLevel)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-blue-500 h-full transition-all"
                style={{ width: `${gameState.trainLevel}%` }}
              />
            </div>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <button
            onClick={handleFeed}
            disabled={gameState.isDead}
            className="bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition disabled:cursor-not-allowed"
          >
            🍖 먹이주기
          </button>
          <button
            onClick={handlePlay}
            disabled={gameState.isDead}
            className="bg-pink-500 hover:bg-pink-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition disabled:cursor-not-allowed"
          >
            ⚽ 놀아주기
          </button>
          <button
            onClick={handleTrain}
            disabled={gameState.isDead}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition disabled:cursor-not-allowed"
          >
            🏋️ 훈련
          </button>
          <button
            onClick={handleSleep}
            disabled={gameState.isDead}
            className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-300 text-white font-bold py-3 px-4 rounded-lg transition disabled:cursor-not-allowed"
          >
            😴 수면
          </button>
        </div>

        {/* 초기화 버튼 */}
        <button
          onClick={handleReset}
          className="w-full bg-gray-400 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-lg transition"
        >
          🔄 게임 초기화
        </button>

        {/* 디버그 정보 */}
        <div className="mt-6 text-xs text-gray-500 bg-gray-100 p-3 rounded text-center">
          <p>무게: {gameState.weight}g</p>
          <p>상태: {gameState.isDead ? '사망' : '정상'}</p>
        </div>
      </div>
    </div>
  );
}
