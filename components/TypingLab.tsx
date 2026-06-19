"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";

type Result = {
  wpm: number;
  accuracy: number;
  elapsed: number;
  timestamp: number;
  module: string;
  score: number;
};

const modules = [
  {
    title: "Academic focus",
    description: "Accuracy drills using exam-style and classroom text.",
    difficulty: "Medium",
    passage:
      "Studies show that consistent practice strengthens writing speed, understanding, and academic confidence.",
  },
  {
    title: "Speed sprint",
    description: "Short timed bursts for fast words-per-minute improvement.",
    difficulty: "Easy",
    passage:
      "Fast, focused practice builds muscle memory and helps learners type quickly without losing control.",
  },
  {
    title: "Soft skills flow",
    description: "Rhythm exercises to improve concentration and typing comfort.",
    difficulty: "Medium",
    passage:
      "Strong typing habits support better concentration, stress management, and communication skills in every subject.",
  },
  {
    title: "Challenge mode",
    description: "Maintain accuracy while typing under pressure.",
    difficulty: "Hard",
    passage:
      "Maintaining high accuracy while typing quickly is the best indicator of professional and academic readiness.",
  },
];

function getAccuracy(target: string, value: string) {
  const actual = value.slice(0, target.length);
  let matches = 0;

  for (let i = 0; i < target.length; i += 1) {
    if (actual[i] === target[i]) {
      matches += 1;
    }
  }

  return Math.round((matches / target.length) * 100);
}

function renderPassage(target: string, value: string) {
  return target.split("").map((char, index) => {
    const typedChar = value[index];
    const isTyped = typeof typedChar !== "undefined";
    const correct = isTyped && typedChar === char;

    return (
      <span
        key={index}
        className={
          isTyped
            ? correct
              ? "text-emerald-300"
              : "text-rose-400"
            : "text-slate-500"
        }
      >
        {char}
      </span>
    );
  });
}

