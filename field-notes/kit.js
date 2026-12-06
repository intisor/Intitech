/**
 * Field-note kit: fills the printed sheet from the form, keeps the draft on
 * the device, and prints. No network, no storage beyond localStorage.
 */
(function () {
    'use strict';

    var form = document.getElementById('kit-form');

    if (!form) return;

    var STORE = 'intitech-field-note-v1';
    var inputs = {
        title: document.getElementById('kit-title'),
        writes: document.getElementById('kit-writes'),
        corrects: document.getElementById('kit-corrects'),
        lost: document.getElementById('kit-lost'),
        readers: document.getElementById('kit-readers'),
        change: document.getElementById('kit-change')
    };
    var views = {
        title: document.getElementById('pv-title'),
        writes: document.getElementById('pv-writes'),
        corrects: document.getElementById('pv-corrects'),
        lost: document.getElementById('pv-lost'),
        readers: document.getElementById('pv-readers'),
        change: document.getElementById('pv-change')
    };
    var questions = ['writes', 'corrects', 'lost', 'readers'];
    var meta = document.getElementById('kit-meta');
    var status = document.getElementById('kit-status');
    var date = document.getElementById('kit-date');
    var consequence = document.getElementById('kit-consequence');
    var printBtn = document.getElementById('kit-print');
    var clearBtn = document.getElementById('kit-clear');

    date.textContent = new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    function setStatus(message, warn) {
        status.textContent = message;
        status.className = 'kit-status' + (warn ? ' is-warn' : '');
    }

    function read() {
        var data = {};
        Object.keys(inputs).forEach(function (key) {
            data[key] = inputs[key].value.trim();
        });
        return data;
    }

    function paint() {
        var data = read();
        var answered = questions.filter(function (key) {
            return data[key] !== '';
        }).length;

        views.title.textContent = data.title || 'Field note';
        questions.forEach(function (key) {
            views[key].textContent = data[key];
            views[key].classList.toggle('is-empty', data[key] === '');
        });

        views.change.textContent = data.change || 'No consequence yet. An observation without a decision is an anecdote.';
        consequence.classList.toggle('is-empty', data.change === '');

        meta.textContent = 'Draft · ' + answered + '/4 answered' + (data.change ? ' · consequence recorded' : '');
    }

    function save() {
        try {
            localStorage.setItem(STORE, JSON.stringify(read()));
            setStatus('Draft saved on this device.');
        } catch (error) {
            setStatus('This browser will not store a draft. Print before you close the tab.', true);
        }
    }

    function restore() {
        var raw = null;

        try {
            raw = localStorage.getItem(STORE);
        } catch (error) {
            raw = null;
        }

        if (!raw) {
            setStatus('Nothing saved yet. The draft stays on this device.');
            return;
        }

        try {
            var data = JSON.parse(raw);
            Object.keys(inputs).forEach(function (key) {
                if (typeof data[key] === 'string') inputs[key].value = data[key];
            });
            setStatus('Draft restored from this device.');
        } catch (error) {
            setStatus('Nothing saved yet. The draft stays on this device.');
        }
    }

    form.addEventListener('input', function () {
        paint();
        save();
    });

    printBtn.addEventListener('click', function () {
        window.print();
    });

    clearBtn.addEventListener('click', function () {
        form.reset();
        try {
            localStorage.removeItem(STORE);
        } catch (error) {
            /* nothing to remove */
        }
        paint();
        setStatus('Draft cleared. The sheet is blank again.');
        inputs.title.focus();
    });

    restore();
    paint();
})();
