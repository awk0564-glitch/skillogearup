import Link from "next/link";
import ChatPanel from "../components/ChatPanel";
import Leaderboard from "../components/Leaderboard";
import ProgressPanel from "../components/ProgressPanel";
import TypingLab from "../components/TypingLab";

const options = [
  {
    title: "Typing lab",
    description: "Short drills designed to improve speed, accuracy, and confidence.",
    href: "#typing-lab",
  },
  {
    title: "Progress tracker",
    description: "Watch your accuracy and soft skill metrics improve over time.",
    href: "#progress",
  },
  {
    title: "Leaderboard",
    description: "Compare with registered learners and join the top ranks.",
    href: "#leaderboard",
  },
  {
    title: "Coach chat",
    description: "Ask questions and get guided practice advice.",
    href: "#chat",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
        <nav className="mb-10 flex flex-col gap-4 rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/30 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-brand-100">SpeedTyper Academy</p>
            <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">Learn faster typing, better accuracy, and study skills.</h1>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <Link href="/signin" className="rounded-3xl bg-brand-500 px-5 py-3 font-semibold text-white transition hover:bg-brand-400">
              Sign in
            </Link>
            <Link href="/signup" className="rounded-3xl border border-slate-700 px-5 py-3 text-slate-100 transition hover:border-brand-500">
              Create account
            </Link>
            <Link href="/dashboard" className="rounded-3xl border border-slate-700 px-5 py-3 text-slate-100 transition hover:border-brand-500">
              Your dashboard
            </Link>
          </div>
        </nav>

        <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {options.map((option) => (
            <a
              key={option.href}
              href={option.href}
              className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-6 transition hover:border-brand-500"
            >
              <p className="text-sm uppercase tracking-[0.24em] text-brand-100">{option.title}</p>
              <p className="mt-4 text-sm leading-6 text-slate-300">{option.description}</p>
            </a>
          ))}
        </section>

        <div className="space-y-10">
          <div id="typing-lab">
            <TypingLab />
          </div>
          <div id="progress">
            <ProgressPanel />
          </div>
          <div id="leaderboard">
            <Leaderboard />
          </div>
          <div id="chat">
            <ChatPanel />
          </div>
        </div>
      </div>
    </main>
  );
}
