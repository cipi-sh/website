/* Cipi — /quickstart: filter the paths, and remember which steps you've done (this browser only). */
(function () {
    'use strict';
    var KEY = 'cipi-quickstart';
    var done = {};
    try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { done = {}; }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* private mode: progress lasts the visit */ } }

    // ---- filter
    var chips = document.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('.qp-cards li[data-tag]');
    var paths = document.querySelectorAll('.qp-path[data-tag]');
    function filter(tag) {
        Array.prototype.forEach.call(chips, function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === tag)); });
        Array.prototype.forEach.call(cards, function (li) { li.hidden = tag !== 'all' && li.getAttribute('data-tag') !== tag; });
        Array.prototype.forEach.call(paths, function (a) { a.hidden = tag !== 'all' && a.getAttribute('data-tag') !== tag; });
    }
    Array.prototype.forEach.call(chips, function (c) {
        c.addEventListener('click', function () { filter(c.getAttribute('data-filter')); });
    });
    // A link to a path that is filtered out shows it again.
    document.addEventListener('click', function (e) {
        var a = e.target.closest('a[href^="#"]');
        if (!a) return;
        var t = document.getElementById(a.getAttribute('href').slice(1));
        var art = t && (t.classList.contains('qp-path') ? t : t.closest('.qp-path'));
        if (art && art.hidden) filter('all');
    });

    // ---- progress
    function refresh(pathId) {
        var art = document.querySelector('.qp-path[data-path="' + pathId + '"]');
        if (!art) return;
        var boxes = art.querySelectorAll('input[data-step]');
        var n = 0;
        Array.prototype.forEach.call(boxes, function (b) {
            var on = !!done[b.getAttribute('data-step')];
            b.checked = on;
            b.closest('.qp-step').classList.toggle('is-done', on);
            if (on) n++;
        });
        var p = art.querySelector('[data-progress]');
        if (p) {
            p.textContent = n === boxes.length ? 'All ' + n + ' steps done' : n + ' of ' + boxes.length + ' done';
            p.classList.toggle('is-complete', n === boxes.length);
        }
        var card = document.querySelector('.qp-card[href="#' + pathId + '"]');
        if (card) card.classList.toggle('is-done', n === boxes.length && n > 0);
    }
    Array.prototype.forEach.call(paths, function (a) { refresh(a.getAttribute('data-path')); });
    document.addEventListener('change', function (e) {
        var b = e.target.closest('input[data-step]');
        if (!b) return;
        var id = b.getAttribute('data-step');
        if (b.checked) done[id] = 1; else delete done[id];
        save();
        refresh(b.closest('.qp-path').getAttribute('data-path'));
    });
})();
