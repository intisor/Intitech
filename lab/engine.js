/**
 * Field Ledger — a deterministic model of an offline-first write path.
 *
 * The engine has no DOM, no timers and no runtime randomness. A seed plus an
 * ordered list of actions always produces the same state, which is what makes
 * the page's claims testable outside a browser.
 *
 * It models the invariant only: commit locally first, queue the delta, replay
 * idempotently. It does not model storage, radio behaviour or wall-clock time.
 */

export const LATENCY = { "3g": 1, "2g": 4, offline: 0 };

/** Message #10 — the fourth new record in the standard drill — loses its acknowledgement once. */
export const LOST_ACK_SEQ = 10;

const SEED_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

const NAMES = [
    "Cement bags",
    "Rice (50 kg)",
    "Diesel (litres)",
    "Roofing sheets",
    "Paint (4 L)",
    "Batteries",
    "PVC pipe (m)",
    "Nails (kg)",
    "Cable (m)",
    "Salt (25 kg)",
    "Blocks",
    "Gear oil (L)"
];

const MAX_LOG = 80;

/* ---------------------------------------------------------------- seeding */

function hashSeed(seed) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < seed.length; i += 1) {
        hash ^= seed.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash || 0x9e3779b9;
}

function nextRandom(state) {
    let x = state.rng >>> 0;
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    state.rng = x || 0x9e3779b9;
    return state.rng;
}

export function normalizeSeed(value) {
    if (typeof value !== "string") return "";
    const clean = value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6);
    return clean.length >= 4 ? clean : "";
}

export function randomSeed() {
    const bytes = new Uint8Array(4);
    if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === "function") {
        globalThis.crypto.getRandomValues(bytes);
    } else {
        for (let i = 0; i < bytes.length; i += 1) {
            bytes[i] = Math.floor(Math.random() * 256);
        }
    }
    let seed = "";
    for (const byte of bytes) seed += SEED_ALPHABET[byte % SEED_ALPHABET.length];
    return seed;
}

export function keyFor(seed, seq) {
    return seed.toLowerCase() + "-" + seq.toString(36).padStart(2, "0");
}

export function pad(value) {
    return String(value).padStart(2, "0");
}

/* ------------------------------------------------------------------ state */

function addLog(state, type, detail, id) {
    state.log.push({
        tick: state.tick,
        type,
        detail,
        id: Number.isInteger(id) ? id : null
    });
    if (state.log.length > MAX_LOG) state.log.shift();
}

function clone(state) {
    return {
        seed: state.seed,
        tick: state.tick,
        power: state.power,
        network: state.network,
        rng: state.rng,
        nextId: state.nextId,
        nextSeq: state.nextSeq,
        device: state.device.map((row) => ({ ...row })),
        outbox: state.outbox.map((message) => ({ ...message })),
        server: state.server.map((row) => ({ ...row })),
        serverKeys: state.serverKeys.slice(),
        conflict: state.conflict ? { ...state.conflict } : null,
        counters: { ...state.counters },
        log: state.log.slice(-MAX_LOG)
    };
}

export function createState(seed = "7QK2", initial = 6) {
    const normalized = normalizeSeed(seed) || "7QK2";
    const state = {
        seed: normalized,
        tick: 0,
        power: true,
        network: "3g",
        rng: hashSeed(normalized),
        nextId: 1,
        nextSeq: 1,
        device: [],
        outbox: [],
        server: [],
        serverKeys: [],
        conflict: null,
        counters: { written: 0, acked: 0, duplicates: 0, conflicts: 0, lost: 0 },
        log: []
    };

    for (let i = 0; i < initial; i += 1) {
        const name = NAMES[nextRandom(state) % NAMES.length];
        const qty = 3 + (nextRandom(state) % 58);
        const id = state.nextId;
        const seq = state.nextSeq;
        const key = keyFor(normalized, seq);

        state.device.push({ id, name, qty, version: 1 });
        state.server.push({ id, name, qty, version: 1 });
        state.serverKeys.push(key);

        state.nextId += 1;
        state.nextSeq += 1;
        state.counters.written += 1;
        state.counters.acked += 1;
    }

    addLog(
        state,
        "OPEN",
        `Ledger opened with ${initial} records already in sync. The outbox is empty.`
    );

    return state;
}

