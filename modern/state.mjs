import { mentors, topics, windows } from "./catalog.mjs";
import { stages } from "./match.mjs";

export const startProfile = { goal: "I want to build a RAG project and practice for an interview.", stage: "student", window: "evenings" };
const storageKey = "mentorhub.workspace";
export const emptyState = () => ({ version: 2, profile: { ...startProfile }, session: null, tasks: [] });

function validProfile(value) {
  return value && typeof value.goal === "string" && value.goal.trim().length >= 8 && value.goal.length <= 320 &&
    Object.hasOwn(stages, value.stage) && Object.hasOwn(windows, value.window);
}

export function restore(storage) {
  try {
    const value = JSON.parse(storage.getItem(storageKey));
    if (!value || ![1, 2].includes(value.version) || !validProfile(value.profile)) return emptyState();
    if (value.version === 1) return { ...emptyState(), profile: value.profile };
    const session = value.session;
    const validSession = session && mentors.some((mentor) => mentor.id === session.mentorId) && validProfile(session.profile) &&
      ["requested", "confirmed", "declined", "completed"].includes(session.status);
    const tasks = Array.isArray(value.tasks)
      ? value.tasks.filter((task) => task && topics.some((topic) => topic.id === task.id) && typeof task.done === "boolean")
      : [];
    return { version: 2, profile: value.profile, session: validSession ? session : null, tasks };
  } catch {
    return emptyState();
  }
}

export function persist(storage, state) {
  try {
    storage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function transition(session, role, next) {
  if (!session) return null;
  const allowed = role === "mentor" && ((session.status === "requested" && ["confirmed", "declined"].includes(next)) ||
    (session.status === "confirmed" && next === "completed"));
  return allowed ? { ...session, status: next } : null;
}

export function aggregate(counts, minimum = 5) {
  return Object.fromEntries(Object.entries(counts).map(([name, count]) => [name, count < minimum ? null : count]));
}
