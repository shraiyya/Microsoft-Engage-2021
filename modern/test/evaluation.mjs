import assert from "node:assert/strict";
import { baseline, recommend } from "../match.mjs";

// Human-authored synthetic cases. Expected matches are reviewed against mentor biographies,
// schedule, and participant stage. Cases form a regression suite and are domain-aligned.
export const cases = [
  ["Review my RAG portfolio prototype", "student", "evenings", ["maya"]],
  ["Prep for a behavioral hiring loop", "switcher", "evenings", ["jo"]],
  ["Work on a server for a volunteer group", "early", "weekdays", ["dev"]],
  ["Improve keyboard accessibility in a web app", "student", "weekdays", ["avery"]],
  ["Connect a dashboard to cohort metrics", "early", "evenings", ["sam"]],
  ["Microservices for ML model evaluation", "early", "weekends", ["iman"]],
  ["Figure out what I want after a career change", "switcher", "weekends", ["jo", "lena"]],
  ["Design a database and SQL reporting pipeline", "early", "weekends", ["sofia"]],
  ["Get feedback on CSS and an internship portfolio", "student", "evenings", ["lena"]],
  ["Try a whiteboard mock session", "early", "weekends", ["dev", "jo"]],
  ["Build an API for cloud model retrieval", "switcher", "weekends", ["iman"]],
  ["Learn Tableau and data storytelling", "student", "weekdays", ["sam"]],
  ["Pivot into software without a formal background", "switcher", "weekends", ["jo", "lena"]],
  ["Practice React web development", "student", "weekdays", ["avery"]],
  ["Improve my CV for engineering roles", "switcher", "weekends", ["jo", "lena"]],
  ["LLM and MLOps project feedback", "early", "weekends", ["iman"]],
  ["Career planning and networking for a student", "student", "evenings", ["lena", "sam"]],
  ["Build a private REST API", "switcher", "weekdays", ["dev"]],
  ["Practice UX accessibility for a case study", "switcher", "evenings", ["lena"]],
  ["Run experiments for product decisions", "early", "weekdays", ["sam"]],
  // Known gaps. The phrase vocabulary misses these related expressions.
  ["Make a website usable without a mouse", "student", "weekdays", ["avery"]],
  ["Build a pipeline that surfaces source passages", "early", "weekends", ["iman"]],
  // Out of scope. The product should abstain.
  ["Find a tutor for classical piano", "student", "weekdays", []],
  ["Find a baker who can teach sourdough", "early", "weekends", []],
];

function evaluate(model) {
  let hits = 0;
  let reciprocal = 0;
  let abstentions = 0;
  let answerable = 0;
  for (const [goal, stage, window, expected] of cases) {
    const actual = model({ goal, stage, window }).map((candidate) => candidate.mentor.id);
    if (!expected.length) {
      if (!actual.length) abstentions++;
      continue;
    }
    answerable++;
    const rank = actual.findIndex((id) => expected.includes(id));
    if (rank === 0) hits++;
    if (rank !== -1 && rank < 3) reciprocal += 1 / (rank + 1);
  }
  return { answerable, hits, mrrAt3: Math.round(1000 * reciprocal / answerable) / 1000, correctAbstentions: abstentions };
}
const exact = evaluate(baseline);
const matcher = evaluate(recommend);
console.table({ "Exact role and skill tokens": exact, "Concept and constraint ranking": matcher });
assert.ok(matcher.hits > exact.hits);
assert.equal(matcher.correctAbstentions, 2);
