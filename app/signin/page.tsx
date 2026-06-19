"use client";

import { type FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await signIn("credentials", {
      email,
      password,
      callbackUrl: "/",
    });
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-2xl items-center justify-center px-6 py-16">
        <div className="w-full rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-10 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <h1 className="text-4xl font-semibold text-white">Student sign in</h1>
          <p className="mt-4 text-slate-400">Use the demo account to access progress tracking and leaderboard features.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <label className="block text-sm font-medium text-slate-300">
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none ring-2 ring-slate-800 transition focus:ring-brand-500"
                placeholder="student@speedtyper.local"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-300">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950/90 px-4 py-3 text-slate-100 outline-none ring-2 ring-slate-800 transition focus:ring-brand-500"
                placeholder="speed123"
                required
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-400"
            >
              Sign in
            </button>
          </form>

          <div className="mt-6 rounded-3xl bg-slate-950/90 p-4 text-sm text-slate-400">
            <p>Demo login:</p>
            <p>Email: <span className="text-white">student@speedtyper.local</span></p>
            <p>Password: <span className="text-white">speed123</span></p>
          </div>
        </div>
      </div>
    </main>
  );
}
