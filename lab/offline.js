/**
 * Field Ledger — DOM wiring.
 *
 * The engine owns every rule; this file only translates actions into state and
 * state into text. There are no network requests, no storage and no timers
 * other than the logical tick.
 */

import {
    createState,
    normalizeSeed,
    pad,
    pendingCount,
    randomSeed,
    reduce,
    tick
} from "./engine.js";

const TICK_MS = 700;
const MAX_RUN_EVENTS = 96;

const $ = (id) => document.getElementById(id);

const els = {
    sim: $("sim"),
    seed: $("sim-seed"),
    tick: $("sim-tick"),
    powerFlag: $("sim-power"),
    status: $("sim-status"),
    conflict: $("sim-conflict"),
    deviceList: $("device-list"),
    outboxList: $("outbox-list"),
    serverList: $("server-list"),
    deviceCount: $("device-count"),
    outboxCount: $("outbox-count"),
    serverCount: $("server-count"),
    pmWritten: $("pm-written"),
    pmAcked: $("pm-acked"),
    pmDuplicates: $("pm-duplicates"),
    pmConflicts: $("pm-conflicts"),
    pmLost: $("pm-lost"),
    log: $("sim-log"),
    write5: $("write-5"),
    write1: $("write-1"),
    reconnect: $("reconnect"),
    power: $("power"),
    drill: $("drill"),
    conflictBtn: $("conflict"),
    reset: $("reset"),
    newSeed: $("new-seed"),
    copyLink: $("copy-link")
};

const networkButtons = Array.from(document.querySelectorAll("[data-network]"));

const STATE_CLASS = {
    QUEUED: "s-queued",
    IN_FLIGHT: "s-flight",
    ACKED: "s-acked",
    CONFLICT: "s-conflict"
};

const LOG_CLASS = {
    ACK: "log-type--ack",
    WRITE: "log-type--write",
    DUPLICATE: "log-type--warn",
    CONFLICT: "log-type--warn",
    RETRY: "log-type--warn",
    REFUSED: "log-type--warn",
    SEND: "log-type--faint",
    OPEN: "log-type--faint"
};

/* --------------------------------------------------------------- start-up */

const params = new URLSearchParams(location.search);
const requested = normalizeSeed(params.get("seed") || "");
const requestedRun = decodeRun(params.get("run") || "");

let state = createState(requested || randomSeed());
let runLog = [];
let runTruncated = false;
let drill = [];
let drillStart = 0;
let drillRunning = false;
let timer = null;
let previousStates = new Map();
let conflictShown = false;

syncUrl({ keepRun: true });

/* ---------------------------------------------------------------- helpers */

function syncUrl(options = {}) {
    try {
        const url = new URL(location.href);
        url.searchParams.set("seed", state.seed);
        const run = encodeRun(runLog);
        if (run) url.searchParams.set("run", run);
        else if (!options.keepRun) url.searchParams.delete("run");
        history.replaceState(null, "", url);
    } catch (error) {
        /* file:// or a browser that refuses the update; the simulation still runs. */
    }
}

/* ------------------------------------------------------- run link codec */

/**
 * A seed alone reproduces the opening ledger. The run link also carries the
 * ordered actions, so the same link lands on the same queue. Codes stay short
 * enough to read: `2l0` is "at tick 2, drop the link".
 */

function encodeAction(action) {
    switch (action.type) {
        case "WRITE":
            return "w" + Math.max(1, Math.min(20, Number(action.count) || 1));
        case "SET_NETWORK":
            if (action.network === "3g") return "l3";
            if (action.network === "2g") return "l2";
            if (action.network === "offline") return "l0";
            return "";
        case "CUT_POWER":
            return "pc";
        case "RESTORE_POWER":
            return "pr";
        case "SECOND_DEVICE":
            return "c" + (Number.isInteger(action.id) ? action.id : 3);
        default:
            return "";
    }
}

