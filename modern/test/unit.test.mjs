import assert from "node:assert/strict";
import test from "node:test";
import { recommend, understand, makeAgenda } from "../match.mjs";
import { aggregate, persist, restore, emptyState, transition } from "../state.mjs";

test("known aliases identify concepts without substring collisions", () => {
  assert.equal(understand("RAG plus LLM")[0].id, "ml");
  assert.equal(understand("fragile wall").length, 0);
});

test("matching filters by availability and exposes weighted reasons", () => {
  const [result] = recommend({ goal: "Build an LLM", stage: "student", window: "evenings" });
  assert.equal(result.mentor.id, "maya");
  assert.equal(result.score, 100);
  assert.deepEqual(result.breakdown, { goal: 65, availability: 20, stage: 15 });
  assert.equal(recommend({ goal: "Build an LLM", stage: "student", window: "holidays" }).length, 0);
});

test("multi-goal recommendations expose coverage gaps", () => {
  const [result] = recommend({ goal: "Build an LLM and a Tableau dashboard", stage: "student", window: "evenings" });
  assert.equal(result.gaps.length, 1);
  assert.ok(result.score < 100);
});

test("agenda has three timeboxed steps", () => {
  assert.deepEqual(makeAgenda("goal", []).map((item) => item.duration), ["5 min", "15 min", "10 min"]);
});

test("sessions require the mentor role and a valid transition", () => {
  const requested = { status: "requested" };
  assert.equal(transition(requested, "student", "confirmed"), null);
  assert.equal(transition(requested, "mentor", "completed"), null);
  const confirmed = transition(requested, "mentor", "confirmed");
  assert.equal(transition(confirmed, "mentor", "completed").status, "completed");
  assert.equal(requested.status, "requested");
});

test("small cohorts are suppressed", () => {
  assert.deepEqual(aggregate({ completed: 4, requested: 5 }), { completed: null, requested: 5 });
});

test("browser-state round trip, v1 migration and invalid state recovery", () => {
  let value;
  const storage = { getItem: () => value, setItem: (_, next) => { value = next; } };
  const state = emptyState();
  assert.ok(persist(storage, state));
  assert.deepEqual(restore(storage), state);
  value = JSON.stringify({ ...state, version: 1, tasks: [{ id: "ml", done: true }] });
  assert.equal(restore(storage).version, 2);
  assert.equal(restore(storage).tasks.length, 0);
  value = "{";
  assert.deepEqual(restore(storage), state);
  assert.equal(persist(null, state), false);
});

test("an invalid stored mentor or topic is discarded independently", () => {
  const state = { ...emptyState(), session: { mentorId: "gone" }, tasks: [{ id: "fake", done: true }] };
  const restored = restore({ getItem: () => JSON.stringify(state) });
  assert.equal(restored.session, null);
  assert.equal(restored.tasks.length, 0);
});
