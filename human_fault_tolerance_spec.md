# INTITECH Systems Spec: Human-Fault-Tolerant Software & Behavioral Signal Processing

> **Superseded 2026-12-07.** Split into [`approach/human-fault-tolerance.md`](approach/human-fault-tolerance.md) (doctrine, public) and [`lab/friction-engine.md`](lab/friction-engine.md) (implementation contract, guards, evaluation and deletion criteria). Kept for the full roadmap narrative.

**Author:** Abdulawwal Intisor Mawupego (`intitech.dev`)  
**Scope:** Architectural specification for treating human irrationality as a first-class engineering constraint, paired with a zero-PII client-side friction telemetry engine.  
**Positioning:** Completes the core `intitech.dev` thesis — *"Software for places where the network, the power, the paperwork, and the assumption of a rational user all fail."*

---

## 1. Core Thesis

Traditional software engineering treats the machine as rational and the human as an unreliable I/O device. Databases enforce strict `NOT NULL` schemas at the front door; forms flash red validation errors mid-thought; state machines leak raw distributed-systems enums (`PENDING`, `TIMEOUT`).

In real-world Nigerian and SME environments, paper notebooks beat rigid software because paper never rejects messy reality. A tailor can write `"Aunty Bola (owes 5k - green lace)"` on a name line without getting a `400 Bad Request`.

**The Engineering Shift:**  
Treat human messiness the exact same way we treat 2G packet loss and NEPA power cuts — not as an exception to reject, but as a normal operating condition of the environment.

* **External / Portfolio Framing:** Use **Human-Fault-Tolerant Systems** and **Client-Side Behavioral Signal Processing** (avoid pop-psychology buzzwords like *"Psycho-Logical"* on public recruiter-facing copy; let the math and architecture carry the weight).
* **Dual-Audience Value:**
  * **Foreign Tech Leads / CTOs:** Demonstrates first-principles systems thinking — $O(1)$ online statistics, signal processing, zero-PII telemetry, and forgiving ingestion schemas.
  * **Nigerian Business Owners:** Directly answers their #1 adoption fear (*"Will my staff actually use this, or will they go back to paper?"*).

---

## 2. The Software Approach (Two-Layer Architecture)

Keep the system strictly separated into **Forgiving Architecture** (preventing friction) and **Friction Telemetry** (detecting friction you missed).

### Layer A: Forgiving Architecture (Eventual Validity)
1. **Decouple Capture from Structure:**
   * Never let strict schema validation block a human from saving work under time pressure.
   * Store raw, incomplete, or messy input in a valid first-class `Draft` / `Unstructured` state first (nullable fields or a `raw_payload` / `raw_note` column in SQLite/Postgres).
   * Normalize, infer, or prompt for cleanup asynchronously later when the pressure is off.
2. **Emotional-Safety State Machines:**
   * Map raw technical states to perceived safety states (e.g., optimistic local-first commit `Saved on device • Syncing...` instead of blocking `PENDING` spinners).
   * Enforce idempotency keys on every write so impatient rage-taps never duplicate orders or double-charge payments.
   * Use reversible soft deletes (`deleted_at` + undo window) instead of terrifying permanent deletes.
3. **One Bounded Escape Hatch (No Shape-Shifting UI in v1):**
   * **Hard Rule:** Never auto-hide fields or move buttons around in v1 (spatial memory violation + high blast radius on business data).
   * **Safe Adaptation:** If a user triggers repeated validation failures on the same form, unlock a calm, non-blocking **"Save as Quick Draft"** option so they can commit raw input and move on.
4. **Validation Timing:**
   * Avoid hostile `onChange` red error borders mid-typing ("The Red Border of Shame"). Validate on `onBlur` or `onSubmit`, or highlight valid states calmly.

---

### Layer B: Zero-PII Client-Side Telemetry Engine (`<5 KB`, Zero Dependencies)

Instead of waiting for crash logs (Sentry only catches when the *machine* breaks), run a lightweight, 100% offline signal-processing sensor that measures where the *human* is fighting the software's assumptions.

#### Core Mathematical Primitives (v1)

1. **Interaction Efficiency ($\eta$ — Work vs. Dissipated Heat):**
   $$\eta = \frac{\text{Net Displacement}}{\text{Total Kinetic Effort}}$$
   * *Text Input:* $\eta = \frac{L_{\text{final}}}{K_{\text{total}}}$ (final string length divided by total keydowns including backspaces, deletes, and cursor jumps).
   * *Navigation / Route Flow:* $\eta = \frac{d(S_0, S_g)}{H_{\text{actual}}}$ (shortest graph distance divided by actual screen hops; catches `A → B → A → B` workflow loops).

2. **Signal Separation (Real-World Pause vs. Cognitive Jitter):**
   * *External Interruption (Ignore):* Smooth cadence $\rightarrow$ clean silence (zero pointer, focus, or scroll events — e.g., tailor puts phone down to measure a sleeve) $\rightarrow$ smooth cadence resumes.
   * *Cognitive Friction (Flag):* High-frequency, zero-displacement noise — focus bouncing (`Field A → Field B → Field A`), scroll oscillation over the same region, or pause immediately followed by a backspace burst.

3. **Post-Error Coercion Detection (Surrender Signal):**
   * Never flag raw low-entropy inputs in isolation (legitimate data like `"5000"`, `"11"`, or `"Ada"` has low Shannon entropy).
   * Measure **coercion conditioned on a validation rejection** at $t_0$:
     * Sharp Shannon entropy drop ($H(X) \approx 0$, catching `"0000"`, `"aaaa"`, `"."`).
     * **Sequential / Keyboard-Step Regularity check** (catches `"1234"`, `"asdf"` where raw Shannon entropy is $2.0$ bits — identical to `"John"` — by checking constant character/keyboard-row delta or rapid low-effort submit immediately after error).

