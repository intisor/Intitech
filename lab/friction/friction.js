/**
 * Lab 02 — post-error coercion, wired to one field.
 *
 * The page owns the episode: it counts the ledger's rejections for this field
 * and passes that count to the engine. The engine owns the verdict. The value
 * is never stored, logged, or sent; it lives in the input element and dies with
 * the tab.
 */

import { detectCoercion } from "../friction-engine.js";

const MAX_AMOUNT = 999999;

const form = document.getElementById("friction-form");
const input = document.getElementById("amount");
const status = document.getElementById("status");
const sim = document.getElementById("friction");
const verdictCode = document.getElementById("verdict-code");
const rejectionCode = document.getElementById("rejection-code");
const entropyOut = document.getElementById("pm-entropy");
const stepOut = document.getElementById("pm-step");
const lengthOut = document.getElementById("pm-length");
const rejectionsOut = document.getElementById("pm-rejections");

/** The same reason the field would give a person, not a code. */
const SIGNAL = {
    "flat-repeat": "Identical characters, zero bits of entropy. That is someone getting past the error, not answering it.",
    "step-sequence": "A constant step: a counting run or a keyboard walk, not an amount someone measured."
};

const CLEAN = {
    "not-after-rejection": "Nothing was rejected before this value, so there is nothing to be coerced about. The sensor is inert until a rejection is on record.",
    "too-short": "Under three characters. That is too short to read a pattern into, so nothing is accused.",
    "no-pattern": "No pattern. It reads like a value someone meant."
};

/** Count rejections for this field, not keystrokes. */
let rejections = 0;

function parseAmount(raw) {
    const clean = raw.replace(/[\s,_₦]/g, "");
    if (!/^\d+$/.test(clean)) return null;

    const amount = Number(clean);
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > MAX_AMOUNT) return null;
    return amount;
}

function describe(report) {
    if (report.verdict === "COERCED") {
        return report.reasons.map((reason) => SIGNAL[reason]).filter(Boolean).join(" ");
    }
    return CLEAN[report.reasons[0]] || "";
}

function readout(report, accepted) {
    const outcome = accepted
        ? report.coerced
            ? "Accepted. The ledger takes it and never learns it was forced."
            : "Accepted."
        : "Rejected.";

    return `${outcome} ${report.verdict} (${report.reasons.join(", ")}). ${describe(report)}`;
}

function render(report, accepted) {
    const { entropyBits, length, step } = report.features;

    sim.dataset.verdict = report.verdict;
    verdictCode.textContent = report.verdict;
    entropyOut.textContent = entropyBits.toFixed(3);
    stepOut.textContent = step === null ? "n/a" : step > 0 ? `+${step}` : String(step);
    lengthOut.textContent = String(length);
    rejectionCode.textContent = String(rejections).padStart(2, "0");
    rejectionsOut.textContent = String(rejections).padStart(2, "0");
    status.textContent = readout(report, accepted);
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const raw = input.value;
    if (raw.trim() === "") {
        status.textContent = "Enter an amount first. An empty submit is not an answer, so nothing is scored.";
        input.focus();
        return;
    }

    const report = detectCoercion({ value: raw.trim(), rejections });
    const accepted = parseAmount(raw) !== null;

    /* A rejection is what arms the sensor; it does not end the episode. */
    if (!accepted) rejections += 1;

    render(report, accepted);
});
