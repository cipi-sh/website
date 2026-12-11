/* Cipi Academy — the video tours (shell and web panel).
   Loaded on every page by site.js. It does four things:
   - the modal player: anything with data-academy-open="<id>" opens it (links fall back to the video's guide);
   - the inline players ([data-academy-player]): cover button, chapters that seek, the current chapter highlighted;
   - one video at a time: when one plays, every other Academy video on the page pauses;
   - resume: where you stopped is kept in localStorage, per video;
   - progress: a lesson (chapter) played to its end is ticked, per video; the /academy page shows bars,
     ticks, a "Completed" stamp and "Continue where you left off".
   Deep links: #watch-shell / #watch-gui open the modal on any page; #t=90 seeks the player of the page.
   The data between the academy:data markers is written by scripts/academy.py from _source/academy/videos.json. */
(function () {
    'use strict';
    if (window.cipiAcademy) return;

    var DATA = /*academy:data*/{"shell":{"label":"Shell tour","course":"The core","title":"Cipi Academy: the shell tour","summary":"From a fresh Ubuntu server to a live Laravel app with HTTPS, then every other command: apps, deploys, cipi.yml, domains, databases, cache, backups, the firewall, Zero Trust, monitoring and updates.","seconds":651,"file":"/video/cipi-academy-shell.mp4?v=3141967a","poster":"/video/cipi-academy-shell.jpg?v=b71d8bd1","captions":"/video/cipi-academy-shell.vtt?v=b36f5570","guide":"/guides/cipi-academy-shell-tour","chapters":[[0,"Install on a fresh server"],[67,"Create an app"],[95,"First deploy"],[106,"HTTPS with Let's Encrypt"],[114,"cipi help"],[126,"Manage apps"],[140,"WordPress, Symfony, Node, Rust, Go"],[162,"Env, Artisan, commands, logs"],[177,"Queues, Horizon, Reverb, scheduler"],[190,"Octane on FrankenPHP"],[212,"Releases, rollback, audit"],[229,"Deploy key and webhook"],[247,"cipi.yml"],[267,"Server domain and previews"],[288,"Domains and certificates"],[308,"Redirects, proxies, Nginx"],[331,"Databases"],[349,"PHP and Node versions"],[370,"Page cache"],[395,"Backups"],[418,"Firewall and CrowdSec"],[441,"Zero Trust and mesh"],[462,"Monitor and metrics"],[489,"Notifications"],[510,"Move a server: cipi sync"],[535,"Packages"],[557,"Services, patches, compliance"],[580,"REST API and web panel"],[603,"Updates"],[627,"Wrap-up"]]},"gui":{"label":"GUI tour","course":"The web panel","title":"Cipi Academy: the GUI tour","summary":"The optional web panel, screen by screen: the fleet, apps across servers, deploys and their audit, domains, environment, logs, metrics, cache, databases, backups, the firewall, Zero Trust, integrations and your team.","seconds":1793,"file":"/video/cipi-academy-gui.mp4?v=1aa99d47","poster":"/video/cipi-academy-gui.jpg?v=cd0939a6","captions":"/video/cipi-academy-gui.vtt?v=6933f06b","guide":"/guides/cipi-academy-gui-tour","chapters":[[0,"What the panel is"],[23,"Install and sign in"],[45,"Passkeys"],[71,"The fleet dashboard"],[91,"Apps on every server"],[186,"Create an app"],[266,"One app: overview"],[293,"Octane"],[322,"Deploys and the audit"],[351,"cipi.yml"],[369,"Webhook and pipeline"],[413,"Routing"],[439,"Domains and SSL"],[466,"Environment editor"],[494,"Artisan and commands"],[527,"Logs"],[560,"Node apps"],[573,"App metrics and uptime"],[610,"Page cache"],[674,"Object cache and Valkey"],[720,"Databases"],[761,"One server"],[818,"Server domain and previews"],[860,"Server metrics"],[901,"Monitor"],[924,"Notifications"],[994,"Backups"],[1024,"S3 destinations"],[1074,"SFTP destinations"],[1115,"Firewall"],[1161,"Real IP, HTTP/2 and HTTP/3"],[1211,"Zero Trust tunnel"],[1254,"Mesh: Tailscale and NetBird"],[1326,"Transfer apps"],[1380,"Updates"],[1401,"API allow-list and connections"],[1458,"Integrations"],[1525,"Cloudflare from the panel"],[1579,"Team and roles"],[1598,"Two-factor policy"],[1634,"Invites"],[1648,"Settings"],[1687,"Single sign-on"],[1728,"Passkeys on the account"],[1746,"On a phone"],[1763,"Wrap-up"]]},"yml":{"label":"cipi.yml tour","course":"Server settings in Git","title":"Cipi Academy: the cipi.yml tour","summary":"cipi.yml in 75 seconds: generate it from the app you run, edit it, plan and apply in one transaction, auto-apply on deploy, and what an invalid or hostile file can never do.","seconds":75,"file":"/video/cipi-academy-yml.mp4?v=9e2c5406","poster":"/video/cipi-academy-yml.jpg?v=6e48b94d","captions":"/video/cipi-academy-yml.vtt?v=a2aea4bf","guide":"/guides/cipi-academy-cipi-yml-tour","chapters":[[0,"Generate cipi.yml from the app"],[15,"The same plan in the panel"],[25,"Edit the file"],[31,"Plan, then apply"],[42,"Auto-apply on every deploy"],[54,"An invalid file applies nothing"],[65,"What the file cannot do"]]}}/*/academy:data*/;
    var LOGO = /*academy:logo*/"<span class=\"ac-logo\"><svg class=\"ac-mark\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect x=\"2\" y=\"2\" width=\"28\" height=\"28\" fill=\"currentColor\"/><rect class=\"ac-mark-signal\" x=\"34\" y=\"2\" width=\"28\" height=\"28\"/><rect x=\"2\" y=\"34\" width=\"28\" height=\"28\" fill=\"currentColor\"/><rect x=\"34\" y=\"34\" width=\"28\" height=\"28\" fill=\"currentColor\"/><path d=\"M42 8.5v15L55 16z\" fill=\"#14201A\"/></svg><b aria-hidden=\"true\">cipi</b><svg class=\"ac-tag\" viewBox=\"0 0 166 32\" aria-hidden=\"true\"><rect width=\"166\" height=\"32\"/><g fill=\"none\" stroke-width=\"3.3\" stroke-linecap=\"square\"><path transform=\"translate(8 4)\" d=\"M2 22V6L6 2H10L14 6V22M2 13H14\"/><path transform=\"translate(29 4)\" d=\"M14 2H6L2 6V18L6 22H14\"/><path transform=\"translate(50 4)\" d=\"M2 22V6L6 2H10L14 6V22M2 13H14\"/><path transform=\"translate(71 4)\" d=\"M2 2H10L14 6V18L10 22H2Z\"/><path transform=\"translate(92 4)\" d=\"M14 2H2V22H14M2 12H11\"/><path transform=\"translate(113 4)\" d=\"M2 22V2L8 9L14 2V22\"/><path transform=\"translate(134 4)\" d=\"M2 2V9L6 13H10L14 9V2M8 13V22\"/></g></svg><span class=\"visually-hidden\">Cipi Academy</span></span>"/*/academy:logo*/;
    var KEY = 'cipi-academy:';
    var ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';

    function clock(s) {
        s = Math.max(0, Math.floor(s));
        var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x;
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function saved(id) { try { return parseFloat(localStorage.getItem(KEY + id)) || 0; } catch (e) { return 0; } }
    function save(id, t) { try { t > 0 ? localStorage.setItem(KEY + id, String(Math.floor(t))) : localStorage.removeItem(KEY + id); } catch (e) {} }

    // ---------------------------------------------------------------- progress: lessons (chapters) played to their end

    var DONE = 'cipi-academy-done:', LAST = 'cipi-academy-last';
    function doneOf(id) {
        try { var d = JSON.parse(localStorage.getItem(DONE + id)); return Array.isArray(d) ? d : []; } catch (e) { return []; }
    }
    function markDone(id, k) {
        var d = doneOf(id);
        if (d.indexOf(k) >= 0) return;
        d.push(k);
        try { localStorage.setItem(DONE + id, JSON.stringify(d)); } catch (e) {}
        paint(id);
    }
    // A lesson counts once playback runs across its end without a jump (a seek past it does not count).
    function follow(video, id) {
        var t = video.currentTime, p = video._acPrev;
        video._acPrev = t;
        var d = DATA[id];
        if (p == null || video.seeking || !d) return;
        var dt = t - p;
        if (dt <= 0 || dt > 2) return;
        for (var k = 0; k < d.chapters.length - 1; k++) {
            var end = d.chapters[k + 1][0];
            if (p < end && t >= end) markDone(id, k);
        }
    }
    function track(video, getId) {
        video.addEventListener('seeking', function () { video._acPrev = null; });
        video.addEventListener('timeupdate', function () { var id = getId(); if (id) follow(video, id); });
        video.addEventListener('ended', function () {
            var id = getId();
            if (id && DATA[id]) markDone(id, DATA[id].chapters.length - 1);
        });
        video.addEventListener('play', function () {
            var id = getId();
            if (id) { try { localStorage.setItem(LAST, id); } catch (e) {} }
        });
    }
    // Show the progress of a course wherever it appears: bars, counts, ticks, the "Completed" stamp.
    function paint(id) {
        var d = DATA[id];
        if (!d) return;
        var n = d.chapters.length;
        var set = {};
        doneOf(id).forEach(function (k) { if (k >= 0 && k < n) set[k] = true; });
        var count = Object.keys(set).length, pct = Math.round(count / n * 100);
        document.querySelectorAll('[data-academy-progress="' + id + '"]').forEach(function (el) {
            el.style.setProperty('--p', pct + '%');
            el.classList.toggle('is-started', count > 0);
            var a = el.querySelector('.acp-done'), b = el.querySelector('.acp-pct');
            if (a) a.textContent = count;
            if (b) b.textContent = pct + '%';
        });
        var lists = Array.prototype.slice.call(document.querySelectorAll('[data-academy-player="' + id + '"] .ac-chapters'));
        if (mList && mCurrent === id) lists.push(mList);
        lists.forEach(function (list) {
            list.querySelectorAll('[data-academy-seek]').forEach(function (a, k) {
                a.classList.toggle('is-done', !!set[k]);
                var st = a.querySelector('.acp-st');
                if (st) st.setAttribute('title', set[k] ? 'Watched' : '');
            });
        });
        document.querySelectorAll('[data-academy-player="' + id + '"]').forEach(function (f) {
            f.classList.toggle('is-complete', count === n);
        });
    }
    // "Continue where you left off" on the Academy page.
    function fillContinue() {
        var el = document.querySelector('[data-academy-continue]');
        if (!el) return;
        var id = null;
        try { id = localStorage.getItem(LAST); } catch (e) {}
        var d = id && DATA[id], r = d ? saved(id) : 0;
        if (!d || r <= 15 || r >= d.seconds - 20) { el.hidden = true; return; }
        el.innerHTML = '<a href="#' + id + '" data-academy-open="' + id + '">' + ICON_PLAY +
            '<span>Continue course 0' + (Object.keys(DATA).indexOf(id) + 1) + ': <b>' + esc(d.course) + '</b> at ' + clock(r) + '</span></a>';
        el.hidden = false;
    }

    // ---------------------------------------------------------------- shared behaviour of every Academy <video>

    function videos() { return document.querySelectorAll('video[data-academy-video]'); }

    // One at a time: 'play' does not bubble, so listen in the capture phase.
    document.addEventListener('play', function (e) {
        var v = e.target;
        if (!v.matches || !v.matches('video[data-academy-video]')) return;
        videos().forEach(function (o) { if (o !== v && !o.paused) o.pause(); });
    }, true);

    // Wire a <video> once: resume, progress saved, chapter highlight.
    function wire(video, list, onStart) {
        if (video._ac) return video._ac;
        var id = video.getAttribute('data-academy-video');
        var d = DATA[id] || { chapters: [] };
        var state = { pending: null, last: 0 };
        video._ac = state;

        function apply() {
            var t = state.pending;
            state.pending = null;
            if (t == null) {
                var r = saved(id);
                t = r > 15 && r < (video.duration || d.seconds) - 20 ? r : null;
            }
            if (t != null) try { video.currentTime = t; } catch (e) {}
        }
        video.addEventListener('loadedmetadata', apply);
        video.addEventListener('play', function () { if (onStart) onStart(); });
        video.addEventListener('timeupdate', function () {
            var t = video.currentTime;
            if (Math.abs(t - state.last) >= 5) { state.last = t; save(id, t); }
            highlight(list, d.chapters, t);
        });
        video.addEventListener('pause', function () { if (!video.ended) save(id, video.currentTime); });
        video.addEventListener('ended', function () { save(id, 0); });
        track(video, function () { return id; });

        state.seek = function (t, play) {
            if (video.readyState >= 1) { try { video.currentTime = t; } catch (e) {} }
            else {
                // not loaded yet (preload="none"): play() loads it; otherwise ask for the metadata now
                state.pending = t;
                if (!play) { video.preload = 'metadata'; video.load(); }
            }
            highlight(list, d.chapters, t);
            if (play) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
        };
        return state;
    }

    function highlight(list, chapters, t) {
        if (!list || !chapters.length) return;
        var i = 0;
        for (var k = 0; k < chapters.length; k++) if (chapters[k][0] <= t + 0.5) i = k;
        if (list._acCur === i) return;
        list._acCur = i;
        var items = list.querySelectorAll('[data-academy-seek]');
        items.forEach(function (a, k) { k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
        var el = items[i];
        if (!el) return;
        // keep the current chapter in view inside the list, without scrolling the page
        var top = el.offsetTop - list.offsetTop, box = list.clientHeight;
        if (top < list.scrollTop || top + el.offsetHeight > list.scrollTop + box) {
            list.scrollTo({ top: Math.max(0, top - box / 3), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
    }

    // ---------------------------------------------------------------- inline players

    function initPlayer(fig) {
        var video = fig.querySelector('video[data-academy-video]');
        if (!video || fig._ac) return;
        fig._ac = true;
        var id = video.getAttribute('data-academy-video');
        var list = fig.querySelector('.ac-chapters');
        var cover = fig.querySelector('[data-academy-play]');
        // the cover stands in for the native controls until the video starts (without JS, the controls stay)
        function started() {
            if (fig.classList.contains('is-started')) return;
            fig.classList.add('is-started');
            video.controls = true;
        }
        var state = wire(video, list, started);
        video.controls = false;
        fig.classList.add('is-ready');

        var r = saved(id), resume = fig.querySelector('.ac-cover-resume');
        if (resume && r > 15 && r < (DATA[id] ? DATA[id].seconds : 1e9) - 20) {
            resume.textContent = 'Resume at ' + clock(r);
            resume.hidden = false;
        }
        if (cover) cover.addEventListener('click', function () {
            started();
            var p = video.play(); if (p && p.catch) p.catch(function () {});
            video.focus({ preventScroll: true });
        });
        if (list) list.addEventListener('click', function (e) {
            var a = e.target.closest('[data-academy-seek]');
            if (!a) return;
            e.preventDefault();
            started();
            state.seek(parseFloat(a.getAttribute('data-academy-seek')), true);
        });
    }

    // ---------------------------------------------------------------- modal

    var modal, mVideo, mList, mTitle, mSummary, mGuide, mTabs, mCurrent, lastFocus;

    function buildModal() {
        modal = document.createElement('dialog');
        modal.className = 'ac-modal';
        modal.setAttribute('aria-labelledby', 'acModalTitle');
        var tabs = Object.keys(DATA).map(function (id) {
            return '<button type="button" role="tab" data-academy-tab="' + id + '" aria-selected="false">' + ICON_PLAY +
                esc(DATA[id].label) + ' <small>' + clock(DATA[id].seconds) + '</small></button>';
        }).join('');
        modal.innerHTML =
            '<div class="ac-modal-box">' +
            '<header class="ac-modal-h">' + LOGO +
            '<div class="ac-tabs" role="tablist" aria-label="Tours">' + tabs + '</div>' +
            '<button type="button" class="ac-close" aria-label="Close the video">' + ICON_CLOSE + '</button></header>' +
            '<div class="ac-modal-body">' +
            '<div class="ac-screen"><video class="ac-video" data-academy-video="" controls playsinline preload="metadata" width="1280" height="720"></video></div>' +
            '<aside class="ac-side"><h2 id="acModalTitle"></h2><p class="ac-modal-sum"></p>' +
            '<div class="ac-side-h"><span>Chapters</span></div><ol class="ac-chapters"></ol>' +
            '<a class="ac-modal-guide" href="#">Read the guide: notes and links for every chapter</a></aside>' +
            '</div></div>';
        document.body.appendChild(modal);
        mVideo = modal.querySelector('video');
        mList = modal.querySelector('.ac-chapters');
        mTitle = modal.querySelector('#acModalTitle');
        mSummary = modal.querySelector('.ac-modal-sum');
        mGuide = modal.querySelector('.ac-modal-guide');
        mTabs = modal.querySelectorAll('[data-academy-tab]');

        modal.querySelector('.ac-close').addEventListener('click', close);
        modal.addEventListener('close', onClosed);
        modal.addEventListener('click', function (e) { if (e.target === modal) close(); }); // the backdrop
        mTabs.forEach(function (b) {
            b.addEventListener('click', function () { load(b.getAttribute('data-academy-tab'), null, true); });
        });
        modal.querySelector('.ac-tabs').addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            var ids = Object.keys(DATA), i = ids.indexOf(mCurrent);
            var next = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
            load(next, null, true);
            modal.querySelector('[data-academy-tab="' + next + '"]').focus();
        });
        mList.addEventListener('click', function (e) {
            var a = e.target.closest('[data-academy-seek]');
            if (!a) return;
            e.preventDefault();
            mVideo._ac.seek(parseFloat(a.getAttribute('data-academy-seek')), true);
        });
        // progress, resume and chapter highlight follow whichever video is loaded
        mVideo.addEventListener('timeupdate', function () {
            if (!mCurrent) return;
            var t = mVideo.currentTime;
            if (Math.abs(t - (mVideo._acLast || 0)) >= 5) { mVideo._acLast = t; save(mCurrent, t); }
            highlight(mList, DATA[mCurrent].chapters, t);
        });
        mVideo.addEventListener('pause', function () { if (mCurrent && !mVideo.ended) save(mCurrent, mVideo.currentTime); });
        mVideo.addEventListener('ended', function () { if (mCurrent) save(mCurrent, 0); });
        track(mVideo, function () { return mCurrent; });
        mVideo.addEventListener('loadedmetadata', function () {
            var t = mVideo._acPending;
            mVideo._acPending = null;
            if (t == null) { var r = saved(mCurrent); t = r > 15 && r < mVideo.duration - 20 ? r : null; }
            if (t != null) try { mVideo.currentTime = t; } catch (e) {}
        });
        mVideo._ac = {
            seek: function (t, play) {
                if (mVideo.readyState >= 1) { try { mVideo.currentTime = t; } catch (e) {} } else mVideo._acPending = t;
                highlight(mList, DATA[mCurrent].chapters, t);
                if (play) { var p = mVideo.play(); if (p && p.catch) p.catch(function () {}); }
            }
        };
    }

    function load(id, t, play) {
        var d = DATA[id];
        if (!d) return;
        if (mCurrent && mCurrent !== id && !mVideo.paused) mVideo.pause();
        if (mCurrent !== id) {
            mCurrent = id;
            mVideo.setAttribute('data-academy-video', id);
            mVideo.setAttribute('poster', d.poster);
            mVideo.setAttribute('aria-label', d.title);
            mVideo.innerHTML = '<source src="' + d.file + '" type="video/mp4">' +
                '<track kind="captions" src="' + d.captions + '" srclang="en" label="English">';
            mVideo._acPending = t;
            mVideo._acLast = 0;
            mVideo._acPrev = null;
            mVideo.load();
            mTitle.textContent = d.title;
            mSummary.textContent = d.summary;
            mGuide.href = d.guide;
            mList._acCur = null;
            mList.innerHTML = d.chapters.map(function (c) {
                return '<li><a href="' + d.guide + '#t=' + c[0] + '" data-academy-seek="' + c[0] + '"><time>' + clock(c[0]) +
                    '</time><span>' + esc(c[1]) + '</span></a></li>';
            }).join('');
            mList.scrollTop = 0;
            paint(id);
            highlight(mList, d.chapters, t || saved(id));
            mTabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-academy-tab') === id)); });
        } else if (t != null) {
            mVideo._ac.seek(t, false);
        }
        if (play) { var p = mVideo.play(); if (p && p.catch) p.catch(function () {}); }
    }

    function open(id, t) {
        if (!DATA[id]) return false;
        if (!modal) buildModal();
        lastFocus = document.activeElement;
        videos().forEach(function (v) { if (v !== mVideo && !v.paused) v.pause(); });
        // play() inside the click that opened the modal, so browsers allow sound
        load(id, t, true);
        if (!modal.open) {
            if (modal.showModal) modal.showModal(); else modal.setAttribute('open', '');
            document.documentElement.classList.add('ac-lock');
        }
        modal.querySelector('.ac-close').focus({ preventScroll: true });
        return true;
    }

    function close() {
        if (!modal) return;
        if (modal.close && modal.open) modal.close(); else { modal.removeAttribute('open'); onClosed(); }
    }

    function onClosed() {
        if (!mVideo.paused) mVideo.pause();
        document.documentElement.classList.remove('ac-lock');
        fillContinue();
        if (location.hash === '#watch-' + mCurrent) history.replaceState(null, '', location.pathname + location.search);
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    // ---------------------------------------------------------------- triggers and deep links

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest('[data-academy-open]');
        if (!a) return;
        var t = a.getAttribute('data-academy-t');
        if (open(a.getAttribute('data-academy-open'), t ? parseFloat(t) : null)) e.preventDefault();
    });

    // Seek the player of the page (guides have one): #t=90 in the address, or a timestamp link in the text
    function seekPage(t, play) {
        var fig = document.querySelector('[data-academy-player]');
        var v = fig && fig.querySelector('video[data-academy-video]');
        if (!v || !v._ac) return false;
        fig.classList.add('is-started');
        v.controls = true;
        v._ac.seek(t, play);
        fig.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        return true;
    }

    // play: true when the hash changed after a click, false when the page opened with it
    function fromHash(play) {
        var h = location.hash;
        var w = /^#watch-(\w+)(?:-(\d+))?$/.exec(h);
        if (w) { open(w[1], w[2] ? parseInt(w[2], 10) : null); return; }
        var m = /^#t=(\d+)$/.exec(h);
        if (m) seekPage(parseInt(m[1], 10), play);
    }

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest('a[href^="#t="]');
        if (!a) return;
        var t = parseInt(a.getAttribute('href').slice(3), 10);
        if (!isNaN(t) && seekPage(t, true)) {
            e.preventDefault();
            history.replaceState(null, '', '#t=' + t);
        }
    });

    function init() {
        document.querySelectorAll('[data-academy-player]').forEach(initPlayer);
        Object.keys(DATA).forEach(paint);
        fillContinue();
        fromHash(false);
        // a click on an Academy link made before this file arrived (site.js kept it)
        if (window.__acPending) { var p = window.__acPending; window.__acPending = null; open(p, null); }
    }
    window.addEventListener('hashchange', function () { fromHash(true); });

    window.cipiAcademy = { open: open, close: close };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
