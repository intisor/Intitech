/**
 * Friction engine — v1: post-error coercion detection.
 *
 * A field rejects an answer and the user types "0000" to get past it. That is
 * not a correction, it is a surrender, and no crash log will ever see it.
 *
 * One rule keeps this honest: nothing is scored unless a validation rejection
 * came first. "5000" is a legitimate amount and "0000" is a surrender, and the
 * strings cannot tell you which. The rejection at t0 can. So the engine is
 * inert until the caller reports that a rejection happened.
 *
 * Privacy is structural, not promised: the function has no parameter for the
 * rejected value, for a keystroke buffer, or for prior text. It receives the
 * current value, counts characters, and returns numbers. There is nothing to
 * retain because nothing else is ever passed in.
 *
 * Determinism: no DOM, no timers, no clock, no randomness. The same input
 * always returns the same report, which is what makes it testable.
 *
 * Bias: v1 prefers false negatives. A missed surrender costs one bad form; a
 * false "this user is frustrated" label costs the user's trust and could
 * justify a UI change nobody asked for. When in doubt, say CLEAN.
 */

export const THRESHOLDS = Object.freeze({
    /** At or below this per-symbol entropy the text is flat: "0000", "aaaa", "....". */
    flatEntropyBits: 0.1,
    /** Two-character values are legitimate data ("11", "5k"). Never score below three. */
    minLength: 3
});

/* QWERTY rows. A "keyboard-step" answer walks one row, one key at a time. */
const KEY_ROWS = ["1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];

const KEYMAP = (() => {
    const map = new Map();
    KEY_ROWS.forEach((row, rowIndex) => {
        for (let col = 0; col < row.length; col += 1) {
            if (!map.has(row[col])) map.set(row[col], { row: rowIndex, col });
        }
    });
    return map;
})();

function round(value) {
    return Math.round(value * 1000) / 1000;
}

/**
 * Shannon entropy in bits per symbol, over the distribution of the value's own
 * characters. Length-independent on purpose: "1234" and "12345678" both score
 * 2 bits, because the pattern is the same pattern.
 *
 * "John" scores 2 bits. So does "1234". That is the point of section 2 below.
 */
export function shannonBits(value) {
    const chars = Array.from(value);
    if (chars.length === 0) return 0;

    const counts = new Map();
    for (const char of chars) counts.set(char, (counts.get(char) || 0) + 1);

    let bits = 0;
    for (const count of counts.values()) {
        const p = count / chars.length;
        bits -= p * Math.log2(p);
    }
    return bits;
}

/** A constant, non-zero delta between consecutive code points: "1234", "9876", "1357". */
function codePointStep(chars) {
    let step = null;
    for (let i = 1; i < chars.length; i += 1) {
        const delta = chars[i].codePointAt(0) - chars[i - 1].codePointAt(0);
        if (step === null) step = delta;
        else if (delta !== step) return null;
    }
    return step === 0 ? null : step;
}

/** A constant, non-zero walk along one physical keyboard row: "asdf", "qwer", "zxcv". */
function keyboardStep(chars) {
    let row = -1;
    let previousCol = -1;
    let step = null;

    for (const char of chars) {
        const key = KEYMAP.get(char.toLowerCase());
        if (!key) return null;
        if (row === -1) row = key.row;
        else if (key.row !== row) return null;

        if (previousCol !== -1) {
            const delta = key.col - previousCol;
            if (step === null) step = delta;
            else if (delta !== step) return null;
        }
        previousCol = key.col;
    }
    return step === 0 ? null : step;
}

/**
 * Detect a patterned ("I just want the error to go away") value.
 *
 * Returns `{ step, kind }` or null, where `kind` is "codepoint" | "keyboard".
 * Code-point runs are checked first because "1234" is both a digit run and a
 * keyboard row; the arithmetic explanation is the more general one.
 */
export function constantStep(value) {
    const chars = Array.from(value);
    if (chars.length < THRESHOLDS.minLength) return null;

    const code = codePointStep(chars);
    if (code !== null) return { step: code, kind: "codepoint" };

    const keyboard = keyboardStep(chars);
    if (keyboard !== null) return { step: keyboard, kind: "keyboard" };

    return null;
}

function report(coerced, reasons, features) {
    return {
        coerced,
        verdict: coerced ? "COERCED" : "CLEAN",
        reasons,
        features
    };
}

/**
 * Score one field submission.
 *
 * @param {object} input
 * @param {string} input.value      The value being submitted now. Not retained.
 * @param {number} input.rejections Validation rejections for this field since
 *                                  the episode began. Zero means "never score".
 * @returns {{coerced: boolean, verdict: "COERCED" | "CLEAN", reasons: string[], features: object}}
 */
export function detectCoercion({ value, rejections = 0 } = {}) {
    const text = typeof value === "string" ? value : "";
    const chars = Array.from(text);
    const entropyBits = shannonBits(text);
    const step = constantStep(text);

    const features = {
        length: chars.length,
        entropyBits: round(entropyBits),
        step: step ? step.step : null,
        stepKind: step ? step.kind : null
    };

    /* The guard that makes the whole engine defensible. */
    if (!(Number(rejections) > 0)) {
        return report(false, ["not-after-rejection"], features);
    }

    if (chars.length < THRESHOLDS.minLength) {
        return report(false, ["too-short"], features);
    }

    const signals = [];
    if (entropyBits < THRESHOLDS.flatEntropyBits) signals.push("flat-repeat");
    if (step) signals.push("step-sequence");

    if (signals.length === 0) return report(false, ["no-pattern"], features);
    return report(true, signals, features);
}
