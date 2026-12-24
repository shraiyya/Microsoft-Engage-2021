import { mentors, topics, windows } from "./catalog.mjs";
import { makeAgenda, recommend } from "./match.mjs";
import { aggregate, emptyState, persist, restore, transition } from "./state.mjs";

const select = (id) => document.getElementById(id);
const nav = [...document.querySelectorAll("[data-tab]")];
let storage;
try { storage = window.localStorage; } catch { /* The demo can run in memory. */ }
let state = restore(storage);
let tab = "matches";

function element(tag, text, attributes = {}) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function button(text, action, style = "secondary") {
  const node = element("button", text, { type: "button", class: style });
  node.addEventListener("click", action);
  return node;
}

function toast(message) {
  select("notice").textContent = message;
}

function save(message) {
  if (!persist(storage, state)) toast(message + " Browser storage is unavailable. This change will reset on reload.");
  else toast(message);
}

function navigate(next, focus = true) {
  tab = next;
  for (const item of nav) {
    const active = item.dataset.tab === next;
    select(item.dataset.tab).hidden = !active;
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  if (next === "matches") renderMatches();
  if (next === "plan") renderPlan();
  if (next === "mentor") renderInbox();
  if (next === "program") renderProgram();
  if (focus) select(next).querySelector("h1").focus();
}

function heading(root, title, description) {
  const intro = element("div", undefined, { class: "intro" });
  intro.append(element("h1", title, { tabindex: "-1" }), element("p", description));
  root.replaceChildren(intro);
}

function request(match) {
  if (state.session && ["requested", "confirmed"].includes(state.session.status)) {
    toast("You already have an open request. Manage it in your mentoring plan.");
    navigate("plan");
    return;
  }
  state.session = { mentorId: match.mentor.id, status: "requested", profile: { ...state.profile } };
  state.tasks = match.hits.map((topic) => ({ id: topic.id, done: false }));
  save("Session requested. Switch to Mentor inbox to confirm it in the demo.");
  navigate("plan");
}

function renderMatches() {
  const results = select("results");
  results.replaceChildren();
  const matches = recommend(state.profile);
  select("count").textContent = matches.length === 1 ? "1 match" : matches.length + " matches";

  if (!matches.length) {
    const empty = element("div", undefined, { class: "panel" });
    empty.append(element("h3", "No matching mentors"), element("p", "Try a different time window or describe a specific skill, such as SQL, accessibility, or interview practice."));
    results.append(empty);
  }

  for (const { mentor, score, hits, breakdown, gaps } of matches) {
    const article = element("article", undefined, { class: "match" });
    const row = element("div", undefined, { class: "match-head" });
    const avatar = element("span", mentor.name.split(" ").map((part) => part[0]).join(""), { class: "avatar " + mentor.color, "aria-hidden": "true" });
    const identity = element("div", undefined, { class: "identity" });
    identity.append(element("h3", mentor.name), element("p", mentor.role));
    const rating = element("span", score + " / 100", { class: "fit", "aria-label": score + " of 100 compatibility points" });
    row.append(avatar, identity, rating);

    const details = element("details");
    details.append(element("summary", "How this match was scored"));
    details.append(element("p", "Goal " + breakdown.goal + "/65 · Availability 20/20 · Career stage " + breakdown.stage + "/15"));
    const evidence = hits.flatMap((topic) => topic.evidence);
    details.append(element("p", "Matched terms: " + evidence.join(", ") + "."));
    if (gaps.length) details.append(element("p", "Other goals to cover: " + gaps.join(", ") + "."));

    const tags = element("ul", undefined, { class: "tags", "aria-label": "Matching skills" });
    for (const topic of hits) tags.append(element("li", topic.label));
    const requestButton = button("Request session", () => request({ mentor, hits }));
    requestButton.setAttribute("aria-label", "Request session with " + mentor.name);
    article.append(row, element("p", mentor.bio), tags, details, requestButton);
    results.append(article);
  }
}

function currentMentor(session) {
  return mentors.find((mentor) => mentor.id === session.mentorId);
}

function renderPlan() {
  const root = select("plan");
  heading(root, "My mentoring plan", "Use your session to choose a concrete next step and track it here.");
  const session = state.session;
  if (!session) {
    const empty = element("div", undefined, { class: "panel" });
    empty.append(element("h2", "No session yet"), element("p", "Find a mentor and send your first session request."), button("Find a mentor", () => navigate("matches"), "primary"));
    root.append(empty);
    return;
  }

  const mentor = currentMentor(session);
  const overview = element("div", undefined, { class: "panel" });
  overview.append(element("h2", "Session with " + mentor.name), element("p", windows[session.profile.window] + " · " + session.status), element("p", session.profile.goal));
  if (["requested", "confirmed"].includes(session.status)) {
    overview.append(button("Cancel request", () => {
      state.session = null;
      state.tasks = [];
      save("Session request canceled.");
      navigate("plan");
    }));
  } else overview.append(button("Find another mentor", () => navigate("matches")));
  root.append(overview);
  if (session.status === "declined") return;

  const taskTopics = state.tasks.map((task) => topics.find((topic) => topic.id === task.id));
  const agenda = element("div", undefined, { class: "panel" });
  const agendaList = element("ol", undefined, { class: "agenda" });
  for (const item of makeAgenda(session.profile.goal, taskTopics)) {
    const row = element("li");
    row.append(element("span", item.duration), element("strong", item.title), element("p", item.text));
    agendaList.append(row);
  }
  agenda.append(element("h2", "30-minute session agenda"), agendaList);
  root.append(agenda);

  const roadmap = element("div", undefined, { class: "panel roadmap" });
  const progress = element("p", "", { "aria-live": "polite" });
  const updateProgress = () => { progress.textContent = state.tasks.filter((t) => t.done).length + " of " + state.tasks.length + " steps complete"; };
  roadmap.append(element("h2", "Learning roadmap"), progress);
  for (const task of state.tasks) {
    const topic = topics.find((item) => item.id === task.id);
    const row = element("div", undefined, { class: "task" });
    const check = element("input", undefined, { type: "checkbox" });
    check.checked = task.done;
    check.addEventListener("change", () => {
      task.done = check.checked;
      save("Progress saved.");
      updateProgress();
    });
    const label = element("label");
    label.append(check, element("span", topic.milestone));
    row.append(label, element("a", "Learning resource", { href: topic.resource, target: "_blank", rel: "noopener noreferrer" }));
    roadmap.append(row);
  }
  updateProgress();
  root.append(roadmap);
}

function renderInbox() {
  const root = select("mentor");
  heading(root, "Mentor inbox", "Review incoming requests and decide which sessions you can take.");
  const session = state.session;
  const panel = element("div", undefined, { class: "panel" });
  root.append(panel);
  if (!session) {
    panel.append(element("h2", "No session requests"), element("p", "Request a session from the student view to try the mentor workflow."));
    return;
  }
  const mentor = currentMentor(session);
  panel.append(element("h2", mentor.name), element("p", windows[session.profile.window] + " · " + session.status), element("p", session.profile.goal));
  function act(next) {
    const updated = transition(state.session, "mentor", next);
    if (!updated) return;
    state.session = updated;
    save("Session " + next + ". View the student's plan for the agenda and roadmap.");
    navigate(tab);
  }
  const actions = element("div", undefined, { class: "actions" });
  if (session.status === "requested") {
    actions.append(button("Confirm session", () => act("confirmed"), "primary"), button("Decline", () => act("declined")));
  } else if (session.status === "confirmed") actions.append(button("Mark complete", () => act("completed"), "primary"));
  panel.append(actions, button("View mentoring plan", () => navigate("plan")));
}

function renderProgram() {
  const root = select("program");
  heading(root, "Program overview", "See how a fictional cohort is moving through mentorship. Counts under five are hidden.");
  const counts = aggregate({ Requested: 14, Confirmed: 11, Completed: 7, Declined: 3 });
  const chart = element("div", undefined, { class: "panel chart" });
  chart.append(element("h2", "Example cohort activity"), element("p", "Synthetic counts for illustration. Student notes and names stay out of this view."));
  for (const [label, count] of Object.entries(counts)) {
    const row = element("div", undefined, { class: "chart-row" });
    row.append(element("span", label));
    if (count === null) row.append(element("span", "Hidden", { class: "hidden-count" }));
    else row.append(element("meter", undefined, { min: 0, max: 14, value: count, "aria-label": label }), element("span", String(count)));
    chart.append(row);
  }
  root.append(chart);
}

function reflectProfile() {
  for (const key of ["goal", "stage", "window"]) select(key).value = state.profile[key];
}
select("matches").querySelector("h1").tabIndex = -1;
for (const item of nav) item.addEventListener("click", () => { toast(""); navigate(item.dataset.tab); });
select("profile").addEventListener("submit", (event) => {
  event.preventDefault();
  const goal = select("goal").value.trim();
  if (goal.length < 8) {
    toast("Enter at least eight characters describing your goal.");
    select("goal").focus();
    return;
  }
  state.profile = { goal, stage: select("stage").value, window: select("window").value };
  save("Mentor matches updated.");
  renderMatches();
});
select("reset").addEventListener("click", () => {
  if (state.session && !window.confirm("Reset your session request and roadmap on this device?")) return;
  state = emptyState();
  reflectProfile();
  save("Demo reset to the example goal.");
  navigate("matches");
});
reflectProfile();
navigate("matches", false);