export default function TypingLab() {
  const { data: session } = useSession();
  const [moduleIndex, setModuleIndex] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [history, setHistory] = useState<Result[]>([]);
  const [savedRun, setSavedRun] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const selectedModule = modules[moduleIndex];
  const targetText = selectedModule.passage;
  const elapsedMs = startedAt ? (endedAt ?? Date.now()) - startedAt : 0;
  const elapsedSeconds = Math.max(1, Math.round(elapsedMs / 1000));
  const words = userInput.trim() === "" ? 0 : userInput.trim().split(/\s+/).length;
  const accuracy = getAccuracy(targetText, userInput);
  const wpm = Math.round((words / elapsedSeconds) * 60);
  const score = Math.round(Math.min(100, accuracy * 0.7 + Math.min(100, (wpm / 120) * 30)));
  const completed = userInput === targetText;
  const mistakes = Math.max(
    0,
    targetText.length - userInput.split("").reduce((sum, char, index) => (char === targetText[index] ? sum + 1 : sum), 0),
  );

  useEffect(() => {
    if (!completed || !startedAt) {
      return;
    }

    const duplicate = history.some((result) => result.timestamp === startedAt);
    if (duplicate) {
      return;
    }

    setHistory((current) => [
      ...current,
      {
        wpm,
        accuracy,
        elapsed: elapsedSeconds,
        timestamp: startedAt,
        module: selectedModule.title,
        score,
      },
    ]);
  }, [completed, history, startedAt, wpm, accuracy, elapsedSeconds, selectedModule.title]);

  const summary = useMemo(() => {
    if (!history.length) {
      return null;
    }

    return {
      averageWpm: Math.round(history.reduce((sum, result) => sum + result.wpm, 0) / history.length),
      averageAccuracy: Math.round(history.reduce((sum, result) => sum + result.accuracy, 0) / history.length),
    };
  }, [history]);

  useEffect(() => {
    if (!completed || savedRun || !session?.user?.email) {
      return;
    }

    async function saveResult() {
      try {
        const response = await fetch("/api/typing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            wpm,
            accuracy,
            score,
            moduleName: selectedModule.title,
            passage: targetText,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          setSaveMessage(data.error || "Unable to save run.");
          return;
        }

        setSaveMessage("Your run has been saved to your profile.");
      } catch (error) {
        setSaveMessage("Unable to save your run at this time.");
      } finally {
        setSavedRun(true);
      }
    }

    saveResult();
  }, [completed, savedRun, session?.user?.email, wpm, accuracy, score, selectedModule.title, targetText]);

  const handleInput = (value: string) => {
    if (!startedAt && value.length > 0) {
      setStartedAt(Date.now());
    }

    if (!endedAt && value === targetText) {
      setEndedAt(Date.now());
    }

    setUserInput(value);
  };

  const resetTest = () => {
    setModuleIndex((current) => (current + 1) % modules.length);
    setUserInput("");
    setStartedAt(null);
    setEndedAt(null);
    setSavedRun(false);
    setSaveMessage(null);
  };

  return (
    <section className="space-y-8 rounded-[2rem] border border-slate-800/80 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.32em] text-brand-100">Typing lab</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Train through focused practice modules.</h2>
          <p className="mt-3 max-w-2xl text-slate-400">
            Pick a lesson, complete the challenge, and track your speed, accuracy, and soft skill readiness.
          </p>
        </div>
        <div className="rounded-3xl bg-slate-950/90 px-5 py-4 text-center ring-1 ring-slate-800/80">
          <p className="text-sm text-slate-400">Current run</p>
          <p className="mt-2 text-3xl font-semibold text-white">{wpm}</p>
          <p className="text-slate-500">WPM</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.75fr]">
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            {modules.map((module, index) => (
              <button
                key={module.title}
                type="button"
                onClick={() => setModuleIndex(index)}
                className={`rounded-3xl border px-5 py-4 text-left transition ${
                  moduleIndex === index
                    ? "border-brand-500 bg-brand-500/10 text-white"
                    : "border-slate-800/80 bg-slate-950/90 text-slate-300 hover:border-brand-400"
                }`}
              >
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{module.difficulty}</p>
                <h3 className="mt-2 text-lg font-semibold">{module.title}</h3>
                <p className="mt-2 text-slate-400">{module.description}</p>
              </button>
            ))}
          </div>

          <div className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Passage</p>
              <p className="text-sm text-slate-400">Progress {Math.round((userInput.length / targetText.length) * 100)}%</p>
            </div>
            <p className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-3xl bg-slate-900/90 p-6 text-lg leading-8 text-slate-100">
              {renderPassage(targetText, userInput)}
            </p>
          </div>

          <label className="block text-sm font-medium text-slate-200">Type it here</label>
          <textarea
            value={userInput}
            onChange={(event) => handleInput(event.target.value)}
            rows={6}
            className="w-full rounded-3xl border border-slate-800 bg-slate-950/90 p-4 text-slate-100 outline-none ring-2 ring-slate-800 transition focus:ring-brand-500"
            placeholder="Type the full passage exactly as shown above..."
          />
          <div className="flex flex-wrap gap-4 text-sm text-slate-400">
            <span>Accuracy: {accuracy}%</span>
            <span>Time: {elapsedSeconds}s</span>
            <span>Words: {words}</span>
            <span>Mistakes: {mistakes}</span>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Run summary</p>
            <div className="mt-6 space-y-4">
              <div className="rounded-3xl bg-slate-900/90 p-4">
                <p className="text-sm text-slate-400">Module</p>
                <p className="mt-2 text-2xl font-semibold text-white">{selectedModule.title}</p>
              </div>
              <div className="rounded-3xl bg-slate-900/90 p-4">
                <p className="text-sm text-slate-400">Performance score</p>
                <p className="mt-2 text-2xl font-semibold text-white">{score}%</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6">
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Soft skill tips</p>
            <ul className="mt-5 space-y-3 text-slate-300">
              <li className="rounded-2xl bg-slate-900/80 p-3">Focus on posture and breathing to stay relaxed while typing.</li>
              <li className="rounded-2xl bg-slate-900/80 p-3">Aim for consistent progress by practicing short, daily sessions.</li>
              <li className="rounded-2xl bg-slate-900/80 p-3">Review mistakes after each run to learn from errors quickly.</li>
            </ul>
          </div>

          {summary ? (
            <div className="rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6">
              <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Session insight</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-900/90 p-4">
                  <p className="text-sm text-slate-400">Average WPM</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{summary.averageWpm}</p>
                </div>
                <div className="rounded-3xl bg-slate-900/90 p-4">
                  <p className="text-sm text-slate-400">Average accuracy</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{summary.averageAccuracy}%</p>
                </div>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={resetTest}
            className="w-full rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-400"
          >
            Next drill
          </button>
        </aside>
      </div>

      {saveMessage ? (
        <div className="rounded-3xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-slate-100">
          {saveMessage}
        </div>
      ) : null}

      <div className="grid gap-4 rounded-3xl border border-slate-800/80 bg-slate-950/90 p-6 lg:grid-cols-3">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Sessions completed</p>
          <p className="mt-3 text-3xl font-semibold text-white">{history.length}</p>
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Average speed</p>
          <p className="mt-3 text-3xl font-semibold text-white">{summary ? summary.averageWpm : 0} WPM</p>
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Average accuracy</p>
          <p className="mt-3 text-3xl font-semibold text-white">{summary ? summary.averageAccuracy : 0}%</p>
        </div>
      </div>
    </section>
  );
}
