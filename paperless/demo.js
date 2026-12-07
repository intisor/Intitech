/**
 * Process demos: roll call, measurement rig, ledger tamper check.
 * No dependencies, no network, no images. Every number is modelled from
 * what you click, and the page says so.
 */
(function () {
    'use strict';

    var NIARA = new Intl.NumberFormat('en-NG');

    function naira(value) {
        return '₦' + NIARA.format(value);
    }

    /* ---------------------------------------------------------- roll call */

    var att = document.getElementById('attendance-demo');

    if (att) {
        var seats = Array.prototype.slice.call(att.querySelectorAll('.seat'));
        var attModes = Array.prototype.slice.call(att.querySelectorAll('[data-att-mode]'));
        var attPresent = document.getElementById('att-present');
        var attVerified = document.getElementById('att-verified');
        var attTime = document.getElementById('att-time');
        var attStatus = document.getElementById('att-status');
        var attRun = document.getElementById('att-run');
        var attForge = document.getElementById('att-forge');
        var attReset = document.getElementById('att-reset');
        var attMode = 'paper';

        function isPressed(seat) {
            return seat.getAttribute('aria-pressed') === 'true';
        }

        function setStatus(message, tone) {
            attStatus.textContent = message;
            attStatus.className = 'demo-status' + (tone ? ' is-' + tone : '');
        }

        function renderAtt() {
            var present = seats.filter(isPressed).length;
            attPresent.textContent = String(present);
            attVerified.textContent = String(attMode === 'live' ? present : 0);
            attTime.textContent = present === 0
                ? 'n/a'
                : attMode === 'paper'
                    ? '25 min'
                    : Math.max(1, Math.round(present * 0.5)) + 's';
        }

        function clearSeats() {
            seats.forEach(function (seat) {
                seat.setAttribute('aria-pressed', 'false');
                seat.classList.remove('is-forged');
            });
        }

        function setAttMode(next) {
            attMode = next;
            attModes.forEach(function (button) {
                button.setAttribute('aria-pressed', String(button.getAttribute('data-att-mode') === next));
            });
            attForge.textContent = next === 'paper' ? 'Sign for a friend' : 'Try a proxy';
            attRun.textContent = next === 'paper' ? 'Pass the sheet' : 'Open session';
            clearSeats();
            renderAtt();
            setStatus(
                next === 'paper'
                    ? 'Paper mode: a signature is the only evidence.'
                    : 'Live mode: every check-in carries the seat’s own token.'
            );
        }

        seats.forEach(function (seat) {
            seat.addEventListener('click', function () {
                seat.setAttribute('aria-pressed', String(!isPressed(seat)));
                seat.classList.remove('is-forged');
                renderAtt();
            });
        });

        attModes.forEach(function (button) {
            button.addEventListener('click', function () {
                setAttMode(button.getAttribute('data-att-mode'));
            });
        });

        attForge.addEventListener('click', function () {
            if (attMode === 'live') {
                setStatus('Blocked. The token belongs to the seat, not the signature.', 'bad');
                return;
            }

            var free = seats.filter(function (seat) {
                return !isPressed(seat);
            });

            if (!free.length) {
                setStatus('Everyone is already marked present.', 'warn');
                return;
            }

            var target = free[Math.floor(Math.random() * free.length)];
            target.setAttribute('aria-pressed', 'true');
            target.classList.add('is-forged');
            renderAtt();
            setStatus('One signature added by the row behind. The sheet cannot tell.', 'bad');
        });

        attRun.addEventListener('click', function () {
            var take = attMode === 'paper' ? 18 : 24;
            var order = seats.slice().sort(function () {
                return Math.random() - 0.5;
            });

            clearSeats();

            order.forEach(function (seat, index) {
                if (index < take) {
                    seat.setAttribute('aria-pressed', 'true');
                }
            });

            if (attMode === 'paper') {
                var spare = seats.filter(function (seat) {
                    return !isPressed(seat);
                })[0];
                if (spare) {
                    spare.setAttribute('aria-pressed', 'true');
                    spare.classList.add('is-forged');
                }
                setStatus('Twenty-five minutes later: 19 marks, one of them signed for a friend.', 'bad');
            } else {
                setStatus('Twenty-four check-ins from their own seats. The roll closes in under a minute.', 'good');
            }

            renderAtt();
        });

        attReset.addEventListener('click', function () {
            clearSeats();
            renderAtt();
            setStatus('Cleared. Start again.');
        });

        renderAtt();
    }

    /* ------------------------------------------------------- measurement rig */

    var tai = document.getElementById('tailoring-demo');

    if (tai) {
        var tName = document.getElementById('t-name');
        var tCardName = document.getElementById('t-card-name');
        var tChest = document.getElementById('t-chest');
        var tWaist = document.getElementById('t-waist');
        var tSleeve = document.getElementById('t-sleeve');
        var tChestOut = document.getElementById('t-chest-out');
        var tWaistOut = document.getElementById('t-waist-out');
        var tSleeveOut = document.getElementById('t-sleeve-out');
        var tCutChest = document.getElementById('cut-chest');
        var tCutWaist = document.getElementById('cut-waist');
        var tCutSleeve = document.getElementById('cut-sleeve');
        var tCutShoulder = document.getElementById('cut-shoulder');
        var tHand = document.getElementById('t-hand');
        var tCommit = document.getElementById('t-commit');
        var tStatus = document.getElementById('t-status');

        var rigBody = document.getElementById('rig-body');
        var rigShoulderLine = document.getElementById('rig-shoulder-line');
        var rigChestLine = document.getElementById('rig-chest-line');
        var rigWaistLine = document.getElementById('rig-waist-line');
        var rigShoulderDot = document.getElementById('rig-shoulder-dot');
        var rigChestDot = document.getElementById('rig-chest-dot');
        var rigWaistDot = document.getElementById('rig-waist-dot');
        var rigSleeve = document.getElementById('rig-sleeve');
        var rigSleeveDot = document.getElementById('rig-sleeve-dot');

        var CX = 110;
        var ambiguous = false;

        function setTaiStatus(message, tone) {
            tStatus.textContent = message;
            tStatus.className = 'demo-status' + (tone ? ' is-' + tone : '');
        }

        function drawRig(chest, waist, sleeve) {
            var shoulder = 14 + (chest - 70) * 0.5;
            var chestHalf = 16 + (chest - 70) * 0.55;
            var waistHalf = 13 + (waist - 60) * 0.55;
            var hipHalf = waistHalf + 6;
            var sleeveEnd = 70 + (sleeve - 52) * 2.4;

            rigBody.setAttribute(
                'd',
                'M ' + (CX - shoulder) + ' 70' +
                ' L ' + (CX + shoulder) + ' 70' +
                ' L ' + (CX + chestHalf) + ' 118' +
                ' L ' + (CX + waistHalf) + ' 188' +
                ' L ' + (CX + hipHalf) + ' 232' +
                ' L ' + CX + ' 244' +
                ' L ' + (CX - hipHalf) + ' 232' +
                ' L ' + (CX - waistHalf) + ' 188' +
                ' L ' + (CX - chestHalf) + ' 118 Z'
            );

            rigShoulderLine.setAttribute('x1', CX - shoulder);
            rigShoulderLine.setAttribute('x2', CX + shoulder);
            rigChestLine.setAttribute('x1', CX - chestHalf);
            rigChestLine.setAttribute('x2', CX + chestHalf);
            rigWaistLine.setAttribute('x1', CX - waistHalf);
            rigWaistLine.setAttribute('x2', CX + waistHalf);

            rigShoulderDot.setAttribute('cx', CX - shoulder);
            rigShoulderDot.setAttribute('cy', 70);
            rigChestDot.setAttribute('cx', CX + chestHalf);
            rigChestDot.setAttribute('cy', 118);
            rigWaistDot.setAttribute('cx', CX - waistHalf);
            rigWaistDot.setAttribute('cy', 188);

            rigSleeve.setAttribute('x1', CX - shoulder);
            rigSleeve.setAttribute('y1', 70);
            rigSleeve.setAttribute('x2', CX - shoulder);
            rigSleeve.setAttribute('y2', sleeveEnd);
            rigSleeveDot.setAttribute('cx', CX - shoulder);
            rigSleeveDot.setAttribute('cy', sleeveEnd);
        }

        function renderTai() {
            var chest = Number(tChest.value);
            var waist = Number(tWaist.value);
            var sleeve = Number(tSleeve.value);

            drawRig(chest, waist, sleeve);

            tChestOut.textContent = ambiguous ? chest + ' / ' + (chest - 6) + '?' : String(chest);
            tWaistOut.textContent = String(waist);
            tSleeveOut.textContent = String(sleeve);

            var chestCut = Math.round(chest / 2 + 6);
            var waistCut = Math.round(waist / 2 + 3);
            var sleeveCut = Math.round(sleeve + 2);
            var shoulderCut = Math.round(chest * 0.37);

            tCutChest.textContent = ambiguous
                ? (chestCut - 3) + '–' + (chestCut + 3) + ' cm'
                : chestCut + ' cm';
            tCutWaist.textContent = waistCut + ' cm';
            tCutSleeve.textContent = sleeveCut + ' cm';
            tCutShoulder.textContent = shoulderCut + ' cm';

            tCardName.textContent = (tName.value.trim() || 'Unnamed customer');

            tai.classList.toggle('is-ambiguous', ambiguous);
        }

        [tChest, tWaist, tSleeve].forEach(function (input) {
            input.addEventListener('input', renderTai);
        });

        tName.addEventListener('input', renderTai);

        tHand.addEventListener('click', function () {
            ambiguous = !ambiguous;
            tHand.setAttribute('aria-pressed', String(ambiguous));
            tHand.textContent = ambiguous ? 'Paper hand: on' : 'Paper hand: off';
            renderTai();
            setTaiStatus(
                ambiguous
                    ? 'Two readings of the same digit. One of them ruins the fabric.'
                    : 'One reading, one record. The rig redraws from it.',
                ambiguous ? 'bad' : ''
            );
        });

        tCommit.addEventListener('click', function () {
            var next = tCommit.getAttribute('aria-pressed') !== 'true';
            tCommit.setAttribute('aria-pressed', String(next));
            tCommit.textContent = next ? 'Record committed' : 'Commit record';
            setTaiStatus(
                next
                    ? 'Stored on device · #ZF-0142 · drains when a link returns.'
                    : 'Nothing has left the device. Commit when the reading is right.',
                next ? 'good' : ''
            );
        });

        renderTai();
    }

    /* -------------------------------------------------------------- ledger */

    var led = document.getElementById('records-demo');

    if (led) {
        var rows = Array.prototype.slice.call(led.querySelectorAll('tbody tr'));
        var recStatus = document.getElementById('rec-status');
        var recVerify = document.getElementById('rec-verify');
        var recReset = document.getElementById('rec-reset');

        function hash(text) {
            var value = 0x811c9dc5;
            for (var i = 0; i < text.length; i += 1) {
                value ^= text.charCodeAt(i);
                value = Math.imul(value, 0x01000193) >>> 0;
            }
            return ('0000000' + value.toString(16)).slice(-8);
        }

        function amountOf(row) {
            return Number(row.getAttribute('data-amount'));
        }

        function valueOf(row) {
            return row.getAttribute('data-date') + '|' + row.getAttribute('data-name') + '|' + amountOf(row);
        }

        function setRecStatus(message, tone) {
            recStatus.textContent = message;
            recStatus.className = 'demo-status' + (tone ? ' is-' + tone : '');
        }

        function paintRow(row) {
            row.querySelector('.amount').textContent = naira(amountOf(row));
            row.querySelector('.hash').textContent = hash(valueOf(row));
        }

        function tamperedCount() {
            return rows.filter(function (row) {
                return row.classList.contains('is-tampered');
            }).length;
        }

        rows.forEach(function (row) {
            var button = row.querySelector('[data-record-edit]');

            row.setAttribute('data-base-amount', row.getAttribute('data-amount'));
            row.setAttribute('data-base-hash', hash(valueOf(row)));
            paintRow(row);

            button.addEventListener('click', function () {
                if (row.classList.contains('is-tampered')) {
                    row.setAttribute('data-amount', row.getAttribute('data-base-amount'));
                    row.classList.remove('is-tampered');
                    button.textContent = 'Edit';
                    paintRow(row);
                    setRecStatus('Restored. The hash matches the signed export again.', 'good');
                    return;
                }

                row.setAttribute('data-amount', String(amountOf(row) + 5000));
                row.classList.add('is-tampered');
                button.textContent = 'Restore';
                paintRow(row);
                setRecStatus('Amount changed after signing. The hash no longer matches.', 'bad');
            });
        });

        recVerify.addEventListener('click', function () {
            var bad = tamperedCount();
            if (bad === 0) {
                setRecStatus(rows.length + ' of ' + rows.length + ' records match the signed export.', 'good');
            } else {
                setRecStatus(bad + ' of ' + rows.length + ' records match. ' + bad + ' changed after signing.', 'bad');
            }
        });

        recReset.addEventListener('click', function () {
            rows.forEach(function (row) {
                row.setAttribute('data-amount', row.getAttribute('data-base-amount'));
                row.classList.remove('is-tampered');
                row.querySelector('[data-record-edit]').textContent = 'Edit';
                paintRow(row);
            });
            setRecStatus('Ledger reset. Four records, four matching hashes.', 'good');
        });
    }
})();
