import test from "node:test";
import assert from "node:assert/strict";

import {
    auditLost,
    createState,
    normalizeSeed,
    pendingCount,
    reduce,
    tick
} from "./engine.js";

const WRITE_FIVE = { type: "WRITE", count: 5 };
const LINK_OFFLINE = { type: "SET_NETWORK", network: "offline" };
const LINK_3G = { type: "SET_NETWORK", network: "3g" };
const LINK_2G = { type: "SET_NETWORK", network: "2g" };

function run(state, count) {
    for (let i = 0; i < count; i += 1) state = tick(state);
    return state;
}

test("the same seed produces the same opening ledger", () => {
    const a = createState("7QK2");
    const b = createState("7QK2");
    assert.deepEqual(a, b);
    assert.notDeepEqual(createState("AAAA").device, createState("BBBB").device);
});

test("a write commits the device row and its outbox message together", () => {
    const before = createState("7QK2");
    const after = reduce(before, WRITE_FIVE);

    assert.equal(after.device.length, before.device.length + 5);
    assert.equal(after.outbox.length, 5);
    assert.equal(after.server.length, before.server.length);

    for (const message of after.outbox) {
        assert.equal(message.state, "QUEUED");
        assert.ok(after.device.some((row) => row.id === message.id));
    }
});

test("a write is refused while the power is off", () => {
    let state = reduce(createState("7QK2"), { type: "CUT_POWER" });
    state = reduce(state, WRITE_FIVE);

    assert.equal(state.device.length, 6);
    assert.equal(state.outbox.length, 0);
    assert.equal(state.counters.written, 6);
    assert.equal(state.log.at(-1).type, "REFUSED");
});

test("3G delivers one message per tick; 2G takes four ticks", () => {
    let fast = reduce(createState("7QK2"), WRITE_FIVE);
    fast = run(fast, 2);
    assert.equal(fast.outbox.filter((m) => m.state === "ACKED").length, 1);
    assert.equal(fast.outbox.filter((m) => m.state === "IN_FLIGHT").length, 1);

    let slow = reduce(createState("7QK2"), LINK_2G);
    slow = reduce(slow, WRITE_FIVE);
    slow = run(slow, 4);
    assert.equal(slow.outbox.filter((m) => m.state === "ACKED").length, 0);
    assert.equal(slow.outbox.filter((m) => m.state === "IN_FLIGHT").length, 1);

    slow = run(slow, 1);
    assert.equal(slow.outbox.filter((m) => m.state === "ACKED").length, 1);
});

test("dropping the link returns an in-flight message to the queue", () => {
    let state = reduce(createState("7QK2"), WRITE_FIVE);
    state = run(state, 2);

    const inflight = state.outbox.find((m) => m.state === "IN_FLIGHT");
    assert.ok(inflight);

    state = reduce(state, LINK_OFFLINE);

    const returned = state.outbox.find((m) => m.id === inflight.id);
    assert.equal(returned.state, "QUEUED");
    assert.equal(returned.tries, 1);
    assert.equal(state.outbox.filter((m) => m.state === "IN_FLIGHT").length, 0);
    assert.equal(state.counters.acked, 7);
});

test("changing the link profile restarts an in-flight message", () => {
    let state = reduce(createState("7QK2"), WRITE_FIVE);
    state = run(state, 1);
    assert.ok(state.outbox.some((m) => m.state === "IN_FLIGHT"));

    state = reduce(state, LINK_2G);
    const restarted = state.outbox.find((m) => m.seq === 7);
    assert.equal(restarted.state, "QUEUED");
    assert.equal(restarted.tries, 1);

    state = run(state, 4);
    assert.equal(state.outbox.find((m) => m.seq === 7).state, "IN_FLIGHT");
    state = run(state, 1);
    assert.equal(state.outbox.find((m) => m.seq === 7).state, "ACKED");
});

