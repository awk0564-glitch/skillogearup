"use client";

import { useEffect, useState } from "react";

type ProgressState = {
  accuracy: number;
  softSkillScore: number;
  progressRate: number;
  academicGrowth: number;
  lastUpdated: string;
};

function MetricCard({
  label,
  value,
  description,
}: {
  label: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-white">{value}%</p>
        </div>
        <div className="rounded-2xl bg-brand-500/20 px-3 py-2 text-sm text-brand-100">Live</div>
      </div>
      <p className="mt-5 text-sm leading-6 text-slate-400">{description}</p>
    </div>
  );
}

export default function ProgressPanel() {
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProgress() {
      try {
        const response = await fetch("/api/progress");
        const data = await response.json();
        setProgress(data.progress);
      } catch (error) {
        console.warn("Failed to load progress metrics", error);
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, []);

  const metrics = progress
    ? [
        {
          label: "Typing accuracy",
          value: progress.accuracy,
          description: "Academic accuracy for drills and tests.",
        },
        {
          label: "Soft skills score",
          value: progress.softSkillScore,
          description: "Concentration, speed management, and practice consistency.",
        },
        {
          label: "Progress rate",
          value: progress.progressRate,
          description: "Monthly growth in typing performance and completion.",
        },
      ]
    : [];

  return (
    <section className="space-y-6 rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
      <div>
        <p className="text-sm uppercase tracking-[0.25em] text-brand-100">Progress</p>
        <h2 className="mt-4 text-3xl font-semibold text-white">Track academic and typing progress</h2>
        <p className="mt-3 max-w-2xl text-slate-400">
          Monitor performance across accuracy, learning habits, and ongoing improvement.
        </p>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6 text-slate-400">Loading progress metrics…</div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-3">
            {metrics.map((metric) => (
              <MetricCard key={metric.label} label={metric.label} value={metric.value} description={metric.description} />
            ))}
          </div>
          <div className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Dashboard insight</p>
            <p className="mt-4 text-slate-300">
              {progress
                ? `Last updated ${new Date(progress.lastUpdated).toLocaleDateString()}. Keep training daily to preserve progress and academic confidence.`
                : "No progress data available yet. Sign in and complete a drill to start tracking your metrics."}
            </p>
          </div>
        </>
      )}
    </section>
  );
}
