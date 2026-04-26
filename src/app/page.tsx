'use client';

import { useEffect, useState } from 'react';
import TamagotchiGame from '../components/TamagotchiGame';

export default function Home() {
  const [digimons, setDigimons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/dmc_game_data.json')
      .then((res) => res.json())
      .then((data) => {
        setDigimons(data.games?.dmc1?.digimons || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('데이터 로드 실패:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500">
        <div className="bg-white rounded-lg p-8 shadow-2xl">
          <p className="text-2xl font-bold text-purple-600">게임 로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <main>
      <TamagotchiGame digimons={digimons} />
    </main>
  );
}
