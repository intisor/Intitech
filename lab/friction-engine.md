# Friction engine: implementation contract

**Status:** v1 shipped 2026-12-07. Coercion detection only. The other five primitives in the doctrine are targets, listed at the end with the reason each is blocked.

**Files:** [`friction-engine.js`](friction-engine.js) · [`friction-engine.test.mjs`](friction-engine.test.mjs) · `npm test` from `lab/`.

**Size, measured:** 5,914 B source · 2,408 B gzipped · 1,677 B minified · **877 B minified and gzipped**. Method: `npx esbuild friction-engine.js --minify --format=esm`, then gzip level 9 on the output. No dependencies, no imports.

---

## 1. Scope

One pure function. It answers a single question about one field submission: *did this person just give up?*

It does not measure speed, effort, focus, scrolling or sessions. It does not read, store or transmit text. It has no clock and no randomness, so the same input always returns the same report.

```
detectCoercion({ value, rejections }) → { coerced, verdict, reasons, features }
```

| Parameter | Type | Meaning |
|---|---|---|
| `value` | `string` | The value being submitted now. Read, counted, discarded. Never returned. |
| `rejections` | `number` | Validation rejections for this field in this episode. `0` means the engine will not score. |

| Field | Type | Meaning |
|---|---|---|
| `coerced` | `boolean` | Primary flag. |
| `verdict` | `"COERCED" \| "CLEAN"` | Terminal vocabulary used by the wider spec. |
| `reasons` | `string[]` | Why. See §3. |
| `features` | `{length, entropyBits, step, stepKind}` | The numbers the verdict came from, so a caller can show them. |

**There is no parameter for the rejected value, the keystrokes, or the field's history.** Keeping text is not forbidden by policy here; it is impossible by signature.

---

## 2. The rule that makes it defensible

Low entropy is not evidence. `"5000"` is an amount. `"0000"` is an amount. `"John"` and `"1234"` both score exactly 2 bits per symbol.

The only thing separating them is that the field **rejected an answer first**. So `rejections > 0` is the gate, and it is the first branch in the function. `rejections = 0` returns `CLEAN` before any rule runs, for every value including `"0000"`.

A test asserts exactly that flip: the same `"0000"` is `CLEAN` with zero rejections and `COERCED` after one.

---

## 3. Rules

| `reasons` value | Verdict | Condition |
|---|---|---|
| `not-after-rejection` | CLEAN | `rejections` is absent, zero, negative or `NaN`. |
| `too-short` | CLEAN | Fewer than 3 code points. Two-character values (`"11"`, `"5k"`) are legitimate data. |
| `flat-repeat` | COERCED | Per-symbol Shannon entropy below 0.1 bits. Catches `0000`, `aaaa`, `....`, `111`. |
| `step-sequence` | COERCED | Constant non-zero code-point delta (`1234`, `9876`, `1357`, `abcd`) or a constant walk along one QWERTY row (`asdf`, `qwer`, `zxcv`, `qwerty`). |
| `no-pattern` | CLEAN | Post-rejection, long enough, but neither structural rule held. |

`flat-repeat` and `step-sequence` can both fire; the report lists every signal.

Entropy is computed over code points with `Array.from`, so emoji and other surrogate pairs count as one symbol. Keyboard walks require every character to map onto the same physical row; cross-row diagonals (`qaz`) are not a walk.

### Bias

v1 is tuned to under-report. A missed surrender costs one bad form. A false *this user is frustrated* label costs trust, and, worse, can justify a UI change nobody asked for. When the rules are silent, the verdict is `CLEAN`.

---

## 4. Guards at the call site

The engine cannot see these. The caller must.

- **Assistive input.** Screen reader, switch access and voice control can produce repeated or patterned strings for reasons that are not surrender. Do not invoke the engine on text entered through those paths. v1 scores structure, not timing, but structure is exactly what switch access generates.
- **Paste and autofill.** Ignore submissions whose value was inserted by paste or autofill. Not because they are coercive, but because they are not typed and the surrounding episode is not comparable.
- **Interruption.** On `document.visibilityState` returning to visible, drop the event. A phone call in the middle of a form looks like silence followed by correction, and the engine has no way to tell that from friction.
- **Domains where the pattern is valid.** Post code, dates and serial numbers can contain step-like values. Let the caller whitelist field types it does not want scored.
- **Minimum sample count.** One event is one event. Do not compute rates or aggregates below 20 episodes; report the raw verdicts until then.

