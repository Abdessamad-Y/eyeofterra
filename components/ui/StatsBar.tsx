'use client';

import { useEffect, useState } from 'react';
import { REFRESH_INTERVAL_MS } from '@/lib/constants';

interface Props {
  flightCount: number;
  lastUpdated: number | null;
  isRefreshing: boolean;
}

export default function StatsBar({ flightCount, lastUpdated, isRefreshing }: Props) {
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL_MS / 1000);

  useEffect(() => {
    setCountdown(REFRESH_INTERVAL_MS / 1000);
    const id = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [lastUpdated]);

  return (
    <header className="absolute top-0 left-0 right-0 h-14 flex items-center justify-between px-6 pointer-events-none z-10" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, transparent 100%)' }}>
      {/* Brand */}
      <div className="flex items-center gap-3">
        <span className="text-white font-bold text-lg tracking-tight select-none">
          Eye of Terra
        </span>
        <span className="hidden sm:inline text-xs text-gray-500 select-none">
          Live air traffic
        </span>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-5 text-sm">
        <div className="flex items-center gap-2 text-gray-300">
          <span
            className={`w-2 h-2 rounded-full ${
              isRefreshing ? 'bg-yellow-400 animate-ping' : 'bg-green-400'
            }`}
          />
          <span className="font-mono tabular-nums">
            {flightCount.toLocaleString()} aircraft
          </span>
        </div>

        {lastUpdated && !isRefreshing && (
          <span className="hidden md:inline text-xs text-gray-500 font-mono tabular-nums">
            Refresh in {countdown}s
          </span>
        )}
        {isRefreshing && (
          <span className="hidden md:inline text-xs text-yellow-400 font-mono">
            Updating…
          </span>
        )}
      </div>
    </header>
  );
}