function decodeAction(code) {
    const head = code.charAt(0);
    const tail = code.slice(1);

    if (head === "w" && /^\d+$/.test(tail)) {
        return { type: "WRITE", count: Math.max(1, Math.min(20, Number(tail))) };
    }
    if (head === "l" && (tail === "3" || tail === "2" || tail === "0")) {
        return { type: "SET_NETWORK", network: tail === "0" ? "offline" : tail + "g" };
    }
    if (head === "p" && tail === "c") return { type: "CUT_POWER" };
    if (head === "p" && tail === "r") return { type: "RESTORE_POWER" };
    if (head === "c" && /^\d+$/.test(tail)) {
        return { type: "SECOND_DEVICE", id: Math.max(1, Math.min(99, Number(tail))) };
    }
    return null;
}

function encodeRun(events) {
    return events
        .slice(0, MAX_RUN_EVENTS)
        .map((event) => {
            const code = encodeAction(event.action);
            return code ? `${event.tick}${code}` : "";
        })
        .filter(Boolean)
        .join(".");
}

function decodeRun(value) {
    if (typeof value !== "string" || !value) return [];

    const events = [];
    for (const part of value.split(".")) {
        const match = /^(\d{1,4})([a-z][a-z0-9]*)$/.exec(part);
        if (!match) continue;
        const action = decodeAction(match[2]);
        if (!action) continue;
        events.push({ tick: Number(match[1]), action });
        if (events.length >= MAX_RUN_EVENTS) break;
    }
    return events.sort((a, b) => a.tick - b.tick);
}

function record(action) {
    if (runLog.length >= MAX_RUN_EVENTS) {
        runTruncated = true;
        return;
    }
    runLog.push({ tick: state.tick, action });
}


function setStatus(message) {
    els.status.textContent = message;
}

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function emptyRow(text) {
    return element("li", "ledger-empty", text);
}

function apply(action, message) {
    record(action);
    state = reduce(state, action);
    setStatus(message);
    syncUrl();
    render();
}

/* ---------------------------------------------------------------- render */

function renderDevice() {
    const fragment = document.createDocumentFragment();

    for (const row of state.device) {
        const item = element("li", "ledger-row");
        const top = element("span", "row-top");
        top.append(element("span", "row-id", "#" + pad(row.id)), element("span", null, "v" + row.version));
        item.append(top, element("span", "row-name", `${row.name} × ${row.qty}`));
        fragment.append(item);
    }

    if (!state.device.length) fragment.append(emptyRow("No records on the device."));
    els.deviceList.replaceChildren(fragment);
}

function renderOutbox() {
    const fragment = document.createDocumentFragment();
    const messages = state.outbox.slice().sort((a, b) => a.seq - b.seq);
    const seen = new Map();

    for (const message of messages) {
        const changed = previousStates.get(message.seq) !== message.state;
        seen.set(message.seq, message.state);

        const item = element("li", changed ? "ledger-row is-changed" : "ledger-row");
        const top = element("span", "row-top");
        top.append(element("span", "row-id", "#" + pad(message.id)));

        const stateLabel = message.state === "IN_FLIGHT" ? "IN FLIGHT" : message.state;
        top.append(element("span", "row-state " + STATE_CLASS[message.state], stateLabel));

        if (message.tries > 0) top.append(element("span", "row-tries", "try " + message.tries));

        item.append(top, element("span", "row-name", `${message.name} × ${message.qty}`));
        item.append(element("span", "row-meta", "key " + message.key));

        if (message.duplicate) item.append(element("span", "row-flag", "duplicate ignored"));
        if (message.kind === "conflict") {
            item.append(element("span", "row-flag", "v" + message.version + " refused"));
        }

        fragment.append(item);
    }

    if (!messages.length) fragment.append(emptyRow("Nothing queued. The device and server agree."));
    els.outboxList.replaceChildren(fragment);
    previousStates = seen;
}

