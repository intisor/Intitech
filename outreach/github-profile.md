# GitHub audit and cleanup

Checked with `gh` on 2026-12-07.

## What is there

- 56 public repositories, 28 followers, 68 following
- Profile bio: "I am an Innovative ASP.NET C# developer with a strong background in building dynamic and responsive web applications. Proficient in C#, ASP.NET, and MySQL"
- Profile README repo `intisor/intisor` exists, created 2026-12-06, 2 KB
- Strong public repos: `clip-to-file`, `wireframe`, `qr-label-sheet`, `woo-price-index`, `politeness`, `logical-day`, `wa-format`, `smallurl`, `MultiThread`
- Flagship products `ZikFash`, `VIIDII` and `ChatLasso` are private
- Several public repos have joke descriptions: `AmsaAPI` ("never mind"), `IdeyClass` ("i was in the class tho"), `IntiLedge` ("no play man"), `StachRadar` ("searching..."), `GetContext` ("just help with context")

## The problem a visitor sees

Someone opens `github.com/intisor` from a DM. They see 56 repos, a generic bio, and a pile of small utilities. The products you actually want to be paid for are not visible. That is the gap to close before you send 2,000 messages.

You do not need to make the production code public. You need the profile to point at the work.

## 1. Replace the bio

Paste this:

> .NET developer in Akure, Nigeria. I build offline-first systems. Open to remote junior roles. intitech.dev

It names the stack, the level, the place and the site. The current bio reads like a 2022 CV headline.

The `gh` token on this machine does not have the `user` scope, so the bio has to be pasted by hand. GitHub Settings, then Profile.

## 2. Pin six repos

Pin these in this order:

1. `Intitech` · the portfolio and case studies
2. `clip-to-file` · practical .NET 10 tool with a clear README
3. `wireframe` · protocol and telemetry depth
4. `qr-label-sheet` · print-exact output, useful to a business
5. `smallurl` · a complete C# web app
6. `MultiThread` · C# fundamentals

Pinning has no API, so this is also a manual step in the browser. If you want a seventh, use `politeness` or `logical-day`. They are small, sharp and zero-dependency.

## 3. The profile README

`github-readme.md` holds the current version, and it is already published at `github.com/intisor`. Push future edits to `intisor/intisor/README.md` from the repo or with:

```bash
gh api repos/intisor/intisor/contents/README.md -X PUT \
  -f message="Update the profile README" \
  -f content="$(base64 -w0 outreach/github-readme.md)" \
  -f sha="$(gh api repos/intisor/intisor/contents/README.md --jq .sha)"
```

The README leads with the remote junior role, then proves it with two live products and six small open source tools. Do not lead with the client offer there. A recruiter is not your buyer.

## 4. Fix the public descriptions

These are the ones a visitor can see. Change the joke lines or archive the repo.

| Repo | Current | Change to |
|---|---|---|
| `AmsaAPI` | never mind | Reporting API with role-scoped approvals and an append-only audit trail |
| `IdeyClass` | i was in the class tho | Lecture capture and note generation for a live class |
| `GetContext` | just help with context | Context helper for AI coding sessions |
| `AgSimEngine` | trying out something for AgTech | Simulation engine for agricultural scenarios |
| `IntiLedge` | no play man | Archive it, or describe the actual experiment |
| `StachRadar` | searching... | Archive it, or describe the actual search tool |
| `Code-Snippets` | giving back to the community, i guess | Small C# and .NET snippets I reuse |

## 5. The one real fix

Pick one flagship and make a public companion repo:

- a ZikFash demo with the measurement rig, a README, and screenshots
- an offline-first Blazor starter with SQLite WAL, a sync queue and a written trade-off note
- a VIIDII attendance demo with the token rotation explained

The production code can stay private. The companion repo is the proof that the architecture is real, and it gives a tech lead something to read.

## 6. What to send in a DM

- Business owner: `intitech.dev/paperless.html`
- Developer, recruiter or agency: `intitech.dev/work/` plus `github.com/intisor`
- Do not send the GitHub link to a tailor. Send the paperless page.

## Order of work

1. Bio and profile README. Ten minutes.
2. Pin six repos. Five minutes.
3. Fix the seven descriptions. Fifteen minutes.
4. Archive the dead public repos. Twenty minutes.
5. Build one public companion repo. One weekend.

Do steps 1 to 3 before the first 100 DMs. Do step 5 before you pitch a technical client or a remote role.
