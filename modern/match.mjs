import { mentors, topics, windows } from "./catalog.mjs";

const clean = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
export const stages = { student: "Student", early: "Early career", switcher: "Career switcher" };

export function understand(goal) {
  const input = " " + clean(goal) + " ";
  return topics
    .map((topic) => ({ ...topic, evidence: topic.terms.filter((term) => input.includes(" " + term + " ")) }))
    .filter((topic) => topic.evidence.length)
    .sort((a, b) => b.evidence.length - a.evidence.length);
}

// Recommendation points measure the stated criteria, not a probability of success.
export function recommend(profile, catalog = mentors) {
  if (!Object.hasOwn(stages, profile.stage) || !Object.hasOwn(windows, profile.window)) return [];
  const detected = understand(profile.goal);
  if (!detected.length) return [];
  const totalEvidence = detected.reduce((sum, topic) => sum + topic.evidence.length, 0);
  return catalog
    .filter((mentor) => mentor.availability.includes(profile.window))
    .flatMap((mentor) => {
      const hits = detected.filter((topic) => mentor.topics.includes(topic.id));
      if (!hits.length) return [];
      const evidence = hits.reduce((sum, topic) => sum + topic.evidence.length, 0);
      const breakdown = { goal: Math.round(65 * evidence / totalEvidence), availability: 20, stage: mentor.stages.includes(profile.stage) ? 15 : 0 };
      return [{
        mentor,
        score: Object.values(breakdown).reduce((a, b) => a + b, 0),
        breakdown,
        hits,
        gaps: detected.filter((topic) => !mentor.topics.includes(topic.id)).map((topic) => topic.label),
      }];
    })
    .sort((a, b) => b.score - a.score || a.mentor.name.localeCompare(b.mentor.name, "en"));
}

export function baseline(profile, catalog = mentors) {
  const terms = new Set(clean(profile.goal).split(" ").filter(Boolean));
  return catalog.filter((mentor) => mentor.availability.includes(profile.window))
    .map((mentor) => {
      const labels = mentor.topics.map((id) => topics.find((topic) => topic.id === id).label);
      const words = new Set(clean([mentor.role, ...labels].join(" ")).split(" "));
      return { mentor, score: [...words].filter((word) => terms.has(word)).length };
    })
    .sort((a, b) => b.score - a.score || a.mentor.name.localeCompare(b.mentor.name, "en"));
}

export function makeAgenda(goal, hits) {
  return [
    { duration: "5 min", title: "Choose one outcome", text: "Read the student’s goal and agree on what would make this session useful." },
    { duration: "15 min", title: "Work through an example", text: hits[0] ? hits[0].milestone + "." : "Review one artifact and offer specific feedback." },
    { duration: "10 min", title: "Commit to a next step", text: "Decide what to try this week and how you will check progress next time." },
  ];
}
