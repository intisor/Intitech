/**
 * INTITECH Portfolio Scripts - Lightweight, Non-Blocking, Local-First
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Console Welcome & Status
    console.log(
        "%cINTITECH %c// I build what's needed.",
        "color: #0284c7; font-weight: 700; font-size: 16px; font-family: monospace;",
        "color: #64748b; font-style: italic; font-size: 14px;"
    );

    // 2. Non-blocking Spotify Integration
    const trackTitleEl = document.getElementById('spotify-track-title');
    const artistNameEl = document.getElementById('spotify-artist-name');
    const spotifyStateEl = document.querySelector('.spotify-status-tag');

    async function syncSpotifyPresence() {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2000); // 2-second timeout cap

            const response = await fetch('https://api.intitech.dev/spotify/now-playing', {
                signal: controller.signal,
                cache: 'no-store'
            });

            clearTimeout(timeoutId);

            if (response.ok) {
                const data = await response.json();
                if (data && data.isPlaying && data.title) {
                    if (trackTitleEl) trackTitleEl.textContent = data.title;
                    if (artistNameEl) artistNameEl.textContent = data.artist || 'Spotify Stream';
                    if (spotifyStateEl) spotifyStateEl.innerHTML = '<span class="material-symbols-outlined mini-icon">music_note</span> Listening Now';
                }
            }
        } catch {
            // Gracefully retains local static state — zero latency or blockage
        }
    }

    syncSpotifyPresence();

    // 3. Smooth active section indicator on scroll
    const navLinks = document.querySelectorAll('.nav-links .nav-item');
    const sections = document.querySelectorAll('section[id]');

    function onScroll() {
        const scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120;
            const sectionId = current.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.style.color = '#0f172a';
                        link.style.fontWeight = '600';
                    } else if (link.getAttribute('href')?.startsWith('#')) {
                        link.style.color = '#64748b';
                        link.style.fontWeight = '500';
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
});