---

## 5. Test matrix

`npm test` runs 16 assertions for this engine plus the 12 Field Ledger assertions.

**Must stay CLEAN after a rejection:** `5000`, `1000`, `2020`, `0099`, `500`, `Ade`, `Ada`, `John`, `24`, `11`, `Aunty Bola 5k`, `08012345678`, `chest 44, sleeve 25`, `2026-12-07`, `A5`.

**Must be COERCED after a rejection:** `0000`, `aaaa`, `....`, `111`, `1111`, `----`, `00000000`, `1234`, `123`, `9876`, `1357`, `abcd`, `asdf`, `qwer`, `zxcv`, `qwerty`, `😀😀😀`, `١٢٣٤`.

**Invariants:** the same value flips only on `rejections`; two characters are never flagged; the report's keys are fixed; its JSON contains none of the input text; the same input returns a deep-equal report.

---

## 6. Evaluation plan

The engine is not proven until its verdicts are compared to a human label. That comparison is the artifact that makes this engineering instead of numerology.

1. **Collect 20 shadowed sessions.** Sit with a real user (tailor, clerk, lecturer) and say nothing. Log `detectCoercion` verdicts locally. Record ground truth by hand: was that a correction or a surrender? A surrender is an answer the person had already been told was wrong, resubmitted to escape the error.
2. **Compute precision and recall.** Precision: of the `COERCED` verdicts, how many were true surrenders. Recall: of the true surrenders, how many were flagged. Publish both, plus n.
3. **Publish whichever way it lands.** If precision is poor, the rules change and the test matrix grows a case. If recall is poor, the doctrine says so and v1 stays narrow.
4. **Only then** put it in ZikFash or VIIDII, in observational mode, with the same local-only rule.

No target numbers are written here on purpose. A threshold invented before the first session is a guess with a formula stapled to it.

---

## 7. Kill criterion

If 30 days of observational use produce no actionable verdict (no schema change, no validation change, no flow change traced to a flag), delete the module and say so on the site. Instrumentation without a removal condition is the bloat the rest of this project argues against.

The counter-rule: a single confirmed surrender that led to a schema change is worth more than a dashboard of unread scores. Optimise for that one event.

---

## 8. Deferred, and why

| Primitive | Blocked by |
|---|---|
| Efficiency `η = L_final / K_total` | Predictive keyboards insert without keydowns (η > 1); paste and autofill divide by zero; IME composition fires nothing until it resolves. Needs an input-class exclusion layer first. |
| Interruption vs. jitter | "Phone rang, came back, fixed a typo" and "pause, then backspace burst" are the same signature. Needs `visibilitychange` plus a session-state machine, not a value-level rule. |
| Rapid retry | Fast correction and fast surrender have identical timing. Needs the edit history the engine refuses to hold. |
| Welford + Bayesian prior | Welford is arithmetic; the leaky integrator is exponential. Two estimators, one baseline. Pick one. z over four keystrokes is noise. Needs minimum-n gating. |
| Cumulative friction `F(t)` | Needs session traversal data and a decay rate calibrated on real pauses. No traffic yet. |
| KL divergence, survival hazard | Need aggregated population matrices and months of sessions. Not before Phase 3. |

---

## 9. Privacy

- No network call. No storage. No cookie. The report lives in memory and dies with the page.
- No text in, no text out: the function has no way to receive the rejected value or a keystroke stream.
- `privacy.html` states that `/lab/` demos compute locally and send nothing. That statement is a testable property of this file, not a promise in prose.

---

## 10. Lab 02: shipped

[`/lab/friction/`](friction/index.html), 2026-12-07. One amount field, one verdict, one readout strip. The page owns the episode and counts the ledger's rejections; the engine owns the verdict. It uses the same `friction-engine.js` that `npm test` covers, not a copy.

The demonstrated sequence: `5000` accepted `CLEAN` → `0` rejected (first rejection) → `0000` rejected, `COERCED flat-repeat` → `1234` accepted, `COERCED step-sequence`, the silent failure. Lighthouse 100 on accessibility, best practices and SEO; the only requests are the page's own assets.

There is deliberately no second control, no oscilloscope and no trace plot. One field, one button, one consequence line. If a later version needs more, it earns it with a flag that changed a schema, not with a prettier dashboard.
