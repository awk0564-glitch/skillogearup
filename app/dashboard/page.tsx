import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "../../lib/auth";
import { prisma } from "../../lib/prisma";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-6 py-16">
          <div className="w-full rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-10 text-center shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
            <h1 className="text-4xl font-semibold text-white">Student dashboard</h1>
            <p className="mt-4 text-slate-400">Sign in to view your progress, leaderboard rank, and typing training plans.</p>
            <Link href="/signin" className="mt-8 inline-flex rounded-3xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-400">
              Sign in now
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      progress: { orderBy: { createdAt: "desc" }, take: 5 },
      entries: { orderBy: { wpm: "desc" }, take: 5 },
    },
  });

  const recentProgress = user?.progress ?? [];
  const recentEntries = user?.entries ?? [];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-8">
        <header className="mb-10 rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-10 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <p className="text-sm uppercase tracking-[0.32em] text-brand-100">Student dashboard</p>
          <h1 className="mt-4 text-4xl font-semibold text-white">Welcome back, {user?.name ?? session.user.name}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">
            Review your latest training sessions, progress updates, and leaderboard performance all in one place.
          </p>
        </header>

        <div className="grid gap-8 xl:grid-cols-[1.4fr_0.9fr]">
          <section className="space-y-6 rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
            <h2 className="text-2xl font-semibold text-white">Recent progress</h2>
            <div className="space-y-4">
              {recentProgress.length ? (
                recentProgress.map((progress) => (
                  <div key={progress.id} className="rounded-3xl border border-slate-800/70 bg-slate-950/90 p-5">
                    <p className="text-sm text-slate-400">Recorded {new Date(progress.createdAt).toLocaleDateString()}</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-3xl bg-slate-900/90 p-4">
                        <p className="text-sm text-slate-400">Speed</p>
                        <p className="mt-2 text-3xl font-semibold text-white">{progress.wpm} WPM</p>
                      </div>
                      <div className="rounded-3xl bg-slate-900/90 p-4">
                        <p className="text-sm text-slate-400">Accuracy</p>
                        <p className="mt-2 text-3xl font-semibold text-white">{progress.accuracy}%</p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-300">Soft skill rating: {progress.score}%</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-400">No progress data found yet. Complete a drill to start tracking your performance.</p>
              )}
            </div>
          </section>

          <aside className="space-y-6 rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
            <div className="rounded-3xl bg-slate-950/90 p-6">
              <p className="text-sm uppercase tracking-[0.25em] text-brand-100">Profile</p>
              <p className="mt-4 text-xl font-semibold text-white">{user?.name}</p>
              <p className="mt-2 text-sm text-slate-400">{user?.email}</p>
            </div>
            <div className="rounded-3xl bg-slate-950/90 p-6">
              <p className="text-sm uppercase tracking-[0.25em] text-brand-100">Recent leaderboard entries</p>
              {recentEntries.length ? (
                <ul className="mt-4 space-y-3 text-slate-300">
                  {recentEntries.map((entry) => (
                    <li key={entry.id} className="rounded-2xl bg-slate-900/80 p-4">
                      <p className="text-sm text-slate-400">{new Date(entry.createdAt).toLocaleDateString()}</p>
                      <p className="mt-1 text-lg font-semibold text-white">{entry.wpm} WPM • {entry.accuracy}% accuracy</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-slate-400">Complete a drill to appear on the leaderboard.</p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
