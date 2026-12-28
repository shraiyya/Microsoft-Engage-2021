# MentorHub

[Open the live demo](https://shraiyya.github.io/Portfolio/demos/mentorhub/)

MentorHub helps students compare mentors, plan a first session, and turn advice into an achievable next step. The 2026 demo runs without an account or API key.

- [Original Microsoft Engage 2021 project and screenshots](./ORIGINAL_2021.md)
- [Technical case study and repository audit](./modern/CASE_STUDY.md)

## Try the demo

With Python 3.10 or newer installed, run this command from the repository root.

```sh
python3 -m http.server 8010 --bind 127.0.0.1 --directory modern
```

Open [localhost](http://127.0.0.1:8010/).

1. Edit the example goal. Search by career stage and availability.
2. Compare mentor fit and expand a result to see contributing terms and unsupported goals.
3. Request a session and open Mentor inbox to confirm it.
4. Go to My mentoring plan. Review the agenda, open a learning resource, and check off a step.
5. Open Program overview to inspect synthetic cohort activity and small-count suppression.

The app has student, mentor, and program views within the same local demo. Switching views illustrates these workflows. It does not grant server permissions.

![MentorHub desktop match results](modern/docs/desktop.png)

[View the mobile layout](modern/docs/mobile.png)

## Run the checks

Use Node.js 22 or newer. The core unit tests and evaluation require no packages.

```sh
node --test modern/test/unit.test.mjs
node modern/test/evaluation.mjs
```

## Matching results

The 24 synthetic examples include 22 supported goals and two unrelated requests. The concept-based ranker reached **20/22 top-1 matches**, compared with **10/22** for the exact-token baseline. Mean reciprocal rank at three was **0.909 vs 0.659**. The ranker abstained on both unrelated requests. The baseline abstained on neither.

These are regression results on a small, authored fixture. They do not estimate real mentorship outcomes or performance on an independent holdout. Indirect language about keyboard access and sourcing passages remains a failure case.

## Hosting and privacy

Serve the contents of `modern/` over HTTP, or copy the six app files to any approved static host. The app makes no network requests beyond its files until the visitor follows an external learning or repository link. The workspace stores one goal, one session and roadmap progress in browser storage. Reset demo clears those values back to the example. No personal data is required.

## Credits

Shreya Pawaskar created the original MentorHub for Microsoft Engage in 2021. The 2026 demo is an AI-assisted modernization. The historical Django app, commits, screenshots, and original [MIT license and notice](LICENSE) are retained.

## Security maintenance update

See [SECURITY.md](SECURITY.md) for the dependency migration, local checks, changed authentication behavior, and deployment requirements. Historical credentials require provider-side revocation.