/* ------------------------------------------------------------------ audit */

/**
 * A committed row is lost only if no version of it reached the server and no
 * live message is still responsible for it. By construction this stays zero;
 * the counter exists so a regression is visible rather than assumed away.
 */
export function auditLost(state) {
    let lost = 0;
    for (const row of state.device) {
        const accepted = state.server.some(
            (serverRow) => serverRow.id === row.id && serverRow.version >= row.version
        );
        const pending = state.outbox.some(
            (message) =>
                message.id === row.id &&
                message.state !== "ACKED" &&
                message.state !== "CONFLICT"
        );
        if (!accepted && !pending) lost += 1;
    }
    return lost;
}

export function pendingCount(state) {
    return state.outbox.filter(
        (message) => message.state === "QUEUED" || message.state === "IN_FLIGHT"
    ).length;
}

/* --------------------------------------------------------------- delivery */

function requeueInFlight(state) {
    let count = 0;
    for (const message of state.outbox) {
        if (message.state === "IN_FLIGHT") {
            message.state = "QUEUED";
            message.deliverAt = null;
            message.tries += 1;
            count += 1;
        }
    }
    return count;
}

function deliver(state, message) {
    message.deliverAt = null;

    if (message.kind === "conflict") {
        const row = state.server.find((serverRow) => serverRow.id === message.id);
        const serverQty = row ? row.qty : null;
        const serverVersion = row ? row.version : 0;
        state.counters.conflicts += 1;
        message.state = "CONFLICT";
        state.conflict = {
            id: message.id,
            name: message.name,
            serverQty,
            serverVersion,
            proposedQty: message.qty,
            proposedVersion: message.version
        };
        addLog(
            state,
            "CONFLICT",
            `#${pad(message.id)} refused: the server holds ${serverQty} (v${serverVersion}); ` +
                `the second device proposed ${message.qty} (v${message.version}). No silent overwrite.`,
            message.id
        );
        return;
    }

    if (state.serverKeys.includes(message.key)) {
        state.counters.duplicates += 1;
        message.state = "ACKED";
        message.duplicate = true;
        addLog(
            state,
            "DUPLICATE",
            `#${pad(message.id)} arrived again with key ${message.key}. It was ignored, not applied twice.`,
            message.id
        );
        return;
    }

    const row = state.server.find((serverRow) => serverRow.id === message.id);
    if (row) {
        row.qty = message.qty;
        row.version = message.version;
    } else {
        state.server.push({
            id: message.id,
            name: message.name,
            qty: message.qty,
            version: message.version
        });
    }
    state.serverKeys.push(message.key);
    state.counters.acked += 1;
    message.state = "ACKED";
    addLog(
        state,
        "ACK",
        `#${pad(message.seq)} acknowledged. The server now holds ${state.server.length} rows.`,
        message.id
    );

    if (message.seq === LOST_ACK_SEQ && !message.replayed) {
        message.replayed = true;
        message.state = "QUEUED";
        message.tries += 1;
        addLog(
            state,
            "RETRY",
            `The ack for #${pad(message.id)} was lost on the way back. ` +
                `The client will resend key ${message.key}; the server must ignore the repeat.`,
            message.id
        );
    }
}

/* ---------------------------------------------------------------- reducer */

