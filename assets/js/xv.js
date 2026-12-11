/* Cipi explainer videos: short, silent, hand-drawn tours with the captions drawn in.
   <figure class="xv" data-xv="security">  an inline player: poster + play; data-xv-auto plays it muted, in a loop, while it is on screen
   [data-xv-open="security"]               opens the video in a modal (the link goes to the page that hosts it, without JavaScript) */
(function () {
    'use strict';
    if (window.cipiXV) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SRC = function (id, ext) { return '/video/explainers/' + id + '.' + ext; };

    function inline(fig) {
        var v = fig.querySelector('video');
        var btn = fig.querySelector('.xv-play');
        if (!v) return;
        var auto = fig.hasAttribute('data-xv-auto') && !reduce;
        function start(withControls) {
            if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
            if (withControls) { v.controls = true; v.loop = false; fig.classList.add('is-playing'); }
            var p = v.play();
            if (p && p.catch) p.catch(function () {});
        }
        if (btn) btn.addEventListener('click', function () {
            v.muted = true; v.currentTime = auto ? 0 : v.currentTime;
            start(true);
        });
        if (auto && 'IntersectionObserver' in window) {
            v.muted = true; v.loop = true;
            new IntersectionObserver(function (es) {
                es.forEach(function (e) {
                    if (fig.classList.contains('is-playing')) return;
                    if (e.isIntersecting) { start(false); fig.classList.add('is-auto'); } else { v.pause(); }
                });
            }, { threshold: .35 }).observe(fig);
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
            '<video controls playsinline muted preload="metadata"></video></div>';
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
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        var p = mv.play(); if (p && p.catch) p.catch(function () {});
        modal.querySelector('.xv-close').focus();
    }
    function close() {
        mv.pause(); mv.removeAttribute('src'); mv.load();
        modal.classList.remove('open');
        document.body.style.overflow = '';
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
