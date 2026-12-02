/**
 * Paperless page: the audit calculator and the paper-to-record illustration.
 * No dependencies, no network. The calculator is arithmetic over stated
 * assumptions; it is deliberately not a measurement of any business.
 */
(function () {
    'use strict';

    var DAYS = 250;
    var SHEET_COST = 15;
    var CURRENCY = new Intl.NumberFormat('en-NG');

    var PROCESS = {
        attendance: {
            label: 'Daily attendance sheets',
            unit: 'People per day',
            sheetsPerPersonDay: 1 / 20,
            errorRate: 0.02,
            sheetNote: 'one attendance sheet per 20 people per day',
            errorNote: '2% of entries needing a re-check'
        },
        measurements: {
            label: 'Tailoring measurement cards',
            unit: 'Records per day',
            sheetsPerPersonDay: 1,
            errorRate: 0.08,
            sheetNote: 'one measurement card per record',
            errorNote: '8% of cards needing a re-check'
        },
        receipts: {
            label: 'Hand-written receipts / invoices',
            unit: 'Records per day',
            sheetsPerPersonDay: 1,
            errorRate: 0.05,
            sheetNote: 'one receipt per record',
            errorNote: '5% of receipts needing a re-check'
        },
        logbooks: {
            label: 'Equipment logbooks',
            unit: 'Readings per day',
            sheetsPerPersonDay: 0.2,
            errorRate: 0.06,
            sheetNote: 'one logbook page per 5 readings',
            errorNote: '6% of readings needing a re-check'
        }
    };

    /* ------------------------------------------------------------ compile */

    var compile = document.getElementById('compile');
    var compileButton = document.getElementById('compile-run');
    var compileHint = document.getElementById('compile-hint');

    if (compile && compileButton && compileHint) {
        compileButton.addEventListener('click', function () {
            var compiled = compile.classList.toggle('is-compiled');
            compileButton.setAttribute('aria-pressed', String(compiled));
            compileButton.textContent = compiled ? 'Reset the paper' : 'Commit to the ledger';
            compileHint.textContent = compiled
                ? 'Committed on the device. The outbox would carry it when a link returns.'
                : 'No network request. The record commits on the device first.';
        });
    }

    /* --------------------------------------------------------- calculator */

    var calc = document.getElementById('calc');
    if (!calc) return;

    var people = document.getElementById('calc-people');
    var peopleOut = document.getElementById('calc-people-out');
    var peopleLabel = document.getElementById('calc-people-label');
    var processSelect = document.getElementById('calc-process');
    var minutes = document.getElementById('calc-minutes');
    var minutesOut = document.getElementById('calc-minutes-out');
    var rate = document.getElementById('calc-rate');

    var outHours = document.getElementById('calc-hours');
    var outLabour = document.getElementById('calc-labour');
    var outSheets = document.getElementById('calc-sheets');
    var outPaper = document.getElementById('calc-paper');
    var outRework = document.getElementById('calc-rework');
    var assumptions = document.getElementById('calc-assumptions');
    var status = document.getElementById('calc-status');
    var mail = document.getElementById('calc-mail');
    var copy = document.getElementById('calc-copy');

    function clamp(value, min, max, fallback) {
        var number = Number(value);
        if (!isFinite(number)) return fallback;
        return Math.min(max, Math.max(min, number));
    }

    function naira(value) {
        return CURRENCY.format(Math.round(value));
    }

    function current() {
        var key = processSelect.value in PROCESS ? processSelect.value : 'attendance';
        var config = PROCESS[key];
        var count = clamp(people.value, 5, 500, 45);
        var mins = clamp(minutes.value, 5, 120, 35);
        var hourly = clamp(rate.value, 500, 20000, 2000);

        var hours = (count * mins * DAYS) / 60;
        var sheets = count * DAYS * config.sheetsPerPersonDay;
        var rework = count * DAYS * config.errorRate;

        return {
            config: config,
            count: count,
            mins: mins,
            hourly: hourly,
            hours: Math.round(hours),
            labour: hours * hourly,
            sheets: Math.round(sheets),
            paper: sheets * SHEET_COST,
            rework: Math.round(rework)
        };
    }

    function summaryOf(result) {
        return (
            'Paperless estimate — ' +
            result.count +
            ' per day, ' +
            result.config.label +
            ', ' +
            result.mins +
            ' min/day, ₦' +
            CURRENCY.format(result.hourly) +
            '/hour.\n' +
            'Time lost: ' +
            CURRENCY.format(result.hours) +
            ' hours/year. Payroll cost: ₦' +
            naira(result.labour) +
            '.\n' +
            'Paper: ' +
            CURRENCY.format(result.sheets) +
            ' sheets/year, ₦' +
            naira(result.paper) +
            '. Records likely to need re-checking: ' +
            CURRENCY.format(result.rework) +
            '.\n' +
            'Assumes 250 working days, ' +
            result.config.sheetNote +
            ', ' +
            result.config.errorNote +
            ', and ₦' +
            SHEET_COST +
            ' per printed sheet. Estimate, not an audit. intitech.dev/paperless.html'
        );
    }

    function render(announce) {
        var result = current();

        peopleOut.textContent = CURRENCY.format(result.count);
        minutesOut.textContent = result.mins;
        peopleLabel.textContent = result.config.unit;

        outHours.textContent = CURRENCY.format(result.hours);
        outLabour.textContent = naira(result.labour);
        outSheets.textContent = CURRENCY.format(result.sheets);
        outPaper.textContent = naira(result.paper);
        outRework.textContent = CURRENCY.format(result.rework);

        assumptions.textContent =
            'Assumes 250 working days, ' +
            result.config.sheetNote +
            ', ' +
            result.config.errorNote +
            ', and ₦' +
            SHEET_COST +
            ' per printed sheet.';

        var body = encodeURIComponent(summaryOf(result));
        mail.href =
            'mailto:abdulawwalintisor777@gmail.com?subject=' +
            encodeURIComponent('Paperless estimate: ' + result.count + ' per day, ' + result.config.label) +
            '&body=' +
            body;

        if (announce) {
            status.textContent =
                'Estimate updated: ' +
                CURRENCY.format(result.hours) +
                ' hours and ₦' +
                naira(result.labour) +
                ' a year.';
        }
    }

    people.addEventListener('input', function () {
        render(false);
    });
    minutes.addEventListener('input', function () {
        render(false);
    });
    rate.addEventListener('input', function () {
        render(false);
    });
    processSelect.addEventListener('change', function () {
        render(true);
    });
    people.addEventListener('change', function () {
        render(true);
    });
    minutes.addEventListener('change', function () {
        render(true);
    });
    rate.addEventListener('change', function () {
        render(true);
    });

    copy.addEventListener('click', function () {
        var text = summaryOf(current());

        function fallback() {
            status.textContent = 'Copy was refused. The estimate is: ' + text;
        }

        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
            fallback();
            return;
        }

        navigator.clipboard.writeText(text).then(
            function () {
                status.textContent = 'Summary copied. Paste it into an email or a WhatsApp message.';
            },
            fallback
        );
    });

    render(false);
})();
