/* Cipi — shared site behaviour: theme, mobile nav, copy buttons, Telegram chip. */
(function () {
    'use strict';
    var root = document.documentElement;

    // Theme (the inline head snippet already applied the stored value)
    function setTheme(t) {
        root.setAttribute('data-theme', t);
        try { localStorage.setItem('cipi-theme', t); } catch (e) {}
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', t === 'dark' ? '#0F1512' : '#F2F4F1');
    }
    document.querySelectorAll('.sn-theme').forEach(function (b) {
        b.addEventListener('click', function () {
            setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
        });
    });

    // Mobile nav
    var toggle = document.getElementById('navToggle');
    var menu = document.getElementById('mobileMenu');
    if (toggle && menu) {
        // The lock goes on <html> (see base.css): the page keeps its scroll position and the sticky header stays put
        var icon = toggle.querySelector('path');
        var set = function (open) {
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            if (icon) icon.setAttribute('d', open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16');
            menu.classList.toggle('open', open);
            root.classList.toggle('lock-nav', open);
            if (open) menu.scrollTop = 0;
        };
        var close = function () { if (menu.classList.contains('open')) set(false); };
        toggle.addEventListener('click', function () { set(!menu.classList.contains('open')); });
        // Links and the search button inside the menu close it first
        menu.addEventListener('click', function (e) { if (e.target.closest('a, [data-search-open]')) close(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
        window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) { if (e.matches) close(); });
        // Back/forward cache: never come back to an open menu and a locked page
        window.addEventListener('pageshow', function (e) { if (e.persisted) close(); });
        window.addEventListener('pagehide', close);
    }

    // Mega menu: hover on devices that can hover, click everywhere; Esc, a click outside or focus leaving closes it
    (function () {
        var mms = Array.prototype.slice.call(document.querySelectorAll('[data-mm]'));
        if (!mms.length) return;
        var scrim = document.createElement('div');
        scrim.className = 'mm-scrim';
        document.body.appendChild(scrim);
        var current = null, timer = null, openedAt = 0;
        var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        function open(m) {
            if (current === m) return;
            shut();
            current = m;
            openedAt = Date.now();
            m.classList.add('open');
            m.querySelector('.mm-btn').setAttribute('aria-expanded', 'true');
            scrim.classList.add('on');
        }
        function shut() {
            if (!current) return;
            current.classList.remove('open');
            current.querySelector('.mm-btn').setAttribute('aria-expanded', 'false');
            current = null;
            scrim.classList.remove('on');
        }
        mms.forEach(function (m) {
            var b = m.querySelector('.mm-btn');
            b.addEventListener('click', function () {
                clearTimeout(timer);
                if (current !== m) open(m);
                else if (Date.now() - openedAt > 450) shut();  // a hover just opened it: the click confirms, it doesn't close
            });
            b.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowDown') { e.preventDefault(); open(m); var f = m.querySelector('.mm-panel a'); if (f) f.focus(); }
            });
            m.addEventListener('mouseenter', function () { if (!hover) return; clearTimeout(timer); timer = setTimeout(function () { open(m); }, current ? 0 : 110); });
            m.addEventListener('mouseleave', function () { if (!hover) return; clearTimeout(timer); timer = setTimeout(shut, 200); });
            m.querySelectorAll('.mm-panel a').forEach(function (a) { a.addEventListener('click', function () { shut(); }); });
        });
        scrim.addEventListener('click', shut);
        scrim.addEventListener('mouseenter', function () { if (hover) { clearTimeout(timer); timer = setTimeout(shut, 120); } });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && current) { var b = current.querySelector('.mm-btn'); shut(); b.focus(); }
        });
        document.addEventListener('click', function (e) { if (current && !e.target.closest('[data-mm]')) shut(); });
        document.addEventListener('focusin', function (e) { if (current && !current.contains(e.target)) shut(); });
        // Leaving with the back button and coming back (bfcache) must not bring back an open panel or a stuck focus ring
        window.addEventListener('pageshow', function (e) {
            if (!e.persisted) return;
            clearTimeout(timer); shut();
            var f = document.activeElement;
            if (f && f.closest && f.closest('.site-nav, .sn-mobile')) f.blur();
        });
        window.addEventListener('pagehide', function () { clearTimeout(timer); shut(); });
        // The section you are in gets the lime underline: one item only, a plain link or a menu button.
        // Each menu owns URL prefixes (data-mm-section); docs pages that belong to no menu fall to "Docs".
        var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
        var under = function (pre) { return path === pre || path.indexOf(pre.replace(/\/$/, '') + '/') === 0; };
        var mark = null;
        Array.prototype.some.call(document.querySelectorAll('.sn-links > a'), function (a) {
            if (a.getAttribute('href') === path) { mark = a; return true; }
        });
        if (!mark) {  // the menu with the longest matching prefix: /docs/brand is About's, the rest of /docs/ is Help Center's
            var best = 0;
            mms.forEach(function (m) {
                (m.getAttribute('data-mm-section') || '').split(' ').forEach(function (pre) {
                    if (pre && under(pre) && pre.length > best) { best = pre.length; mark = m; }
                });
            });
        }
        if (!mark) mms.some(function (m) {
            return Array.prototype.some.call(m.querySelectorAll('.mm-in a[href^="/"]'), function (a) {
                if (a.getAttribute('href').split('#')[0] === path && path !== '/') { mark = m; return true; }
            });
        });
        if (mark && mark.classList.contains('mm')) {
            mark.querySelector('.mm-btn').classList.add('is-current');
            var label = mark.querySelector('.mm-btn').textContent.trim();
            document.querySelectorAll('.sn-mobile details.snm-g').forEach(function (d) {
                d.open = d.querySelector('summary').textContent.trim() === label;
            });
        } else if (mark) {
            mark.setAttribute('aria-current', 'page');
        }
    })();

    // Explainer videos (hand-drawn tours): xv.js holds the players and the modal; it loads only where they are
    (function () {
        if (!document.querySelector('[data-xv], [data-xv-open]')) return;
        var s = document.createElement('script');
        s.src = '/assets/js/xv.js?v=1dfbf18a';
        s.async = true;
        document.head.appendChild(s);
        document.addEventListener('click', function (e) {
            if (window.cipiXV || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            var a = e.target.closest('[data-xv-open]');
            if (!a) return;
            e.preventDefault();
            window.__xvPending = a.getAttribute('data-xv-open');
        });
    })();

    // The family, in the footer: family.js turns the list of projects into a carousel, once the footer is near
    (function () {
        var band = document.querySelector('[data-family]');
        if (!band || !('IntersectionObserver' in window)) return;
        new IntersectionObserver(function (entries, seen) {
            if (!entries.some(function (e) { return e.isIntersecting; })) return;
            seen.disconnect();
            var s = document.createElement('script');
            s.src = '/assets/js/family.js?v=2196ee5e';
            s.async = true;
            document.head.appendChild(s);
        }, { rootMargin: '1200px 0px' }).observe(band);
    })();

    // Copy buttons: .cmd blocks and docs code blocks
    function copy(text, btn) {
        if (window.cipiCopy) return window.cipiCopy(text, btn);
        if (navigator.clipboard) navigator.clipboard.writeText(text);
        if (btn && btn.setAttribute) {
            btn.setAttribute('data-copied', '');
            setTimeout(function () { btn.removeAttribute('data-copied'); }, 1400);
        }
    }
    document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-copy]');
        if (b) { copy(b.getAttribute('data-copy'), b); return; }
        var cb = e.target.closest('.code-copy-btn');
        if (cb) {
            var pre = cb.closest('.code-block').querySelector('pre');
            // A note beside a command is for reading: zsh, the default on a Mac, would
            // take its words as arguments. A comment on its own line stays.
            var src = pre.cloneNode(true);
            src.querySelectorAll('.p ~ .c').forEach(function (n) {
                var before = n.previousSibling;
                if (before && before.nodeType === 3 && !/\n\s*$/.test(before.data)) n.remove();
            });
            var text = src.textContent.replace(/\u00a0/g, ' ');
            copy(text, cb);
            var old = cb.textContent; cb.textContent = 'Copied';
            setTimeout(function () { cb.textContent = old; }, 1500);
        }
    });

    // Telegram chip: a small pill that shows up once you've scrolled past the first screen,
    // steps aside when the footer (which has its own Telegram link) is in view, and can be dismissed for good.
    (function () {
        try { if (localStorage.getItem('cipi-tg-chip') === 'off') return; } catch (e) {}
        if (document.body.hasAttribute('data-no-chip')) return;
        var chip = document.createElement('aside');
        chip.className = 'tg-chip';
        chip.setAttribute('aria-label', 'Cipi on Telegram');
        chip.innerHTML = '<a href="https://t.me/cipicloud" target="_blank" rel="noopener">' +
            '<svg class="tg" viewBox="0 0 24 24" aria-hidden="true"><path d="M11.94 0A12 12 0 1 0 24 12 12 12 0 0 0 11.94 0zm4.97 7.22c.1 0 .32.02.46.14a.5.5 0 0 1 .17.33c.02.09.04.3.02.47-.18 1.9-.96 6.5-1.36 8.63-.17.9-.5 1.2-.82 1.23-.7.06-1.22-.46-1.9-.9-1.05-.7-1.65-1.13-2.68-1.8-1.18-.78-.41-1.21.26-1.91.18-.19 3.25-2.98 3.3-3.23 0-.03.02-.15-.05-.21s-.17-.04-.25-.03c-.1.03-1.8 1.14-5.06 3.35-.48.33-.91.49-1.3.48-.43 0-1.25-.24-1.87-.44-.75-.25-1.35-.38-1.3-.79.03-.22.33-.44.9-.66 3.5-1.53 5.83-2.53 7-3.02 3.33-1.38 4.02-1.62 4.48-1.63z"/></svg>' +
            '<span>Release notes on <b>Telegram</b></span></a>' +
            '<button type="button" aria-label="Hide the Telegram link"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>';
        document.body.appendChild(chip);

        var scrolled = false, footerSeen = false;
        function update() { chip.classList.toggle('is-in', scrolled && !footerSeen); }
        function onScroll() {
            var s = window.scrollY > Math.min(window.innerHeight * 0.6, 520);
            if (s !== scrolled) { scrolled = s; update(); }
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        var footer = document.querySelector('.site-footer');
        if (footer && 'IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                footerSeen = entries[0].isIntersecting; update();
            }).observe(footer);
        }
        chip.querySelector('button').addEventListener('click', function () {
            chip.classList.remove('is-in');
            setTimeout(function () { chip.remove(); }, 250);
            try { localStorage.setItem('cipi-tg-chip', 'off'); } catch (e) {}
        });
    })();

    // Cipi Academy: the video tours. academy.js holds the modal and the players; every page loads it,
    // since the footer links to the tours. A click on a tour before it arrives is kept and replayed.
    (function () {
        if (window.cipiAcademy) return;
        var s = document.createElement('script');
        s.src = '/assets/js/academy.js?v=f182946c';
        s.async = true;
        document.head.appendChild(s);
        document.addEventListener('click', function (e) {
            if (window.cipiAcademy || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            var a = e.target.closest('[data-academy-open]');
            if (!a) return;
            e.preventDefault();
            window.__acPending = a.getAttribute('data-academy-open');
        });
    })();

    // "Edit on GitHub": deploy previews point at the branch under review,
    // where the page sources exist before they are merged into main.
    (function () {
        if (!/^deploy-preview-\d+--/.test(location.hostname)) return;
        document.querySelectorAll('a[data-edit]').forEach(function (a) {
            a.href = a.href.replace('/edit/main/', '/edit/redesign/new-site/');
        });
    })();
})();