function renderServer() {
    const fragment = document.createDocumentFragment();
    const rows = state.server.slice().sort((a, b) => a.id - b.id);
    const topVersion = rows.reduce((max, row) => Math.max(max, row.version), 1);

    for (const row of rows) {
        const item = element("li", "ledger-row");
        const top = element("span", "row-top");
        top.append(element("span", "row-id", "#" + pad(row.id)), element("span", null, "v" + row.version));
        item.append(top, element("span", "row-name", `${row.name} × ${row.qty}`));

        if (state.conflict && state.conflict.id === row.id) {
            item.append(element("span", "row-flag", "v" + state.conflict.proposedVersion + " refused"));
        }

        fragment.append(item);
    }

    if (!rows.length) fragment.append(emptyRow("The server has no rows yet."));
    els.serverList.replaceChildren(fragment);
    els.serverCount.textContent = `${pad(rows.length)} rows · v${topVersion}`;
}

function renderLog() {
    const fragment = document.createDocumentFragment();
    const entries = state.log.slice(-12).reverse();

    for (const entry of entries) {
        const item = document.createElement("li");
        item.append(
            element("span", "log-tick", "t" + String(entry.tick).padStart(3, "0")),
            element("span", "log-type " + (LOG_CLASS[entry.type] || "log-type--faint"), entry.type),
            element("span", "log-detail", entry.detail)
        );
        fragment.append(item);
    }

    if (!entries.length) fragment.append(emptyRow("No events yet."));
    els.log.replaceChildren(fragment);
}

function renderConflict() {
    if (!state.conflict) {
        if (conflictShown) {
            els.conflict.hidden = true;
            els.conflict.textContent = "";
            conflictShown = false;
        }
        return;
    }

    if (conflictShown) return;

    const conflict = state.conflict;
    els.conflict.replaceChildren(
        element("strong", null, "Conflict surfaced."),
        document.createTextNode(
            ` Server holds #${pad(conflict.id)} = ${conflict.serverQty} (v${conflict.serverVersion}); ` +
                `the second device proposed ${conflict.proposedQty} (v${conflict.proposedVersion}). ` +
                "The overwrite was refused, so both values stay visible."
        )
    );
    els.conflict.hidden = false;
    conflictShown = true;
}

function render() {
    const pending = pendingCount(state);
    const hasConflictMessage = state.outbox.some((message) => message.kind === "conflict");

    els.seed.textContent = state.seed;
    els.tick.textContent = String(state.tick).padStart(3, "0");

    els.powerFlag.textContent = state.power ? "power on" : "power cut";
    els.powerFlag.classList.toggle("is-off", !state.power);
    els.powerFlag.setAttribute("aria-label", state.power ? "Power is on" : "Power is cut");

    for (const button of networkButtons) {
        button.setAttribute("aria-pressed", String(button.dataset.network === state.network));
        button.disabled = !state.power || drillRunning;
    }

    els.write5.disabled = !state.power || drillRunning;
    els.write1.disabled = !state.power || drillRunning;
    els.reconnect.disabled = !state.power || drillRunning || state.network !== "offline";
    els.power.disabled = drillRunning;
    els.power.textContent = state.power ? "Cut power" : "Restore power";
    els.power.setAttribute(
        "aria-label",
        state.power ? "Cut power to the device" : "Restore power to the device"
    );
    els.conflictBtn.disabled = !state.power || drillRunning || Boolean(state.conflict) || hasConflictMessage;
    els.conflictBtn.textContent = state.conflict ? "Conflict surfaced" : "Second device edits #03";
    els.drill.disabled = drillRunning;

    els.deviceCount.textContent = `${pad(state.device.length)} records`;
    els.outboxCount.textContent = `${pad(pending)} pending`;

    els.pmWritten.textContent = pad(state.counters.written);
    els.pmAcked.textContent = pad(state.counters.acked);
    els.pmDuplicates.textContent = pad(state.counters.duplicates);
    els.pmConflicts.textContent = pad(state.counters.conflicts);
    els.pmLost.textContent = pad(state.counters.lost);
    els.pmLost.parentElement.classList.toggle("pm-cell--warn", state.counters.lost > 0);

    els.sim.dataset.power = state.power ? "on" : "off";

    renderDevice();
    renderOutbox();
    renderServer();
    renderConflict();
    renderLog();
}

