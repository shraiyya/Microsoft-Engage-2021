# MentorHub technical case study

Matching students with the wrong mentor costs both people time. Career stage matters, but so does whether a mentor can meet and review the work the student wants to improve. MentorHub combines explainable recommendations with a specific next action.

## Product research

- [Mentor Collective documents match surveys](https://help.mentorcollective.org/hc/en-us/articles/15282451295127-Understanding-Matching-Surveys-Participant-Reported-Data) that capture participants’ needs and preferences. This demo uses a shorter goal form, explicit schedule compatibility, and student choice.
- [NACE career readiness competencies](https://www.naceweb.org/career-readiness/competencies/career-readiness-defined/) informed an emphasis on applied projects, reflection, and career development. Roadmap steps ask the student to produce an artifact instead of only consuming content.
- [Cal State San Marcos mentor program guidelines](https://www.csusm.edu/coba/signature-programs/mentor/docs/mentor_program_guidelines_july2019.pdf) recommend setting realistic goals early. The agenda starts with one shared outcome and ends with a checkable task.

## Architecture

```mermaid
flowchart LR
  Profile[Goal, career stage, time window] --> Concepts[Concept and phrase lookup]
  Catalog[Fictional mentor catalog] --> Constraints[Schedule filter]
  Concepts --> Rank[Weighted ranker]
  Constraints --> Rank
  Rank --> Explain[Fit points, terms, missing skills]
  Explain --> Session[Request and confirmation]
  Session --> Agenda[Agenda and roadmap]
  Session --> Local[(Browser workspace v2)]
  Agenda --> Local
  Synthetic[Synthetic cohort counts] --> Suppress[Small-count suppression]
  Suppress --> Program[Program overview]
```

The recommendation code maps whole words and phrases onto a reviewable set of six concepts. It then ranks compatible mentors with 65 points for goal coverage, 20 for availability, and 15 for career stage. Missing skills remain visible. The result is a ranking score. It does not estimate the probability that a mentorship will succeed.

A template builds a timeboxed agenda from the leading skill and the saved goal. The goal is displayed separately. The agenda and roadmap require human confirmation and can be discussed without a generative model. All recommendations and resource links work offline after the app files have loaded. Resource links lead to third-party pages.

The app has no runtime dependencies. Static hosting keeps inference and infrastructure costs at zero for the demo. A curated vocabulary makes decisions reproducible and cheap to inspect. It has weaker recall than an embedding model for unfamiliar phrasing. A later experiment should compare a locally executed embedding model against independently labeled mentor matches, then measure performance and latency.

## Module contracts

| Module | Contract |
| --- | --- |
| `recommend(profile, catalog?)` | Accepts a goal, career stage, and availability window. Returns scored mentors with point breakdowns, matched phrases, and missed concepts. |
| `makeAgenda(goal, concepts)` | Returns three activities with titles, time budgets, and instructions. |
| `transition(session, role, next)` | Returns a new session on a valid transition, or null. The local demo permits mentor confirmation, decline, and completion. |
| `aggregate(counts, minimum?)` | Defaults to suppressing counts below five. It returns null for hidden values. |
| `restore(storage)` | Reads browser state. Migrates a v1 profile to v2 and falls back to an example for invalid data. |

Browser storage v2 contains `profile{goal,stage,window}`, optional `session{mentorId,status,profile}`, and `tasks[]{id,done}`. The browser validates bounded text and recognized enum values before ranking. Invalid saved mentor, profile, or task records are dropped. Browser storage failure leaves the workflow usable until reload.

There is no HTTP API, backend database, secret, account, or environment variable in the demo. For a shared deployment, move workflow state behind authenticated endpoints and enforce roles and cohort ownership on every request. Add abuse limits, server-side schema validation, and an auditable data retention policy. Small-count suppression alone is insufficient across arbitrary filtered queries.

## Evaluation and failure cases

Run `node modern/test/evaluation.mjs`. The exact-token baseline uses word overlap with the mentor role and skill labels. Both approaches apply the same availability filter. Ties use alphabetical mentor names. Two queries intentionally exceed the supported domain.

Top-1 accuracy is the fraction of answerable cases where the first result is in the expected set. MRR@3 rewards an acceptable result higher in the first three positions. Report abstention separately. There are no real participant records, usage metrics, or inference results from hosted models.

## Historical implementation audit

The original app used Django templates, role groups, SQLite, appointment records, and PDF reports. The read-only audit covered the original history, default `main` branch, requirements, migrations, views, role registration, and license. Git history attributed 23 commits to Shreya through `0c55a8b`. The MIT license carries the original notice for Sumit Kumar.

The Django 3.0.5 and Gunicorn 19.9.0 versions are outdated. The legacy application contains public admin registration, widespread CSRF exemptions, and email configuration in settings. Its original startup instructions also rely on dependency installation and generated migrations. This modernization serves the static directory alone. Do not use the historical stack for a public deployment without a security and dependency upgrade.

## Release notes

- **2026 demo**. Added concept matching, fit explanations, student and mentor workflows, agenda, progress, cohort view, evaluation suite, and GitHub Actions verification.
- **2021 release**. See the preserved historical README and repository commits for the original work.
