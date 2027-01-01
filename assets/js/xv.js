/* Cipi videos: hand-drawn explainers and product demos, with music and sound effects, the captions drawn in.
   <figure class="xv" data-xv="security">  an inline player: poster + play (with sound); data-xv-auto plays it muted, in a loop,
                                           while it is on screen, and its button starts it again from the top with sound
   [data-xv-open="security"]               opens the video in a modal, with sound (the link goes to the page that hosts it, without JavaScript)
   One video plays with sound at a time. */
(function () {
    'use strict';
    if (window.cipiXV) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // versions of each video, written by scripts/stamp.py: a re-rendered video is a new URL, so no browser plays a stale copy
    var V = {"agencies":"fec2908b","ai-mcp":"9da1f607","cipi-yml":"14e54cd5","demo-data":"bc7c36a3","demo-deploys":"b1352a34","demo-first-app":"cc324301","demo-marketplace":"421966cb","demo-operations":"e0ef4e4e","demo-panel-apps":"7601e209","demo-panel-ops":"78b0e6dd","demo-panel-team":"f56fa78b","demo-runtimes":"5c8f80d9","developers":"30d12100","it-admins":"6a9567a3","not-only-php":"88082a55","security":"2f90854a","serverless":"e5f5e020","web-hosters":"66d93016","web-panel":"48fb6317","what-is-cipi":"b603a7a0","zero-downtime":"cb864b3f"};
    var SRC = function (id, ext) { return '/video/explainers/' + id + '.' + ext + (V[id] ? '?v=' + V[id] : ''); };

    function hush(except) {
        document.querySelectorAll('video').forEach(function (v) {
            if (v !== except && !v.muted && !v.paused) v.pause();
        });
    }
    function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

    function inline(fig) {
        var v = fig.querySelector('video');
        var btn = fig.querySelector('.xv-play');
        if (!v) return;
        var auto = fig.hasAttribute('data-xv-auto') && !reduce;
        function load() { if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); }
        v.addEventListener('play', function () { if (!v.muted) hush(v); });
        v.addEventListener('volumechange', function () { if (!v.muted && !v.paused) hush(v); });
        if (btn) btn.addEventListener('click', function () {
            load();
            if (auto) v.currentTime = 0;
            v.loop = false; v.muted = false; v.controls = true;
            fig.classList.add('is-playing');
            hush(v); play(v);
        });
        if (auto && 'IntersectionObserver' in window) {
            v.muted = true; v.loop = true;
            new IntersectionObserver(function (es) {
                es.forEach(function (e) {
                    if (fig.classList.contains('is-playing')) { if (!e.isIntersecting) v.pause(); return; }
                    if (e.isIntersecting) { load(); play(v); fig.classList.add('is-auto'); } else { v.pause(); }
                });
            }, { threshold: .35 }).observe(fig);
        } else if (auto) {
            fig.removeAttribute('data-xv-auto');
        }
    }

    var modal, mv, mt;
    function build() {
        modal = document.createElement('div');
        modal.className = 'xv-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Video');
        modal.innerHTML = '<div class="xv-modal-in"><div class="xv-modal-h"><b></b><button type="button" class="xv-close" aria-label="Close the video">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
            '<video controls playsinline preload="metadata"></video></div>';
        document.body.appendChild(modal);
        mv = modal.querySelector('video');
        mt = modal.querySelector('b');
        modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('.xv-close')) close(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
    }
    var last = null;
    function open(id, title) {
        if (!modal) build();
        last = document.activeElement;
        mt.textContent = title || '';
        mv.poster = SRC(id, 'jpg');
        mv.src = SRC(id, 'mp4');
        mv.muted = false;
        modal.classList.add('open');
        document.documentElement.classList.add('lock-xv');
        hush(mv);
        document.querySelectorAll('figure[data-xv] video').forEach(function (v) { if (!v.paused) v.pause(); });
        var p = mv.play();
        // a browser that refuses sound without a gesture (a deep link) still gets the video, muted, with its controls
        if (p && p.catch) p.catch(function () { mv.muted = true; play(mv); });
        modal.querySelector('.xv-close').focus();
    }
    function close() {
        mv.pause(); mv.removeAttribute('src'); mv.load();
        modal.classList.remove('open');
        document.documentElement.classList.remove('lock-xv');
        document.querySelectorAll('figure.is-auto:not(.is-playing) video').forEach(function (v) {
            var r = v.getBoundingClientRect();
            if (r.bottom > 0 && r.top < innerHeight) play(v);
        });
        if (last && last.focus) last.focus();
    }
    document.addEventListener('click', function (e) {
        if (e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest('[data-xv-open]');
        if (!a) return;
        e.preventDefault();
        open(a.getAttribute('data-xv-open'), a.getAttribute('data-xv-title') || (a.querySelector('b') || a).textContent.trim());
    });
    document.querySelectorAll('figure[data-xv]').forEach(inline);
    window.cipiXV = { open: open };
    if (window.__xvPending) { var el = document.querySelector('[data-xv-open="' + window.__xvPending + '"]'); open(window.__xvPending, el ? (el.getAttribute('data-xv-title') || '') : ''); window.__xvPending = null; }
})();