/* --------------------------------------------------------------- actions */

function cancelDrill() {
    drill = [];
    drillRunning = false;
}

function resetRun(message) {
    cancelDrill();
    state = createState(state.seed);
    runLog = [];
    runTruncated = false;
    previousStates = new Map();
    conflictShown = false;
    els.conflict.hidden = true;
    els.conflict.textContent = "";
    syncUrl();
    setStatus(message || "Run reset. Same seed, same six records, empty queue.");
    render();
}

function startDrill() {
    cancelDrill();
    state = createState(state.seed);
    runLog = [];
    runTruncated = false;
    previousStates = new Map();
    conflictShown = false;
    els.conflict.hidden = true;
    els.conflict.textContent = "";

    drillStart = state.tick;
    drill = [
        {
            at: 2,
            action: { type: "SET_NETWORK", network: "offline" },
            status: "Drill: link dropped mid-flight. The message returned to the queue; nothing was acknowledged."
        },
        {
            at: 3,
            action: { type: "SET_NETWORK", network: "3g" },
            status: "Drill: link restored. The queue resumes."
        },
        {
            at: 4,
            action: { type: "CUT_POWER" },
            status: "Drill: power cut mid-flight. Every committed record stays on the device."
        },
        {
            at: 6,
            action: { type: "RESTORE_POWER" },
            status: "Drill: power restored. The queue resumes where it stopped."
        },
        {
            at: 7,
            action: { type: "SET_NETWORK", network: "3g" },
            status: "Drill: reconnected. Draining the queue in order."
        }
    ];
    drillRunning = true;

    record({ type: "WRITE", count: 5 });
    state = reduce(state, { type: "WRITE", count: 5 });
    syncUrl();
    setStatus("Drill running. Five records committed on the device. Watch the outbox.");
    render();
}

function step() {
    const wasPending = pendingCount(state);
    state = tick(state);

    if (drill.length) {
        const elapsed = state.tick - drillStart;
        while (drill.length && elapsed >= drill[0].at) {
            const next = drill.shift();
            record(next.action);
            state = reduce(state, next.action);
            setStatus(next.status);
        }
        syncUrl();
    }

    render();

    if (drillRunning && !drill.length && pendingCount(state) === 0 && state.tick - drillStart > 8) {
        drillRunning = false;
        const counters = state.counters;
        setStatus(
            `Drill complete — ${pad(counters.written)} written, ${pad(counters.acked)} acked, ` +
                `${pad(counters.duplicates)} duplicate ignored, ${pad(counters.conflicts)} conflicts, ` +
                `${pad(counters.lost)} lost. Same seed, same result.`
        );
        render();
        return;
    }

    if (!drillRunning && wasPending > 0 && pendingCount(state) === 0) {
        setStatus(
            `Queue drained — ${pad(state.counters.acked)} acked, ` +
                `${pad(state.counters.duplicates)} duplicate ignored, ${pad(state.counters.lost)} lost.`
        );
    }
}

/* ---------------------------------------------------------------- events */

els.write5.addEventListener("click", () => {
    if (drillRunning) return;
    apply(
        { type: "WRITE", count: 5 },
        "Five entries committed on the device. They are queued, not sent."
    );
});

els.write1.addEventListener("click", () => {
    if (drillRunning) return;
    apply({ type: "WRITE", count: 1 }, "One entry committed on the device and queued.");
});

for (const button of networkButtons) {
    button.addEventListener("click", () => {
        if (drillRunning) return;

        const network = button.dataset.network;
        if (network === state.network) return;

        const inFlight = state.outbox.some((message) => message.state === "IN_FLIGHT");
        let message;

        if (network === "offline") {
            message = inFlight
                ? "Link dropped mid-flight. The message went back to the queue; nothing was acknowledged."
                : "Link dropped. New records still commit locally and join the queue.";
        } else if (state.network === "offline") {
            message = "Link restored. Draining the queue in order.";
        } else if (network === "2g") {
            message = "Link set to 2G. Four ticks per message. The queue keeps its order." +
                (inFlight ? " The in-flight message restarted under the slower profile." : "");
        } else {
            message = "Link set to 3G. One tick per message." +
                (inFlight ? " The in-flight message restarted under the faster profile." : "");
        }

        apply({ type: "SET_NETWORK", network }, message);
    });
}