4. **Online $O(1)$ Self-Calibration (Welford's Algorithm + Bayesian Cold-Start):**
   * Avoid hardcoded thresholds (`if (latency > 2000ms)`). Track each user's rolling mean ($\mu$) and variance ($\sigma^2$) in $O(1)$ memory (3 floats) and score deviations as a live Z-score:
     $$z = \frac{x - \mu}{\sigma}$$
   * **Cold-Start Prior:** Blend a lightweight population baseline prior during the first few interactions so Session 1 / Minute 1 isn't blind; decay the prior as personal samples accumulate.

5. **Cumulative Friction Memory (Leaky Integrator):**
   $$F(t) = F(t-1) \cdot e^{-\lambda \Delta t} + \text{turbulence}(t)$$
   * Micro-frictions across Screen 1 and Screen 2 charge the user's Friction Potential $F(t)$; smooth interactions and calm time decay it at rate $\lambda$.
   * Explains why a user rage-quits on a technically "fine" Screen 3 by tracing the charge back to earlier screens.

6. **Global vs. Localized Noise Filter (The "Bumpy Keke" Rule):**
   * If efficiency $\eta$ is uniformly poor across *every* component in a session, classify it as environmental noise (bumpy ride, wet/cracked screen, distracted user) and suppress UI alarms.
   * Fire only when turbulence is statistically **localized** to a specific component or workflow step.

7. **Good Friction vs. Bad Friction (Terminal Outcome Pairing):**
   * Never judge energy in a vacuum; pair turbulence with the episode's terminal state (`COMMITTED`, `ABANDONED`, `REVERTED`, `COERCED`):
     * Low $\eta$ + High $z$ + `COMMITTED` on a high-stakes screen (e.g., transfer confirmation) = **Healthy Deliberation**.
     * Low $\eta$ + High $z$ + `ABANDONED` or `COERCED` = **Hostile Logic (Confirmed System Bug)**.

#### Telemetry Payload Contract (Zero PII)
The sensor **never** logs raw text, names, phone numbers, or keystrokes — only math scores and component IDs:
```json
{
  "componentId": "order.phone_input",
  "eta": 0.24,
  "zScore": 2.91,
  "frictionCharge": 0.84,
  "coercionAfterError": true,
  "outcome": "COERCED"
}
```

#### Future / v2 Concepts (Deferred Until Real Traffic Exists)
* **KL-Divergence ($D_{KL}(P_{\text{actual}} \parallel P_{\text{designed}})$):** Requires aggregated population transition matrices.
* **Survival Analysis Hazard Rates ($h(t)$):** Detecting silent avoidance / cognitive paralysis across population sessions.
* **Schmitt-Trigger Hysteresis & Damping:** Only required if/when bounded UI adaptations expand beyond the Draft escape hatch.

---

## 3. The User Approach (Human-Centered Fieldcraft)

### What the User Experiences: *Invisible Elasticity*
* Users must **never** feel surveilled or sense an algorithm reacting to their thumbs.
* No popups saying *"We noticed you're frustrated!"* and no layouts shifting under their fingers.
* The software should simply feel calm, fast, and forgiving — like a paper notebook that never yells at them in red and never loses their work when the network drops.

### How We Build the Instinct: *Fieldwork + Sensor Loop*
1. **Silent Shadowing:** Hand the app to a real user (tailor, lecturer, clerk) and say nothing. Watch where they squint, hesitate, backtrack, or invent workarounds. Math locates *where* the heat is; shadowing reveals *why*.
2. **The "Human Bugs" Changelog:** Maintain a log of real collisions between code assumptions and human behavior (*What the code expected* $\rightarrow$ *What the human actually did* $\rightarrow$ *How the schema/flow was refactored*).
3. **The Ethics Gate (Hard Constraint):**
   * **Aligned (Approve):** Friction or forgiveness that protects the user, reduces anxiety, or helps them finish *their* stated goal.
   * **Dark Pattern (Reject):** Exploiting cognitive bias to trap, guilt, or extract money/attention against the user's interest.

---

## 4. Implementation Roadmap for `intitech.dev`

### Phase 1: Standalone Engine (`<5 KB` JS Module + Tests)
* Build `lab/friction-engine.js` implementing $\eta$, Jitter vs. Silence, Post-Error Coercion (entropy + sequential delta), Welford $O(1)$ Z-score with Bayesian prior, and Leaky Integrator $F(t)$.
* Write deterministic unit tests in `lab/friction-engine.test.mjs` covering false positives (`"5000"`, `"Ada"`, clean pauses, bumpy-road global noise) and true positives (`"0000"`/`"1234"` post-error coercion, focus-bouncing, cumulative rage-quit).

### Phase 2: Lab 02 on `intitech.dev/lab/` — *The Friction Oscilloscope*
* Match the exact Swiss editorial paper aesthetic of `Field Ledger` (`lab/index.html`).
* **Left Panel:** A realistic mini-form (e.g., Tailor Quick Order) with a toggle: `[Cold Logic Mode]` vs. `[Forgiving Ingestion Mode]`.
* **Right Panel:** Real-time oscilloscope plotting $\eta$, $F(t)$ charge, Z-score, and detected coercion/jitter events as the visitor types `"0000"`, mashes backspace, or stuffs `"Aunty Bola 5k"` into the Name box — 100% client-side, zero PII.

### Phase 3: Production Proof (ZikFash / VIIDII)
* Drop the `<5 KB` sensor into ZikFash or VIIDII in observational mode.
* Capture real friction events that Sentry/crash logs missed, ship the schema/workflow refactor, and publish a grounded case study on `intitech.dev`.