export function reduce(state, action) {
    const next = clone(state);

    switch (action && action.type) {
        case "WRITE": {
            const count = Math.max(1, Math.min(20, Number(action.count) || 1));
            if (!next.power) {
                addLog(next, "REFUSED", "Write refused: the power is off. No record was created.");
                break;
            }

            const created = [];
            for (let i = 0; i < count; i += 1) {
                const id = next.nextId;
                const seq = next.nextSeq;
                const name = NAMES[nextRandom(next) % NAMES.length];
                const qty = 3 + (nextRandom(next) % 58);

                next.device.push({ id, name, qty, version: 1 });
                next.outbox.push({
                    id,
                    seq,
                    key: keyFor(next.seed, seq),
                    kind: "insert",
                    name,
                    qty,
                    version: 1,
                    state: "QUEUED",
                    tries: 0,
                    deliverAt: null,
                    replayed: false,
                    duplicate: false
                });

                next.nextId += 1;
                next.nextSeq += 1;
                next.counters.written += 1;
                created.push(id);
            }

            addLog(
                next,
                "WRITE",
                `${count} ${count === 1 ? "record" : "records"} committed on the device ` +
                    `(#${pad(created[0])}–#${pad(created[created.length - 1])}) and queued.`
            );
            break;
        }

        case "SET_NETWORK": {
            const network = action.network;
            if (!(network in LATENCY) || network === next.network) break;

            const wasOffline = next.network === "offline";
            const returned = next.network !== "offline" ? requeueInFlight(next) : 0;
            next.network = network;

            if (network === "offline") {
                addLog(
                    next,
                    "LINK",
                    returned
                        ? `Link dropped with ${returned} message in flight. It returned to the queue; nothing was acknowledged.`
                        : "Link dropped. Writes still commit locally and join the queue."
                );
            } else if (wasOffline) {
                addLog(
                    next,
                    "LINK",
                    `Link restored at ${network.toUpperCase()}. Draining the queue in order.`
                );
            } else {
                addLog(
                    next,
                    "LINK",
                    `Link set to ${network.toUpperCase()}.` +
                        (returned ? " The in-flight message restarted under the new profile." : "") +
                        ` Latency: ${LATENCY[network]} tick${LATENCY[network] === 1 ? "" : "s"} per message.`
                );
            }
            break;
        }

        case "CUT_POWER": {
            if (!next.power) break;
            const returned = requeueInFlight(next);
            next.power = false;
            const records = next.device.length;
            addLog(
                next,
                "POWER",
                `Power cut. ${records} committed ${records === 1 ? "record stays" : "records stay"} on the device` +
                    (returned ? `; ${returned} unacknowledged message returned to the queue.` : ".")
            );
            break;
        }

        case "RESTORE_POWER": {
            if (next.power) break;
            next.power = true;
            addLog(next, "POWER", "Power restored. The queue resumes from where it stopped.");
            break;
        }

        case "SECOND_DEVICE": {
            const id = Number.isInteger(action.id) ? action.id : 3;
            const row = next.device.find((record) => record.id === id);
            if (!row) {
                addLog(next, "REFUSED", `No record #${pad(id)} exists on this ledger.`);
                break;
            }
            if (
                next.conflict ||
                next.outbox.some((message) => message.kind === "conflict" && message.id === id)
            ) {
                addLog(next, "REFUSED", `A conflict for #${pad(id)} is already on the record.`);
                break;
            }

            const proposedQty = row.qty + 7;
            const proposedVersion = row.version + 1;
            const seq = next.nextSeq;
            next.outbox.push({
                id,
                seq,
                key: keyFor(next.seed, seq) + "-b",
                kind: "conflict",
                name: row.name,
                qty: proposedQty,
                version: proposedVersion,
                state: "QUEUED",
                tries: 0,
                deliverAt: null,
                replayed: false,
                duplicate: false
            });
            next.nextSeq += 1;
            addLog(
                next,
                "CONFLICT",
                `A second device queued #${pad(id)} = ${proposedQty} (v${proposedVersion}) ` +
                    `against the server's ${row.qty} (v${row.version}).`
            );
            break;
        }

        case "TICK": {
            next.tick += 1;
            if (next.power && next.network !== "offline") {
                const flying = next.outbox.find((message) => message.state === "IN_FLIGHT");
                if (flying && next.tick >= flying.deliverAt) {
                    deliver(next, flying);
                }
                if (!next.outbox.some((message) => message.state === "IN_FLIGHT")) {
                    const queued = next.outbox.find((message) => message.state === "QUEUED");
                    if (queued) {
                        queued.state = "IN_FLIGHT";
                        queued.deliverAt = next.tick + LATENCY[next.network];
                        addLog(
                            next,
                            "SEND",
                            `#${pad(queued.seq)} ${queued.name} × ${queued.qty} sent at ${next.network.toUpperCase()}.`,
                            queued.id
                        );
                    }
                }
            }
            break;
        }

        default:
            break;
    }

    next.counters.lost = auditLost(next);
    return next;
}

export function tick(state) {
    return reduce(state, { type: "TICK" });
}