els.reconnect.addEventListener("click", () => {
    if (drillRunning || state.network !== "offline") return;
    apply({ type: "SET_NETWORK", network: "3g" }, "Link restored. Draining the queue in order.");
});

els.power.addEventListener("click", () => {
    if (drillRunning) return;

    if (state.power) {
        const records = state.device.length;
        apply(
            { type: "CUT_POWER" },
            `Power cut. ${records} record${records === 1 ? " stays" : "s stay"} on the device; ` +
                "the queue is paused. Nothing committed is lost."
        );
    } else {
        apply({ type: "RESTORE_POWER" }, "Power restored. The queue resumes where it stopped.");
    }
});

els.conflictBtn.addEventListener("click", () => {
    if (drillRunning) return;
    apply(
        { type: "SECOND_DEVICE", id: 3 },
        "Second device queued a new value for #03. The server will refuse the overwrite and show both."
    );
});

els.drill.addEventListener("click", () => {
    if (drillRunning) return;
    startDrill();
});

els.reset.addEventListener("click", () => resetRun());

els.newSeed.addEventListener("click", () => {
    const seed = randomSeed();
    cancelDrill();
    state = createState(seed);
    runLog = [];
    runTruncated = false;
    previousStates = new Map();
    conflictShown = false;
    els.conflict.hidden = true;
    els.conflict.textContent = "";
    syncUrl();
    setStatus(`New seed ${seed}. Reload this URL to reproduce the run.`);
    render();
});

els.copyLink.addEventListener("click", async () => {
    const seed = state.seed;
    const base = location.href.split("?")[0].split("#")[0];
    const run = encodeRun(runLog);
    const origin = location.protocol === "file:" ? "https://intitech.dev/lab/" : base;
    const url =
        origin +
        "?seed=" +
        encodeURIComponent(seed) +
        (run ? "&run=" + encodeURIComponent(run) : "");

    try {
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
            throw new Error("clipboard unavailable");
        }
        await navigator.clipboard.writeText(url);
        if (runTruncated) {
            setStatus(
                `Run link copied with the first ${MAX_RUN_EVENTS} actions only. ` +
                    "Longer runs keep going on this device but cannot be fully encoded."
            );
        } else if (run) {
            setStatus(
                `Run link copied. Seed ${seed} plus ${runLog.length} actions. ` +
                    "Replaying it repeats every action in order."
            );
        } else {
            setStatus(`Run link copied. Seed ${seed}. Same seed, same result.`);
        }
    } catch (error) {
        setStatus(`Clipboard access was refused. The run link is ${url}`);
    }
});

/* ----------------------------------------------------------------- timer */

function startTimer() {
    if (timer === null) timer = setInterval(step, TICK_MS);
}

function stopTimer() {
    if (timer !== null) {
        clearInterval(timer);
        timer = null;
    }
}

document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopTimer();
    else startTimer();
});

/* ----------------------------------------------------------------- replay */

function replayRun(events) {
    if (!events.length) return 0;

    state = createState(state.seed);
    previousStates = new Map();

    for (const event of events) {
        let guard = 0;
        while (state.tick < event.tick && guard < 500) {
            state = tick(state);
            guard += 1;
        }
        state = reduce(state, event.action);
    }

    runLog = events.map((event) => ({ tick: event.tick, action: { ...event.action } }));
    return events.length;
}

const replayed = replayRun(requestedRun);
if (replayed) {
    syncUrl();
    setStatus(
        `Replayed ${replayed} action${replayed === 1 ? "" : "s"} from the run link at seed ${state.seed}. ` +
            "Copy the link again to pass on the same run."
    );
}

render();
startTimer();
