"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { AGE_BANDS, AGE_BAND_LABEL, GRADES, LEVELS, STYLES, TONES, type LearnPathId } from "@/lib/types";

const SUBJECTS = ["Math", "Reading", "Writing", "Science", "History", "Geography", "Art", "Music", "Foreign language", "Coding"];
const LEVEL_LABEL: Record<(typeof LEVELS)[number], string> = { new: "Brand new", some: "Knows a little", comfortable: "Comfortable" };

type Values = Record<string, string | string[]>;

const INITIAL: Record<LearnPathId, Values> = {
  homeschooling: { learnerName: "", grade: "3", subjects: ["Math", "Reading"], daysPerWeek: "4", minutesPerDay: "120", standards: "", notes: "" },
  general: { learnerName: "", ageBand: "elementary", topic: "", goal: "", level: "new", styles: ["stories", "quizzes"], tone: "playful", sessionsPerWeek: "3", minutesPerSession: "20" },
  tutoring: { learnerName: "", grade: "8", subject: "", topic: "", struggle: "", deadline: "" },
};

const NUMERIC = ["daysPerWeek", "minutesPerDay", "sessionsPerWeek", "minutesPerSession"];

export function SetupForm({ path }: { path: LearnPathId }) {
  const router = useRouter();
  const [v, setV] = useState<Values>(INITIAL[path]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setV((s) => ({ ...s, [k]: e.target.value }));
  const toggle = (k: string, item: string) =>
    setV((s) => {
      const list = s[k] as string[];
      return { ...s, [k]: list.includes(item) ? list.filter((x) => x !== item) : [...list, item] };
    });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, NUMERIC.includes(k) ? Number(x) : x]));
    try {
      const j = await api<{ id: string }>("/api/journeys", { method: "POST", body: JSON.stringify({ path, ...body }) });
      router.push(`/journeys/${j.id}`);
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  }

  const text = (k: string, label: string, placeholder = "", required = false) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} className="input" required={required} placeholder={placeholder} value={v[k] as string} onChange={set(k)} />
    </div>
  );
  const number = (k: string, label: string, min: number, max: number) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <input id={k} type="number" className="input" min={min} max={max} required value={v[k] as string} onChange={set(k)} />
    </div>
  );
  const select = (k: string, label: string, options: readonly string[], labels?: Record<string, string>) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <select id={k} className="input" value={v[k] as string} onChange={set(k)}>
        {options.map((o) => <option key={o} value={o}>{labels?.[o] ?? o}</option>)}
      </select>
    </div>
  );
  const chips = (k: string, legend: string, options: readonly string[]) => (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = (v[k] as string[]).includes(o);
          return (
            <button key={o} type="button" aria-pressed={on} onClick={() => toggle(k, o)}
              className="learn-chip">
              {o}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
  const area = (k: string, label: string, placeholder: string) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <textarea id={k} className="input min-h-20" placeholder={placeholder} value={v[k] as string} onChange={set(k)} />
    </div>
  );
  const gradeLabels = Object.fromEntries(GRADES.map((g) => [g, /^\d+$/.test(g) ? `Grade ${g}` : g === "K" ? "Kindergarten" : g]));

  return (
    <form onSubmit={submit} className="mt-4 space-y-5">
      {path === "homeschooling" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("learnerName", "Learner's name", "Ada", true)}
            {select("grade", "Grade", GRADES, gradeLabels)}
          </div>
          {chips("subjects", "Subjects this term", SUBJECTS)}
          <div className="grid gap-4 sm:grid-cols-2">
            {number("daysPerWeek", "School days a week", 1, 7)}
            {number("minutesPerDay", "Minutes a day", 10, 480)}
          </div>
          {text("standards", "Standards or curriculum to follow (optional)", "e.g. your state's standards, or a curriculum you already use")}
          {area("notes", "Anything else the guide should know (optional)", "Loves animals, reads above grade level, needs short breaks...")}
        </>
      )}

      {path === "general" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("learnerName", "Learner's name", "Sam", true)}
            {select("ageBand", "Age", AGE_BANDS, AGE_BAND_LABEL)}
          </div>
          {text("topic", "What to learn", "Astronomy, fractions, the Roman Empire, watercolor...", true)}
          {area("goal", "What does success look like? (optional)", "Can name the planets and explain why we have seasons")}
          <div className="grid gap-4 sm:grid-cols-2">
            {select("level", "Starting level", LEVELS, LEVEL_LABEL)}
            {select("tone", "Tone", TONES, { playful: "Playful", plain: "Plain", rigorous: "Rigorous" })}
          </div>
          {chips("styles", "Ways to learn", STYLES)}
          <div className="grid gap-4 sm:grid-cols-2">
            {number("sessionsPerWeek", "Sessions a week", 1, 14)}
            {number("minutesPerSession", "Minutes a session", 5, 240)}
          </div>
        </>
      )}

      {path === "tutoring" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("learnerName", "Learner's name", "Ben", true)}
            {select("grade", "Grade", GRADES, gradeLabels)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("subject", "Subject", "Math", true)}
            {text("topic", "Topic", "Solving linear equations", true)}
          </div>
          {area("struggle", "What's tripping things up? (optional)", "Loses track when there are variables on both sides")}
          <div>
            <label className="label" htmlFor="deadline">Test or due date (optional)</label>
            <input id="deadline" type="date" className="input" value={v.deadline as string} onChange={set("deadline")} />
          </div>
        </>
      )}

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={busy}>{busy ? "Saving..." : "Save and continue"}</button>
        <span className="text-xs text-stone-400">Saving uses no AI and costs nothing.</span>
      </div>
    </form>
  );
}
