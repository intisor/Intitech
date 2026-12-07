/**
 * Proof console: throttle, theft and tamper, plus a live page-weight
 * reading from the Performance API. No dependencies, no network.
 */
(function () {
    'use strict';

    var root = document.getElementById('proof-demo');

    if (!root) return;

    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-proof-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-proof-panel]'));

    function show(name) {
        tabs.forEach(function (tab) {
            tab.setAttribute('aria-pressed', String(tab.getAttribute('data-proof-tab') === name));
        });
        panels.forEach(function (panel) {
            panel.hidden = panel.getAttribute('data-proof-panel') !== name;
        });
    }

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            show(tab.getAttribute('data-proof-tab'));
        });
    });

    /* ------------------------------------------------------------ throttle */

    var records = [];
    var link = '3g';
    var lastWrite = 0;

    var track = document.getElementById('throttle-track');
    var writeBtn = document.getElementById('throttle-write');
    var syncBtn = document.getElementById('throttle-sync');
    var resetBtn = document.getElementById('throttle-reset');
    var countOut = document.getElementById('throttle-count');
    var queueOut = document.getElementById('throttle-queue');
    var timeOut = document.getElementById('throttle-time');
    var throttleStatus = document.getElementById('throttle-status');
    var linkButtons = Array.prototype.slice.call(root.querySelectorAll('[data-link]'));

    function setThrottleStatus(message, tone) {
        throttleStatus.textContent = message;
        throttleStatus.className = 'demo-status' + (tone ? ' is-' + tone : '');
    }

    function queued() {
        return records.filter(function (record) {
            return !record.synced;
        }).length;
    }

    function renderThrottle() {
        track.innerHTML = '';

        records.slice(-12).forEach(function (record) {
            var dot = document.createElement('span');
            dot.className = 'rec-dot ' + (record.synced ? 'is-synced' : 'is-queued');
            dot.textContent = String(record.id);
            track.appendChild(dot);
        });

        countOut.textContent = String(records.length);
        queueOut.textContent = String(queued());
        timeOut.textContent = lastWrite ? lastWrite + ' ms' : '--';
        syncBtn.disabled = queued() === 0;
    }

    writeBtn.addEventListener('click', function () {
        var ms = 2 + Math.floor(Math.random() * 4);
        var synced = link !== 'offline';
        lastWrite = ms;
        records.push({ synced: synced, id: records.length + 1 });
        setThrottleStatus(
            synced
                ? 'Committed on the device in ' + ms + ' ms (model). The sync ran after.'
                : 'Committed on the device in ' + ms + ' ms (model). Queued for the link.',
            synced ? 'good' : 'warn'
        );
        renderThrottle();
    });

    linkButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            link = button.getAttribute('data-link');
            linkButtons.forEach(function (other) {
                other.setAttribute('aria-pressed', String(other === button));
            });
            setThrottleStatus(
                link === 'offline'
                    ? 'Link down. The next writes queue on the device.'
                    : 'Link up. Press reconnect to drain the queue.'
            );
            renderThrottle();
        });
    });

    syncBtn.addEventListener('click', function () {
        records.forEach(function (record) {
            record.synced = true;
        });
        setThrottleStatus('Queue drained in order. One record per write, no duplicates.', 'good');
        renderThrottle();
    });

    resetBtn.addEventListener('click', function () {
        records = [];
        lastWrite = 0;
        link = '3g';
        linkButtons.forEach(function (button) {
            button.setAttribute('aria-pressed', String(button.getAttribute('data-link') === '3g'));
        });
        setThrottleStatus('Modelled. The write path is the claim, not the milliseconds.');
        renderThrottle();
    });

    renderThrottle();

    /* --------------------------------------------------------------- steal */

    var stealBtn = document.getElementById('steal-toggle');
    var stealCard = document.getElementById('steal-card');
    var stealCap = document.getElementById('steal-cap');
    var stealName = document.getElementById('steal-name');
    var stealLine = document.getElementById('steal-line');
    var stealNote = document.getElementById('steal-note');
    var stealDb = document.getElementById('steal-db');
    var stealSession = document.getElementById('steal-session');
    var stealKey = document.getElementById('steal-key');
    var stealWipe = document.getElementById('steal-wipe');
    var stealStatus = document.getElementById('steal-status');
    var stolen = false;

    stealBtn.addEventListener('click', function () {
        stolen = !stolen;
        stealBtn.setAttribute('aria-pressed', String(stolen));
        stealBtn.textContent = stolen ? 'Give it back' : 'Steal the phone';
        stealCard.classList.toggle('is-stolen', stolen);

        stealCap.textContent = stolen ? 'In a stranger’s hand' : 'On the counter';
        stealName.textContent = stolen ? 'ae3f…9c1d' : 'Ada Okafor';
        stealLine.textContent = stolen ? '██████ · ██' : '₦18,400 · 14 Mar';
        stealNote.textContent = stolen
            ? 'Ciphertext. The key is not on the device.'
            : 'Readable while the app is open.';

        stealDb.textContent = stolen ? 'Ciphertext (SQLCipher)' : 'Encrypted at rest';
        stealSession.textContent = stolen ? 'Revoked on next sync' : 'Active';
        stealKey.textContent = stolen ? 'Not on the device' : 'On the server';
        stealWipe.textContent = stolen ? 'Queued' : 'Standing';

        stealStatus.textContent = stolen
            ? 'No readable names. The session dies and a wipe waits for the next sync.'
            : 'Nothing is readable without the PIN.';
        stealStatus.className = 'demo-status' + (stolen ? ' is-bad' : '');
    });

    /* -------------------------------------------------------------- tamper */

    var row = document.getElementById('tamper-row');
    var amountCell = document.getElementById('tamper-amount');
    var hashCell = document.getElementById('tamper-hash');
    var editBtn = document.getElementById('tamper-edit');
    var tamperReset = document.getElementById('tamper-reset');
    var tamperStatus = document.getElementById('tamper-status');
    var baseAmount = 18400;
    var amount = baseAmount;

    function hash(text) {
        var value = 0x811c9dc5;
        for (var i = 0; i < text.length; i += 1) {
            value ^= text.charCodeAt(i);
            value = Math.imul(value, 0x01000193) >>> 0;
        }
        return ('0000000' + value.toString(16)).slice(-8);
    }

    function paintTamper() {
        amountCell.textContent = '₦' + new Intl.NumberFormat('en-NG').format(amount);
        hashCell.textContent = hash('14 Mar|Ada Okafor|' + amount);
        row.classList.toggle('is-tampered', amount !== baseAmount);
        editBtn.textContent = amount === baseAmount ? 'Edit amount' : 'Edit again';
    }

    editBtn.addEventListener('click', function () {
        amount += 5000;
        paintTamper();
        tamperStatus.textContent = 'Amount changed after signing. The hash no longer matches.';
        tamperStatus.className = 'demo-status is-bad';
    });

    tamperReset.addEventListener('click', function () {
        amount = baseAmount;
        paintTamper();
        tamperStatus.textContent = 'Restored. Four fields, one matching hash.';
        tamperStatus.className = 'demo-status is-good';
    });

    paintTamper();

    /* ------------------------------------------------------------ measured */

    var mRequests = document.getElementById('m-requests');
    var mBytes = document.getElementById('m-bytes');
    var mNodes = document.getElementById('m-nodes');
    var mTtfb = document.getElementById('m-ttfb');
    var mNote = document.getElementById('m-note');
    var mAgain = document.getElementById('m-remeasure');

    function measure() {
        var nav = performance.getEntriesByType('navigation')[0];
        var resources = performance.getEntriesByType('resource');
        var bytes = resources.reduce(function (sum, entry) {
            return sum + (entry.transferSize || entry.encodedBodySize || entry.decodedBodySize || 0);
        }, 0);
        var docBytes = nav ? (nav.transferSize || nav.encodedBodySize || nav.decodedBodySize || 0) : 0;

        mRequests.textContent = String(resources.length + 1);
        mBytes.textContent = ((bytes + docBytes) / 1024).toFixed(1) + ' KB';
        mNodes.textContent = String(document.getElementsByTagName('*').length);
        mTtfb.textContent = nav && nav.responseStart > 0
            ? Math.round(nav.responseStart - nav.startTime) + ' ms'
            : '--';

        mNote.textContent = 'Measured in this browser at ' + new Date().toLocaleTimeString() +
            '. Cache-aware; numbers move with connection and cache.';
    }

    mAgain.addEventListener('click', measure);
    measure();
})();
