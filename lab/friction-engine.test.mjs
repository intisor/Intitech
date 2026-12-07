import test from "node:test";
import assert from "node:assert/strict";

import {
    THRESHOLDS,
    constantStep,
    detectCoercion,
    shannonBits
} from "./friction-engine.js";

/* ------------------------------------------------------------ primitives */

test("entropy is per symbol, not per string", () => {
    assert.equal(shannonBits(""), 0);
    assert.equal(shannonBits("0000"), 0);
    assert.equal(shannonBits("1234"), 2);
    assert.equal(shannonBits("John"), 2);
    assert.equal(shannonBits("Aunty Bola 5k"), shannonBits("Aunty Bola 5k"));
});

test("a constant code-point run is recognised, including descending and stepped", () => {
    assert.deepEqual(constantStep("1234"), { step: 1, kind: "codepoint" });
    assert.deepEqual(constantStep("9876"), { step: -1, kind: "codepoint" });
    assert.deepEqual(constantStep("1357"), { step: 2, kind: "codepoint" });
    assert.deepEqual(constantStep("abcd"), { step: 1, kind: "codepoint" });
    assert.deepEqual(constantStep("123"), { step: 1, kind: "codepoint" });
    assert.equal(constantStep("12"), null, "below the minimum length");
    assert.equal(constantStep("5000"), null);
});

test("a keyboard-row walk is recognised where code points are not", () => {
    assert.deepEqual(constantStep("asdf"), { step: 1, kind: "keyboard" });
    assert.deepEqual(constantStep("qwer"), { step: 1, kind: "keyboard" });
    assert.deepEqual(constantStep("zxcv"), { step: 1, kind: "keyboard" });
    /* 't','y' sit on row 1, so this is still a single-row walk. */
    assert.deepEqual(constantStep("qwerty"), { step: 1, kind: "keyboard" });
    /* Cross-row diagonals are not a walk. */
    assert.equal(constantStep("qaz"), null);
});

/* ------------------------------------------------------ the core guard */

test("nothing is scored before a rejection: the same value flips with one", () => {
    const cold = detectCoercion({ value: "0000", rejections: 0 });
    const warm = detectCoercion({ value: "0000", rejections: 1 });

    assert.equal(cold.verdict, "CLEAN");
    assert.deepEqual(cold.reasons, ["not-after-rejection"]);
    assert.equal(warm.verdict, "COERCED");
    assert.deepEqual(warm.reasons, ["flat-repeat"]);
});

test("a missing or nonsensical rejection count never scores", () => {
    assert.equal(detectCoercion({ value: "0000" }).verdict, "CLEAN");
    assert.equal(detectCoercion({ value: "0000", rejections: -1 }).verdict, "CLEAN");
    assert.equal(detectCoercion({ value: "0000", rejections: NaN }).verdict, "CLEAN");
    assert.equal(detectCoercion().verdict, "CLEAN");
});

/* --------------------------------------------------- false positives */

test("legitimate low-entropy data is never flagged", () => {
    for (const value of ["5000", "1000", "2020", "0099", "500", "Ade", "Ada", "John", "24", "11"]) {
        const seen = detectCoercion({ value, rejections: 3 });
        assert.equal(seen.verdict, "CLEAN", `${value} was flagged as ${seen.reasons}`);
    }
});

test("real answers with noise and spaces survive", () => {
    for (const value of ["Aunty Bola 5k", "08012345678", "chest 44, sleeve 25", "2026-12-07", "A5"]) {
        assert.equal(detectCoercion({ value, rejections: 1 }).verdict, "CLEAN", value);
    }
});

test("two characters are never enough to accuse anyone", () => {
    for (const value of ["00", "11", "aa", "12"]) {
        const seen = detectCoercion({ value, rejections: 5 });
        assert.equal(seen.verdict, "CLEAN");
        assert.deepEqual(seen.reasons, ["too-short"]);
    }
});

test("a flag needs a pattern, not merely a low score", () => {
    assert.deepEqual(detectCoercion({ value: "Ada", rejections: 1 }).reasons, ["no-pattern"]);
});

/* -------------------------------------------------------- true positives */

test("flat surrender values are caught after a rejection", () => {
    for (const value of ["0000", "aaaa", "....", "111", "1111", "----", "00000000"]) {
        const seen = detectCoercion({ value, rejections: 1 });
        assert.equal(seen.verdict, "COERCED", value);
        assert.ok(seen.reasons.includes("flat-repeat"), value);
    }
});

test("step sequences are caught after a rejection, by kind", () => {
    const digit = detectCoercion({ value: "1234", rejections: 1 });
    assert.equal(digit.verdict, "COERCED");
    assert.deepEqual(digit.reasons, ["step-sequence"]);
    assert.equal(digit.features.stepKind, "codepoint");

    const keyboard = detectCoercion({ value: "asdf", rejections: 1 });
    assert.equal(keyboard.verdict, "COERCED");
    assert.equal(keyboard.features.stepKind, "keyboard");
});

test("one rejection is enough; the count does not change the verdict", () => {
    const once = detectCoercion({ value: "1234", rejections: 1 });
    const many = detectCoercion({ value: "1234", rejections: 9 });
    assert.deepEqual(once, many);
});

/* ------------------------------------------------------------ edges */

test("unicode is counted by code point, not by UTF-16 unit", () => {
    assert.equal(detectCoercion({ value: "😀😀😀", rejections: 1 }).verdict, "COERCED");
    assert.equal(detectCoercion({ value: "١٢٣٤", rejections: 1 }).verdict, "COERCED");
    assert.equal(detectCoercion({ value: "😀", rejections: 1 }).features.length, 1);
});

test("non-string input is treated as empty", () => {
    for (const value of [undefined, null, 1234, {}, []]) {
        assert.equal(detectCoercion({ value, rejections: 1 }).verdict, "CLEAN");
    }
});

test("the report carries numbers and codes, never the text", () => {
    const seen = detectCoercion({ value: "5000", rejections: 1 });
    assert.deepEqual(Object.keys(seen).sort(), ["coerced", "features", "reasons", "verdict"]);
    assert.deepEqual(Object.keys(seen.features).sort(), ["entropyBits", "length", "step", "stepKind"]);
    assert.doesNotMatch(JSON.stringify(seen), /5000/);
});

test("the same input always returns the same report", () => {
    const input = { value: "asdf", rejections: 2 };
    assert.deepEqual(detectCoercion(input), detectCoercion(input));
    assert.equal(THRESHOLDS.minLength, 3);
});