test("a power cut mid-flight loses no committed row", () => {
    let state = reduce(createState("7QK2"), WRITE_FIVE);
    state = run(state, 2);
    assert.ok(state.outbox.some((m) => m.state === "IN_FLIGHT"));

    state = reduce(state, { type: "CUT_POWER" });
    state = run(state, 3);

    assert.equal(state.device.length, 11);
    assert.equal(state.power, false);
    assert.equal(auditLost(state), 0);
    assert.equal(state.counters.lost, 0);

    state = reduce(state, { type: "RESTORE_POWER" });
    state = run(state, 60);

    assert.equal(pendingCount(state), 0);
    assert.equal(state.server.length, 11);
    assert.equal(state.counters.acked, 11);
    assert.equal(state.counters.lost, 0);
});

test("a lost acknowledgement is retried and the duplicate is ignored", () => {
    let state = reduce(createState("7QK2"), WRITE_FIVE);
    state = run(state, 30);

    const retried = state.outbox.find((message) => message.seq === 10);
    assert.ok(retried);
    assert.equal(retried.state, "ACKED");
    assert.equal(retried.duplicate, true);
    assert.equal(state.counters.duplicates, 1);
    assert.equal(state.server.filter((row) => row.id === 10).length, 1);
    assert.equal(state.server.length, 11);
    assert.equal(state.counters.lost, 0);
});

test("a second device surfaces a conflict instead of overwriting", () => {
    let state = createState("7QK2");
    const original = state.device.find((row) => row.id === 3);

    state = reduce(state, { type: "SECOND_DEVICE", id: 3 });
    state = run(state, 10);

    assert.equal(state.counters.conflicts, 1);
    assert.ok(state.conflict);
    assert.equal(state.conflict.id, 3);
    assert.equal(state.conflict.serverQty, original.qty);
    assert.equal(state.conflict.proposedQty, original.qty + 7);
    assert.equal(state.server.find((row) => row.id === 3).qty, original.qty);
    assert.equal(state.server.find((row) => row.id === 3).version, 1);
    assert.equal(state.outbox.find((m) => m.kind === "conflict").state, "CONFLICT");
});

test("the same seed and the same actions produce the same final state", () => {
    function scenario() {
        let state = reduce(createState("7QK2"), WRITE_FIVE);
        state = run(state, 2);
        state = reduce(state, LINK_OFFLINE);
        state = run(state, 2);
        state = reduce(state, { type: "CUT_POWER" });
        state = run(state, 2);
        state = reduce(state, { type: "RESTORE_POWER" });
        state = reduce(state, LINK_3G);
        state = run(state, 40);
        return state;
    }

    assert.deepEqual(scenario(), scenario());
});

test("the lost counter stays at zero through a mixed failure sequence", () => {
    let state = createState("ZZ9K");
    state = reduce(state, WRITE_FIVE);
    state = run(state, 2);
    state = reduce(state, { type: "CUT_POWER" });
    state = reduce(state, WRITE_FIVE);
    state = run(state, 3);
    state = reduce(state, { type: "RESTORE_POWER" });
    state = reduce(state, LINK_2G);
    state = reduce(state, { type: "WRITE", count: 1 });
    state = run(state, 20);
    state = reduce(state, { type: "SECOND_DEVICE", id: 2 });
    state = reduce(state, LINK_OFFLINE);
    state = run(state, 3);
    state = reduce(state, LINK_3G);
    state = run(state, 60);

    assert.equal(state.counters.lost, 0);
    assert.equal(auditLost(state), 0);
    assert.equal(pendingCount(state), 0);
    assert.equal(state.server.length, 12);
});

test("seeds are normalised to a short uppercase code", () => {
    assert.equal(normalizeSeed(" 7qk2 "), "7QK2");
    assert.equal(normalizeSeed("ab-cd"), "ABCD");
    assert.equal(normalizeSeed("a-b_c"), "");
    assert.equal(normalizeSeed("?"), "");
    assert.equal(normalizeSeed("123456789"), "123456");
});
