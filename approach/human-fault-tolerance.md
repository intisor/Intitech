# Human-Fault Tolerant Systems

**Doctrine.** Software for places where the network, the power, the paperwork, and the assumption of a rational user all fail.

**Artifact.** [`lab/friction-engine.js`](../lab/friction-engine.js): two detection rules, 16 assertions of its own alongside the Field Ledger suite, 1,677 bytes minified and 877 bytes gzipped. Run `cd lab && npm test`. Try it at [`/lab/friction/`](../lab/friction/index.html): one field, one verdict, nothing sent.

---

## The claim

Traditional software treats the machine as rational and the human as an unreliable I/O device. Schemas reject at the front door, forms flash red mid-thought, and state machines leak the words `PENDING` and `TIMEOUT` into a shop in Festac.

Paper wins against that software for one reason: paper never rejects messy reality. A tailor writes `"Aunty Bola (owes 5k - green lace)"` on a name line and the notebook accepts it.

So treat human messiness the way you already treat 2G packet loss and a power cut, as a normal operating condition, not an exception to reject. That is the whole thesis. Everything below is how it gets built and, more importantly, how it gets measured without turning into surveillance.

---

## Three invariants

These are not aspirations. A build that breaks one of them is not this system.

1. **Nothing leaves the device in v1.** The sensor computes in memory and returns numbers. No transport, no endpoint, no cookie, no storage. Close the tab and the measurements are gone.
2. **Zero write authority.** Instrumentation observes; it never gates a submit, reorders a field, moves a button, or changes a schema. A human-authored rule may act on what the sensor sees. The sensor itself acts on nothing. This is what keeps it from becoming a hidden controller.
3. **Keystrokes counted, never captured.** The engine has no parameter for the rejected value, no keystroke buffer, and no prior text. It receives the current value, counts characters, and returns numbers. Privacy here is structural: there is nothing to retain because nothing else is ever passed in.

Invariant 3 is why [`privacy.html`](../privacy.html) can keep saying *no telemetry* while a friction sensor exists. Nothing is transmitted. The claim is literal.

---

## Layer A: forgiving architecture

Prevention. Ship this first; a sensor cannot fix a hostile form.

- **Capture before structure.** Save messy input in a valid `Draft` state (nullable fields or a `raw_note` column) and normalize later when the pressure is off. Never let strict validation block a save under time pressure.
- **States a person can read.** `Saved on device · syncing` instead of a blocking spinner. Map every technical enum to a sentence that says whether the work is safe.
- **Idempotency on every write.** Impatient rage-taps must not duplicate an order or double-charge a payment.
- **Reversible deletes.** `deleted_at` and an undo window, not a permanent confirmation dialog.
- **Validation on blur or submit.** Never red borders while someone is mid-word. The red border of shame is a design choice, and it is the wrong one.
- **One bounded escape hatch.** If the same form rejects repeatedly, unlock a calm *Save as quick draft* so the person can commit raw input and leave. One hatch, fixed position, always available once earned.
- **No shape-shifting UI in v1.** Do not auto-hide fields or move controls. Spatial memory is a feature, and a layout that rearranges itself under a thumb is a bug that business data pays for.

The existing Field Ledger drill ([`lab/`](../lab/index.html)) already proves the hardest half of this: commit locally, queue the delta, replay idempotently, survive the link and the power.

---

## Layer B: friction instrumentation

Detection, for the friction Layer A missed. Deliberately small.

Crash logs catch the machine breaking. They cannot catch a user who is fighting the software's assumptions and silently losing. So measure the one thing that separates *a careful person* from *a person who gave up*.

### What shipped: post-error coercion

A field rejects an answer, and the value submitted next is `"0000"`, `"1234"`, or `"asdf"`. That is surrender, not correction.

The hard part is that low entropy alone proves nothing. `"5000"` is a real amount and `"0000"` is a real amount, and `"John"` has exactly the same 2 bits of per-symbol entropy as `"1234"`. The rejected string cannot help either. Keeping it would mean keeping text. What separates the two cases is not the value, it is the **rejection at t0**.

So the engine is inert until a rejection is reported. After one, two structural rules fire:

| Signal | Test | Catches |
|---|---|---|
| `flat-repeat` | per-symbol entropy < 0.1 bits, length ≥ 3 | `0000`, `aaaa`, `....`, `111` |
| `step-sequence` | constant non-zero code-point delta, or a single-row keyboard walk, length ≥ 3 | `1234`, `9876`, `1357`, `asdf`, `qwer`, `qwerty` |

Both rules prefer false negatives. A missed surrender costs one bad form. A false *this user is frustrated* label costs trust and can justify a UI change nobody asked for. When in doubt, the engine says `CLEAN`.

### What is deliberately deferred

Each of these needs data or a guard that does not exist yet. Shipping them early would mean shipping a hypothesis dressed as a measurement.

- **Efficiency (η = final length / keydowns).** Correct in principle, wrong on a real phone: predictive keyboards insert words without keydowns (η > 1), paste and autofill divide by zero, and IME composition fires nothing until it resolves. It needs a paste/voice/autofill exclusion class first.
- **Rapid-retry detection.** "Fixed the typo in one second" and "gave up in one second" are the same timing signature. It needs the edit history the engine deliberately refuses to hold.
- **Online self-calibration (Welford, Bayesian prior).** Welford is an arithmetic running variance; a leaky integrator is exponential. They are different estimators, and blending them needs a decision about which one owns the baseline. A z-score over four keystrokes is noise regardless. Gate on a minimum sample count before any of it ships.
- **Cumulative friction memory, KL divergence, survival hazard rates.** All need traffic. Until real sessions exist, a prior invented today is a guess with a formula stapled to it.

The rule from the approach doctrine still holds: every number gets a method and a date, or it gets labelled a target.

---

## What the user feels

Nothing. *Invisible elasticity.*

No popup that says the software noticed they were frustrated. No layout shifting under a thumb. No score to optimise. The app should feel like paper that never yells and never loses the page, except that when something is genuinely broken, somebody measured it and fixed the schema instead of blaming the user.

---

## The ethics gate

Any behaviour informed by friction data passes one question: does it help the person finish **their own** stated goal?

- **Approve:** forgiving ingestion, calmer validation, reversible deletes, an escape hatch that preserves work.
- **Reject:** exploiting hesitation to upsell, guilt copy, hiding the cost until the last screen, or treating confusion as a conversion lever.

A friction sensor can be pointed at either. This document exists so that the direction is written down before the temptation is.

---

## What this does not claim

- It does not claim 1 of 6 primitives is 6 of 6. Coercion detection shipped; efficiency, interruption separation, cumulative charge, self-calibration and environmental-noise filtering are targets.
- It does not claim population statistics. There is no traffic yet and no prior worth publishing.
- It does not claim the sensor finds bugs. It locates heat. Fieldwork explains it. The refactor is still human work.
- It does not claim a case study until a real friction event drives a real schema change. That is the next milestone, and it is labelled as one.

---

**Next.** A real friction event that drives a real schema change. The sensor is live at [`/lab/friction/`](../lab/friction/index.html) (one field, one readout, one verdict), and the evaluation plan that turns it from a demo into evidence is in [`lab/friction-engine.md`](../lab/friction-engine.md). Until that plan runs, this is a working instrument, not a result.
