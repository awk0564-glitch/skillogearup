"use client";

import { useEffect, useState } from "react";

type LeaderboardEntry = {
  position: number;
  name: string;
  wpm: number;
  accuracy: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [yourRank, setYourRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        const response = await fetch("/api/leaderboard");
        const data = await response.json();

        if (data?.leaderboard) {
          setLeaderboard(data.leaderboard);
        }

        if (typeof data?.yourRank === "number") {
          setYourRank(data.yourRank);
        }
      } catch (error) {
        console.warn("Leaderboard API failed", error);
      } finally {
        setLoading(false);
      }
    }

    loadLeaderboard();
  }, []);

  const badges = (position: number) => {
    if (position === 1) return "🏆";
    if (position === 2) return "🥈";
    if (position === 3) return "🥉";
    return "";
  };

  return (
    <section className="space-y-6 rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-brand-100">Leaderboard</p>
          <h2 className="mt-4 text-3xl font-semibold text-white">Top registered learners</h2>
          <p className="mt-3 max-w-2xl text-slate-400">
            Compare your learning progress with fellow students and compete for the top spots.
          </p>
        </div>
        <div className="rounded-3xl bg-slate-950/90 px-5 py-4 text-center ring-1 ring-slate-800/80">
          <p className="text-sm text-slate-400">Your rank</p>
          <p className="mt-2 text-3xl font-semibold text-white">
            {loading ? "..." : yourRank ? `#${yourRank}` : "Sign in"}
          </p>
          <p className="text-slate-500">on the board</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-950/90">
        <div className="grid grid-cols-4 gap-4 border-b border-slate-800/80 px-6 py-4 text-left text-sm uppercase tracking-[0.24em] text-slate-500">
          <span>Rank</span>
          <span>Name</span>
          <span>WPM</span>
          <span>Accuracy</span>
        </div>
        <div className="divide-y divide-slate-800/70">
          {leaderboard.map((user) => (
            <div key={user.position} className="grid grid-cols-4 gap-4 px-6 py-4 text-sm text-slate-200">
              <span className="font-semibold text-brand-100">
                {badges(user.position)} #{user.position}
              </span>
              <span>{user.name}</span>
              <span>{user.wpm}</span>
              <span>{user.accuracy}%</span>
            </div>
          ))}
        </div>
      </div>

      {!loading && leaderboard.length === 0 ? (
        <p className="text-slate-400">Leaderboard is empty. Complete a drill to appear on the board.</p>
      ) : null}
    </section>
  );
}
