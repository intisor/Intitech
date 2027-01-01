/**
 * INTITECH — small, non-blocking, no dependencies.
 * Everything here degrades gracefully. The site works with this file deleted.
 */
(function () {
    'use strict';

    /* ---------------------------------------------------------------- nav */
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');

    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            var open = nav.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', String(open));
        });

        nav.addEventListener('click', function (event) {
            if (event.target.closest('a')) {
                nav.classList.remove('is-open');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && nav.classList.contains('is-open')) {
                nav.classList.remove('is-open');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.focus();
            }
        });
    }

    /* --------------------------------------------------------------- clock */
    /* Computed locally from the system clock. No API, no network, no cookie.
       "Lagos" is a label for the timezone, not a claim about where I am. */
    (function initClock() {
        var clock = document.getElementById('clock');
        if (!clock) return;

        var formatter;
        try {
            formatter = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Africa/Lagos',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
        } catch (error) {
            clock.textContent = '--:--';
            return;
        }

        function tick() {
            clock.textContent = formatter.format(new Date());
        }

        tick();
        setInterval(tick, 30000);
    })();

    /* ---------------------------------------------------------------- year */
    (function initYear() {
        var year = String(new Date().getFullYear());
        document.querySelectorAll('.js-year').forEach(function (el) {
            el.textContent = year;
        });
    })();

    /* ------------------------------------------------------------ console */
    var inti = {
        help: function () {
            console.log([
                'INTITECH // systems console',
                '',
                '  inti.help()      this message',
                '  inti.skills()    runtimes and tools',
                '  inti.projects()  the eight systems',
                '  inti.offline()   why local-first',
                '  inti.contact()   email and profiles'
            ].join('\n'));
        },

        skills: function () {
            console.log([
                'runtimes  C# / .NET 10 / ASP.NET Core',
                'realtime  SignalR / SSE / queues',
                'data      SQLite (WAL) / SQL Server / EF Core',
                'client    Blazor / vanilla TS / Canvas / SVG',
                'infra     Docker / GitHub Actions / Cloudflare',
                'dsp       FFT / Android SensorManager / C++ NDK'
            ].join('\n'));
        },

        projects: function () {
            console.table([
                { n: '01', system: 'ZikFash', surface: 'Web', status: 'live' },
                { n: '02', system: 'VIIDII', surface: 'Web', status: 'live' },
                { n: '03', system: 'Kilanje', surface: 'Mobile', status: 'built' },
                { n: '04', system: 'Ujify', surface: 'Desktop', status: 'built' },
                { n: '05', system: 'ChatLasso', surface: 'Extension', status: 'built' },
                { n: '06', system: 'SitePulse MEP', surface: 'Android', status: 'built' },
                { n: '07', system: 'SmallURL', surface: 'Service', status: 'live' },
                { n: '08', system: 'AMSA Reporting', surface: 'Web', status: 'internal' }
            ]);
        },

        offline: function () {
            console.log(
                'Networks fail. Power fails. Records still have to be correct.\n' +
                'So the device commits first: SQLite WAL or IndexedDB, then an ordered queue,\n' +
                'then an idempotent replay when the link returns. No spinner between the user\n' +
                'and their own data.'
            );
        },

        contact: function () {
            console.log([
                'email     abdulawwalintisor777@gmail.com',
                'github    https://github.com/intisor',
                'x         https://x.com/intitechdev',
                'linkedin  https://linkedin.com/in/intitechdev'
            ].join('\n'));
        }
    };

    window.inti = inti;

    console.log(
        '%cINTITECH %c// type inti.help()',
        'color:#1a1a14;font:600 13px ui-monospace,monospace;letter-spacing:.08em',
        'color:#6e6e65;font:12px ui-monospace,monospace'
    );
})();
