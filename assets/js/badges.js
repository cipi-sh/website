/* /docs/badges: the badge picker. Style and theme pick the badge; the tabs pick the format of its code.
   The templates, the list of badges and their sizes come from the page (data-badges, written by
   scripts/badges.py), so the code here is the code build.py writes for the badge the page opens with. */
(function () {
    'use strict';
    var root = document.querySelector('[data-badges]');
    if (!root) return;
    var D = JSON.parse(root.getAttribute('data-badges'));
    var $ = function (s) { return root.querySelector(s); };
    var img = $('[data-bg-img]'), code = $('[data-bg-code]'), lang = $('[data-bg-lang]'), note = $('[data-bg-note]');
    var size = $('[data-bg-size]'), stage = $('.bg-stage'), pane = $('#bg-pane');
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-bg-fmt]'));
    var state = { style: 'regular', theme: 'lime', fmt: D.formats[0].id, stage: '' };
    var svgs = {};

    function badge(style, theme) {
        for (var i = 0; i < D.badges.length; i++) {
            var b = D.badges[i];
            if (b.style === style && b.theme === theme) return b;
        }
        return null;
    }
    function format(id) {
        for (var i = 0; i < D.formats.length; i++) if (D.formats[i].id === id) return D.formats[i];
        return D.formats[0];
    }
    function fill(tpl, v) {
        return tpl.replace(/\{(\w+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(v, k) ? v[k] : m; });
    }
    function values(b) {
        var url = D.link + D.base, pair = D.pairs[state.theme];
        return {
            alt: D.alt, link: D.link, w: b.width, h: b.height,
            svg: url + b.file + '.svg', png: url + b.file + '.png', png2: url + b.file + '-2x.png',
            svg_light: url + badge(state.style, pair[0]).file + '.svg', svg_dark: url + badge(state.style, pair[1]).file + '.svg'
        };
    }
    // Inline SVG: the file itself, inside a link (the same wrapper as scripts/badges.py).
    function inline(b, done) {
        if (svgs[b.file]) return done(svgs[b.file]);
        fetch(D.base + b.file + '.svg').then(function (r) { return r.text(); }).then(function (t) {
            svgs[b.file] = '<a href="' + D.link + '" style="display:inline-block;line-height:0">' + t.trim() + '</a>';
            done(svgs[b.file]);
        }).catch(function () { done('Could not load ' + D.base + b.file + '.svg: download it with the SVG link above.'); });
    }

    function render() {
        var b = badge(state.style, state.theme), f = format(state.fmt), on = state.stage || D.stage[state.theme];
        if (!b) return;
        img.src = D.base + b.file + '.svg';
        img.width = b.width; img.height = b.height;
        img.alt = D.alt;
        root.querySelector('[data-bg-dl="svg"]').href = D.base + b.file + '.svg';
        root.querySelector('[data-bg-dl="png"]').href = D.base + b.file + '.png';
        root.querySelector('[data-bg-dl="png2"]').href = D.base + b.file + '-2x.png';
        size.textContent = b.width + ' × ' + b.height + ' px';
        stage.setAttribute('data-bg-on', on);
        root.querySelectorAll('[data-bg-stage]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-bg-stage') === on ? 'true' : 'false'); });
        tabs.forEach(function (t) {
            var sel = t.getAttribute('data-bg-fmt') === f.id;
            t.setAttribute('aria-selected', sel ? 'true' : 'false');
            t.tabIndex = sel ? 0 : -1;
            if (sel) pane.setAttribute('aria-labelledby', t.id);
        });
        lang.textContent = f.lang;
        note.textContent = f.note;
        if (f.id === 'inline') {
            var want = b.file;
            code.textContent = 'Loading…';
            inline(b, function (t) { if (state.fmt === 'inline' && badge(state.style, state.theme).file === want) code.textContent = t; });
        } else {
            code.textContent = fill(f.tpl, values(b));
        }
    }

    root.addEventListener('change', function (e) {
        var t = e.target;
        if (t.name === 'bg-style') state.style = t.value;
        if (t.name === 'bg-theme') { state.theme = t.value; state.stage = ''; }
        render();
    });
    root.addEventListener('click', function (e) {
        var s = e.target.closest('[data-bg-stage]');
        if (s) { state.stage = s.getAttribute('data-bg-stage'); render(); return; }
        var t = e.target.closest('[data-bg-fmt]');
        if (t) { state.fmt = t.getAttribute('data-bg-fmt'); render(); }
    });
    // Tabs: arrows, Home and End move between formats.
    root.querySelector('.bg-tabs').addEventListener('keydown', function (e) {
        var i = tabs.indexOf(document.activeElement), n = tabs.length, j = -1;
        if (i < 0) return;
        if (e.key === 'ArrowRight') j = (i + 1) % n;
        else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j < 0) return;
        e.preventDefault();
        state.fmt = tabs[j].getAttribute('data-bg-fmt');
        render();
        tabs[j].focus();
    });

    // The gallery: "Get the code" picks that badge here and brings the picker into view.
    document.querySelectorAll('[data-bg-use]').forEach(function (btn) {
        btn.hidden = false;
        btn.addEventListener('click', function () {
            var p = btn.getAttribute('data-bg-use').split(' ');
            state.style = p[0]; state.theme = p[1]; state.stage = '';
            root.querySelector('input[name="bg-style"][value="' + p[0] + '"]').checked = true;
            root.querySelector('input[name="bg-theme"][value="' + p[1] + '"]').checked = true;
            render();
            var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        });
    });

    // A reload keeps the radios the browser remembers: start from them.
    var cs = root.querySelector('input[name="bg-style"]:checked'), ct = root.querySelector('input[name="bg-theme"]:checked');
    if (cs) state.style = cs.value;
    if (ct) state.theme = ct.value;
    render();
})();
