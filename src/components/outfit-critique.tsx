"use client";

import { useState } from "react";
import { PhotoInput } from "@/components/photo-input";
import { CloseIcon } from "@/components/icons";

type Critique = {
  score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
};

function fileToBase64(file: File): Promise<{ data: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const [, data] = result.split(",");
      resolve({ data, mediaType: file.type });
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function OutfitCritique() {
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [critique, setCritique] = useState<Critique | null>(null);
  const [resetKey, setResetKey] = useState(0);

  function handleFileSelected(selected: File | null) {
    setFile(selected);
    setCritique(null);
    setError(null);
  }

  function reset() {
    setFile(null);
    setCritique(null);
    setError(null);
    setResetKey((k) => k + 1);
  }

  async function submit() {
    if (!file || pending) return;
    setPending(true);
    setError(null);

    try {
      const { data, mediaType } = await fileToBase64(file);
      const res = await fetch("/api/critique/outfit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: data, mediaType }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "Something went wrong.");
        return;
      }

      setCritique(json.critique as Critique);
    } catch {
      setError("Could not reach the critique service. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-4">
      <PhotoInput key={resetKey} onFileSelected={handleFileSelected} />

      <button
        onClick={submit}
        disabled={!file || pending}
        className="w-full rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
      >
        {pending ? "Critiquing…" : "Get critique"}
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {critique && (
        <div className="relative space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none">
          <button
            onClick={reset}
            aria-label="Dismiss"
            className="absolute right-3 top-3 text-stone-400 transition-colors hover:text-stone-900 dark:text-stone-600 dark:hover:text-white"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
          <div className="flex items-center justify-between pr-6">
            <span className="text-sm font-medium text-stone-900 dark:text-white">Score</span>
            <span className="text-lg font-bold text-amber-500">
              {critique.score}/10
            </span>
          </div>
          <p className="text-sm text-stone-700 dark:text-stone-300">{critique.summary}</p>
          <div>
            <p className="mb-1 text-xs font-medium text-emerald-400">
              Strengths
            </p>
            <ul className="list-inside list-disc space-y-0.5 text-sm text-stone-600 dark:text-stone-400">
              {critique.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-amber-400">
              Improvements
            </p>
            <ul className="list-inside list-disc space-y-0.5 text-sm text-stone-600 dark:text-stone-400">
              {critique.improvements.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
