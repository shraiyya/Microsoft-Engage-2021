export const topics = [
  { id: "ml", label: "Applied AI", terms: ["machine learning", "rag", "language model", "llm", "applied ai", "mlops", "model evaluation", "prompt", "retrieval"], milestone: "Build a small evaluation set for one AI feature", resource: "https://developers.google.com/machine-learning/crash-course" },
  { id: "backend", label: "Backend", terms: ["backend", "api", "server", "system design", "distributed", "database", "microservices", "services"], milestone: "Write and review the contract for one API endpoint", resource: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction" },
  { id: "frontend", label: "Frontend", terms: ["frontend", "front end", "react", "javascript", "css", "ux", "accessibility", "web app"], milestone: "Ship one keyboard-accessible interface flow", resource: "https://developer.mozilla.org/en-US/docs/Learn_web_development" },
  { id: "analytics", label: "Data analytics", terms: ["data analytics", "sql", "dashboard", "tableau", "analyst", "experiments", "data storytelling", "statistics"], milestone: "Use a small dataset to answer one business question", resource: "https://www.khanacademy.org/computing/computer-programming/sql" },
  { id: "interviews", label: "Interview practice", terms: ["interview", "practice", "mock", "whiteboard", "leetcode", "behavioral", "hiring loop"], milestone: "Complete a mock interview and document two improvements", resource: "https://www.careeronestop.org/JobSearch/Interview/interview-and-negotiate.aspx" },
  { id: "career", label: "Career planning", terms: ["resume", "cv", "career", "internship", "networking", "job search", "pivot", "career change"], milestone: "Write a short role shortlist and pick one evidence gap", resource: "https://www.naceweb.org/career-readiness/competencies/career-readiness-defined/" },
];

export const windows = {
  weekdays: "Weekday mornings",
  evenings: "Weekday evenings",
  weekends: "Weekends",
};

export const mentors = [
  { id: "maya", name: "Maya Chen", role: "Applied AI engineer", topics: ["ml", "interviews"], availability: ["weekdays", "evenings"], stages: ["student", "early"], color: "sand", bio: "Build and evaluate a small retrieval or language model project together." },
  { id: "dev", name: "Dev Shah", role: "Backend engineer", topics: ["backend", "interviews"], availability: ["weekdays", "weekends"], stages: ["early", "switcher"], color: "lavender", bio: "Review an API design, reason about tradeoffs, or practice a technical interview." },
  { id: "lena", name: "Lena Brooks", role: "Design engineer", topics: ["frontend", "career"], availability: ["evenings", "weekends"], stages: ["student", "switcher"], color: "green", bio: "Turn an interface idea into an accessible portfolio project and clear case study." },
  { id: "sam", name: "Sam Okafor", role: "Product analytics lead", topics: ["analytics", "career"], availability: ["weekdays", "evenings"], stages: ["student", "early"], color: "blue", bio: "Use SQL and experiments to explain a decision and present your reasoning." },
  { id: "jo", name: "Jo Rivera", role: "Engineering career coach", topics: ["career", "interviews"], availability: ["evenings", "weekends"], stages: ["early", "switcher"], color: "pink", bio: "Shape a job search around the work you want and rehearse a realistic hiring loop." },
  { id: "iman", name: "Iman Haddad", role: "ML platform engineer", topics: ["ml", "backend"], availability: ["weekends"], stages: ["early", "switcher"], color: "green", bio: "Design a reliable service around an ML prototype, with practical deployment checks." },
  { id: "avery", name: "Avery Cole", role: "Frontend engineer", topics: ["frontend", "interviews"], availability: ["weekdays"], stages: ["student", "early"], color: "sand", bio: "Improve your React project, accessibility checks, or front-end interview skills." },
  { id: "sofia", name: "Sofia Ruiz", role: "Data engineer", topics: ["analytics", "backend"], availability: ["weekends"], stages: ["early", "switcher"], color: "lavender", bio: "Plan a repeatable data pipeline and identify where quality checks belong." },
];
