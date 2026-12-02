/**
 * /approach/ — a constraint-driven architecture drawing.
 *
 * Deterministic: the same process + constraints always produce the same
 * diagram, the same build order and the same shareable URL. No network,
 * no analytics, no library.
 */
(function () {
    'use strict';

    var NS = 'http://www.w3.org/2000/svg';

    var PROCESS = {
        attendance: {
            label: 'Attendance register',
            short: 'Attendance',
            capture: ['Roll call, one tap', 'per student'],
            export: ['CSV + PDF', 'Register per course'],
            sync: ['Session deltas', 'New marks only'],
            syncNote: 'Only new marks travel, never the whole register.',
            central: ['Sessions + register', 'One row per student'],
            merge: ['Key: student + session', 'No last-write-wins'],
            mergeKey: 'student + session',
            mergeRule: 'The first valid mark wins, and a later correction needs a reason.',
            record: 'the student, the session and the mark'
        },
        measurements: {
            label: 'Tailoring measurements',
            short: 'Measurements',
            capture: ['Measurement card', 'landmarks, not lengths'],
            export: ['Cut sheet + summary', 'Printable, shareable'],
            sync: ['Customer deltas', 'One record at a time'],
            syncNote: 'Each change carries the customer id, so two orders for one person converge.',
            central: ['Customers + orders', 'Balance stays visible'],
            merge: ['Key: customer + landmark', 'Re-measure wins'],
            mergeKey: 'customer + landmark',
            mergeRule: 'A re-measure wins on the fields it changes, and the old value is kept.',
            record: 'the customer, the landmark set and the order'
        },
        stock: {
            label: 'Stock and sales book',
            short: 'Stock',
            capture: ['Sale or delivery', 'scan, count, confirm'],
            export: ['Stock + sales CSV', 'Reconciles to the shelf'],
            sync: ['Movement log', 'Append, never overwrite'],
            syncNote: 'Movements append, so a retry cannot double-count stock.',
            central: ['SKUs + movements', 'One ledger, many phones'],
            merge: ['Key: movement id', 'Both counts kept'],
            mergeKey: 'movement id',
            mergeRule: 'Movements append, so two conflicting counts are both kept.',
            record: 'the item, the movement and the balance'
        },
        receipts: {
            label: 'Receipts and invoices',
            short: 'Receipts',
            capture: ['Receipt', 'amount, payer, purpose'],
            export: ['PDF + CSV', 'Same numbers as the app'],
            sync: ['Issued receipts', 'Gap-free numbering'],
            syncNote: 'Receipt numbers are allocated per phone, so a sync never renumbers.',
            central: ['Receipt register', 'Searchable by number'],
            merge: ['Key: receipt number', 'Per-phone blocks'],
            mergeKey: 'receipt number',
            mergeRule: 'Each phone owns a number block, so a number is never reassigned.',
            record: 'the number, the amount and the payer'
        },
        logs: {
            label: 'Generator / equipment logs',
            short: 'Equipment logs',
            capture: ['Reading', 'hour meter, fuel, fault'],
            export: ['Service log PDF', 'For the mechanic or auditor'],
            sync: ['Append-only readings', 'No edits after the fact'],
            syncNote: 'Readings carry the device clock, so order survives a week offline.',
            central: ['Equipment history', 'One timeline per unit'],
            merge: ['Key: unit + time', 'Readings append'],
            mergeKey: 'unit + reading time',
            mergeRule: 'Readings only append; a correction is another reading.',
            record: 'the unit, the reading and the timestamp'
        }
    };

    var PRESETS = {
        tailor: {
            process: 'measurements',
            on: ['offline', 'power', 'audit', 'multi']
        },
        hall: {
            process: 'attendance',
            on: ['offline', 'multi', 'remote', 'lowend']
        },
        gen: {
            process: 'logs',
            on: ['offline', 'power', 'audit', 'lowend']
        }
    };

    var KEYS = ['offline', 'power', 'audit', 'multi', 'remote', 'lowend'];

    var LABEL = {
        offline: 'network disappears for hours',
        power: 'power cuts mid-entry',
        audit: 'records must survive a dispute',
        multi: 'several devices edit the same record',
        remote: 'someone off-site needs to see it',
        lowend: 'cheap phones on 2G'
    };

    var PROCESS_SELECT = document.getElementById('ap-process');
    var DRAWING = document.getElementById('ap-drawing');
    var SUMMARY = document.getElementById('ap-summary');
    var PERMALINK = document.getElementById('ap-permalink');
    var PLAN = document.getElementById('ap-plan');
    var STATUS = document.getElementById('ap-status');
    var SVG = document.getElementById('ap-diagram');
    var TITLE = document.getElementById('ap-diagram-title');
    var DESC = document.getElementById('ap-diagram-desc');
    var COPY = document.getElementById('ap-copy');
    var RESET = document.getElementById('ap-reset');

    if (!PROCESS_SELECT || !DRAWING || !SVG) return;

    var checks = {};

    KEYS.forEach(function (key) {
        checks[key] = document.getElementById('ap-c-' + key);
    });

    /* --------------------------------------------------------------- state */

    function state() {
        var process = PROCESS_SELECT.value in PROCESS ? PROCESS_SELECT.value : 'attendance';
        var on = {};
        var list = [];

        KEYS.forEach(function (key) {
            var checked = !!(checks[key] && checks[key].checked);
            on[key] = checked;
            if (checked) list.push(key);
        });

        var hasServer = on.remote || on.multi;

        return {
            process: process,
            config: PROCESS[process],
            on: on,
            list: list,
            hasServer: hasServer,
            hasOutbox: on.offline && hasServer,
            hasExport: on.audit,
            hasMerge: on.multi,
            hasSync: hasServer,
            hasCentral: hasServer
        };
    }

    /* ------------------------------------------------------------ svg bits */

    function svgEl(name, attrs) {
        var node = document.createElementNS(NS, name);
        Object.keys(attrs || {}).forEach(function (key) {
            node.setAttribute(key, attrs[key]);
        });
        return node;
    }

    function text(x, y, className, value) {
        var node = svgEl('text', { x: x, y: y, class: className });
        node.textContent = value;
        return node;
    }

    function node(spec) {
        var group = svgEl('g', { class: 'd-node' + (spec.tag ? ' d-node--required' : '') + (spec.ghost ? ' d-node--ghost' : '') });

        group.appendChild(svgEl('rect', {
            x: spec.x,
            y: spec.y,
            width: spec.w,
            height: spec.h,
            class: 'd-box'
        }));

        if (spec.tag) {
            group.appendChild(text(spec.x + 12, spec.y + 15, 'd-tag', spec.tag));
        }

        group.appendChild(text(
            spec.x + 12,
            spec.y + (spec.tag ? 36 : 28),
            'd-title',
            spec.title
        ));

        (spec.sub || []).forEach(function (line, index) {
            group.appendChild(text(
                spec.x + 12,
                spec.y + (spec.tag ? 53 : 46) + index * 13,
                'd-sub',
                line
            ));
        });

        return group;
    }

    function path(points, options) {
        var d = points.map(function (point, index) {
            return (index === 0 ? 'M' : 'L') + point[0] + ' ' + point[1];
        }).join(' ');

        return svgEl('path', {
            d: d,
            class: 'd-link' + (options && options.dashed ? ' d-link--dashed' : ''),
            'marker-end': options && options.arrow === false ? '' : 'url(#ap-arrow)'
        });
    }

    function frame(x, y, w, h, label, muted) {
        var group = svgEl('g', { class: 'd-frame' + (muted ? ' d-frame--muted' : '') });
        group.appendChild(svgEl('rect', {
            x: x, y: y, width: w, height: h, class: 'd-frame-box'
        }));
        group.appendChild(text(x + 16, y + 20, 'd-frame-label', label));
        return group;
    }

    /* -------------------------------------------------------------- render */

    function render(announce) {
        var current = state();
        var config = current.config;

        DRAWING.textContent = '';

        var defs = svgEl('defs');
        var marker = svgEl('marker', {
            id: 'ap-arrow',
            markerWidth: '7',
            markerHeight: '7',
            refX: '6',
            refY: '3',
            orient: 'auto',
            markerUnits: 'userSpaceOnUse'
        });
        marker.appendChild(svgEl('path', { d: 'M0 0 L6 3 L0 6 z', class: 'd-arrow-head' }));
        defs.appendChild(marker);
        DRAWING.appendChild(defs);

        var frameBottom = current.hasExport ? 300 : 226;
        var serverHeight = current.hasMerge ? 300 : 226;
        var totalHeight = Math.max(18 + frameBottom, current.hasServer ? 18 + serverHeight : 244) + 26;

        SVG.setAttribute('viewBox', '0 0 760 ' + totalHeight);

        /* boundaries */
        DRAWING.appendChild(frame(16, 18, 404, frameBottom, 'DEVICE · THE PHONE THEY ALREADY OWN'));

        if (current.hasServer) {
            DRAWING.appendChild(frame(460, 18, 284, serverHeight, 'SERVER · YOURS, NOT A SUBSCRIPTION'));
        } else {
            DRAWING.appendChild(frame(460, 18, 284, 226, 'SERVER · NOT REQUIRED', true));
        }

        /* links first so boxes sit on top */
        var links = svgEl('g', { class: 'd-links' });
        links.appendChild(path([[126, current.on.lowend ? 124 : 118], [126, 140]]));

        var trunk = current.hasServer ? [[430, 178], [430, 83], [488, 83]] : null;

        if (current.hasOutbox) {
            links.appendChild(path([[206, 178], [238, 178]]));
            links.appendChild(path([[394, 178]].concat(trunk)));
        } else if (current.hasServer) {
            links.appendChild(path([[206, 178]].concat(trunk)));
        }

        if (current.hasServer) {
            links.appendChild(path([[602, 118], [602, 140]]));

            if (current.hasMerge) {
                links.appendChild(path([[602, 216], [602, 232]]));
            }
        }

        if (current.hasExport) {
            links.appendChild(path([[126, 216], [126, 232]]));
        }

        DRAWING.appendChild(links);

        /* nodes */
        DRAWING.appendChild(node({
            x: 44, y: 48, w: 162, h: current.on.lowend ? 76 : 70,
            title: 'Capture',
            tag: current.on.lowend ? 'BUDGET' : '',
            sub: current.on.lowend
                ? [config.capture[0], '1 GB RAM · 2G budget']
                : config.capture
        }));

        DRAWING.appendChild(node({
            x: 44, y: 140, w: 162, h: 76,
            title: 'Local store',
            tag: current.on.offline || current.on.power ? 'REQUIRED' : '',
            sub: ['SQLite · WAL', current.on.power ? 'Commit survives a cut' : 'Commit before the screen']
        }));

        if (current.hasOutbox) {
            DRAWING.appendChild(node({
                x: 238, y: 140, w: 156, h: 76,
                title: 'Outbox',
                tag: 'REQUIRED',
                sub: ['Queued writes', 'Survives a restart']
            }));
        }

        if (current.hasExport) {
            DRAWING.appendChild(node({
                x: 44, y: 232, w: 162, h: 76,
                title: 'Export',
                tag: 'REQUIRED',
                sub: config.export
            }));
        }

        if (current.hasServer) {
            DRAWING.appendChild(node({
                x: 488, y: 48, w: 228, h: 70,
                title: 'Sync endpoint',
                sub: config.sync
            }));

            if (current.hasMerge) {
                DRAWING.appendChild(node({
                    x: 488, y: 140, w: 228, h: 76,
                    title: 'Merge rule',
                    tag: 'REQUIRED',
                    sub: config.merge
                }));
            }

            DRAWING.appendChild(node({
                x: 488, y: current.hasMerge ? 232 : 140, w: 228, h: 76,
                title: 'Central store',
                sub: config.central
            }));
        } else {
            DRAWING.appendChild(node({
                x: 488, y: 48, w: 228, h: 70,
                title: 'No sync',
                ghost: true,
                sub: ['One store per phone', 'Sharing happens by export']
            }));
        }

        /* prose for assistive tech */
        TITLE.textContent = 'Architecture for ' + config.label.toLowerCase() + ', ' + (current.list.length || 'no') + ' constraints';
        DESC.textContent = describe(current);

        /* summary + permalink */
        var count = 2 + (current.hasOutbox ? 1 : 0) + (current.hasExport ? 1 : 0) + (current.hasServer ? 2 : 0) + (current.hasMerge ? 1 : 0);
        var constraintText = current.list.length === 0
            ? 'no constraints selected'
            : current.list.length + (current.list.length === 1 ? ' constraint' : ' constraints');

        SUMMARY.textContent = config.short + ' · ' + constraintText + ' · ' + count +
            ' components, ' + (current.hasServer ? 'one service you own' : 'no third-party services') + '.';

        PERMALINK.href = queryFor(current) || window.location.pathname;

        renderPlan(current);

        if (announce) {
            STATUS.textContent = 'Updated: ' + config.short.toLowerCase() + ', ' + constraintText + '.';
        }
    }

    function describe(current) {
        var parts = [];
        parts.push('A phone captures ' + current.config.record + ' and commits it to a local store.');
        if (current.on.power) parts.push('The store is in WAL mode so a power cut does not lose the last commit.');
        if (current.hasOutbox) parts.push('Because the network disappears, writes queue in an outbox and drain when a link returns.');
        if (current.hasServer) parts.push('A sync endpoint exchanges only changes with your own central store.');
        if (current.hasMerge) parts.push('A deterministic merge rule decides between two devices, and surfaces the conflict instead of overwriting.');
        if (current.on.lowend) parts.push('The capture screen is budgeted for a 1 GB phone on a 2G connection.');
        if (current.hasExport) parts.push('Records export as CSV and PDF with append-only identifiers.');
        if (!current.hasServer) parts.push('No server is drawn because no constraint requires one.');
        return parts.join(' ');
    }

    /* ---------------------------------------------------------------- plan */

    function renderPlan(current) {
        var config = current.config;
        var steps = [];

        steps.push({
            title: 'Start at the record, not the screen.',
            body: 'Model ' + config.record + ' first. One screen, one action, only the fields the paper had — ' +
                'everything else is a report.'
        });

        if (current.on.multi) {
            steps.push({
                title: 'Decide the merge before the second phone.',
                body: 'Two devices can edit the same record, so the rule has to exist on day one. ' +
                    'Key: ' + config.mergeKey + '. ' + config.mergeRule + ' ' +
                    'Last-write-wins silently erases a colleague\u2019s correction.'
            });
        }

        steps.push({
            title: 'Make the phone the source of truth.',
            body: current.on.power
                ? 'SQLite in WAL mode, committed before the interface claims success. A dead battery costs the last tap, not the day\u2019s records.'
                : 'A local store on the phone, written before anything is sent. A dropped request must never block the person holding it.'
        });

        if (current.hasOutbox) {
            steps.push({
                title: 'Queue writes in an outbox.',
                body: 'Each write gets an id and a sequence. The outbox drains when a link returns, retries in order, and survives a restart mid-sync.'
            });
        } else if (current.hasServer) {
            steps.push({
                title: 'Write through, with one honest retry.',
                body: 'No queue to maintain. If the request fails, the screen says so instead of pretending, and the record is still on the device.'
            });
        } else {
            steps.push({
                title: 'Keep the whole system on the device.',
                body: 'No server, no sync, no subscription to renew. Sharing happens through export, which also means nothing leaves the shop unless someone asks.'
            });
        }

        if (current.hasServer) {
            steps.push({
                title: 'Sync only what changed.',
                body: config.syncNote + ' Full-table uploads are what make a 2G connection feel broken.'
            });
        }

        if (current.hasExport) {
            steps.push({
                title: 'Make export boring and provable.',
                body: 'Append-only ids, timestamps, and a CSV or PDF that opens without this software. If a dispute arrives in two years, the file has to still make sense.'
            });
        }

        if (current.on.lowend) {
            steps.push({
                title: 'Test on the cheapest phone you own.',
                body: '1GB of RAM, a cracked screen, 2G. If the first screen takes more than a few seconds there, it is not finished.'
            });
        }

        PLAN.textContent = '';

        steps.forEach(function (step) {
            var item = document.createElement('li');
            var heading = document.createElement('h3');
            var body = document.createElement('p');

            heading.textContent = step.title;
            body.textContent = step.body;

            item.appendChild(heading);
            item.appendChild(body);
            PLAN.appendChild(item);
        });
    }

    /* ---------------------------------------------------------------- copy */

    function brief(current) {
        var config = current.config;
        var lines = [];

        lines.push('Approach brief — ' + config.label);
        lines.push('Constraints: ' + (current.list.length ? current.list.map(function (key) {
            return LABEL[key];
        }).join('; ') : 'none selected'));
        lines.push('');
        var route = ['capture', 'local store'];

        if (current.hasOutbox) route.push('outbox');

        if (current.hasServer) {
            route.push('sync');

            if (current.hasMerge) route.push('merge rule');

            route.push('central store');
        }

        lines.push('Path: ' + route.join(' → '));
        if (current.hasExport) lines.push('Export: ' + config.export.join(' · '));
        lines.push('');
        lines.push('Build order:');

        Array.prototype.forEach.call(PLAN.children, function (item, index) {
            var heading = item.querySelector('h3');
            var body = item.querySelector('p');
            lines.push(
                String(index + 1).padStart(2, '0') + '. ' + heading.textContent + ' ' + body.textContent
            );
        });

        lines.push('');
        lines.push('No third-party services. Reasoning aid, not a quote.');
        lines.push('intitech.dev/approach/' + queryFor(current));

        return lines.join('\n');
    }

    /* ----------------------------------------------------------------- url */

    function queryFor(current) {
        var params = [];

        if (current.process !== 'attendance') params.push('p=' + current.process);
        if (current.list.length) params.push('c=' + current.list.join('.'));

        return params.length ? '?' + params.join('&') : '';
    }

    function applyQuery() {
        var params = new URLSearchParams(window.location.search);
        var process = params.get('p');
        var constraints = params.get('c');

        if (process && process in PROCESS) {
            PROCESS_SELECT.value = process;
        }

        if (constraints) {
            var picked = constraints.split(/[.,+]/).filter(function (key) {
                return KEYS.indexOf(key) !== -1;
            });

            KEYS.forEach(function (key) {
                if (checks[key]) checks[key].checked = picked.indexOf(key) !== -1;
            });
        }
    }

    function pushQuery() {
        if (!window.history || typeof window.history.replaceState !== 'function') return;

        try {
            window.history.replaceState(null, '', window.location.pathname + queryFor(state()));
        } catch (error) {
            /* file:// or a blocked history API — the permalink below still works. */
        }
    }

    /* -------------------------------------------------------------- events */

    var announce = false;

    function onChange() {
        render(announce);
        pushQuery();
    }

    PROCESS_SELECT.addEventListener('change', function () {
        announce = true;
        onChange();
    });

    KEYS.forEach(function (key) {
        if (!checks[key]) return;
        checks[key].addEventListener('change', function () {
            announce = true;
            onChange();
        });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-preset]'), function (button) {
        button.addEventListener('click', function () {
            var preset = PRESETS[button.getAttribute('data-preset')];
            if (!preset) return;

            PROCESS_SELECT.value = preset.process;
            KEYS.forEach(function (key) {
                if (checks[key]) checks[key].checked = preset.on.indexOf(key) !== -1;
            });

            announce = true;
            onChange();
            STATUS.textContent = 'Loaded: ' + button.textContent + '.';
        });
    });

    RESET.addEventListener('click', function () {
        PROCESS_SELECT.value = 'attendance';
        KEYS.forEach(function (key) {
            if (checks[key]) checks[key].checked = ['offline', 'power', 'audit', 'remote'].indexOf(key) !== -1;
        });

        announce = true;
        onChange();
        STATUS.textContent = 'Reset to the default case.';
    });

    COPY.addEventListener('click', function () {
        var payload = brief(state());

        function fallback() {
            STATUS.textContent = 'Copy was refused. Select the plan above, or use the permalink.';
        }

        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
            fallback();
            return;
        }

        navigator.clipboard.writeText(payload).then(function () {
            STATUS.textContent = 'Brief copied — constraints, path and build order.';
        }, fallback);
    });

    if (PERMALINK) {
        PERMALINK.addEventListener('click', function (event) {
            if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') return;
            event.preventDefault();
            navigator.clipboard.writeText(PERMALINK.href).then(function () {
                STATUS.textContent = 'State link copied.';
            }, function () {
                window.location.href = PERMALINK.href;
            });
        });
    }

    applyQuery();
    render(false);
})();
