/* Cipi — search. Two scopes: "all" (the docs and the guides: the nav bar's button, Ctrl/Cmd+K, "/" outside the docs)
   and "docs" (the docs sidebar's button, "/" on a docs page). Indexes load on first use. */
(function () {
    'use strict';
    var modal = document.getElementById('searchModal');
    if (!modal) return;
    var input = document.getElementById('searchInput');
    var list = document.getElementById('searchResults');
    var hits = [], sel = 0, lastFocus = null, scope = 'all';
    var SOURCES = { docs: '/docs/search-index.json', guides: '/guides/search-index.json' };
    var data = {}, pending = {};
    var index = null;
    var scopeBtns = modal.querySelectorAll('[data-scope]');
    var PLACEHOLDER = { all: 'Search the docs and the guides…', docs: 'Search the docs: commands, options…' };

    if (!document.querySelector('link[href="/assets/css/search.css?v=86250233"]')) {
        var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/css/search.css?v=86250233'; document.head.appendChild(l);
    }

    function fetchIndex(name) {
        if (data[name]) return Promise.resolve(data[name]);
        if (!pending[name]) pending[name] = fetch(SOURCES[name]).then(function (r) { return r.json(); }).then(function (d) {
            data[name] = d.map(function (e) {
                e._t = (e.t || '').toLowerCase(); e._h = (e.h || '').toLowerCase(); e._x = (e.x || '').toLowerCase();
                e._d = (e.d || '').toLowerCase(); e._n = e._h.replace(/[^a-z0-9]/g, ''); e._guide = name === 'guides'; return e;
            });
            return data[name];
        }).catch(function () { pending[name] = null; return []; });
        return pending[name];
    }

    function load() {
        var names = scope === 'all' ? ['docs', 'guides'] : ['docs'];
        return Promise.all(names.map(fetchIndex)).then(function (lists) {
            index = [].concat.apply([], lists);
            return index;
        });
    }

    function setScope(s) {
        scope = s === 'docs' ? 'docs' : 'all';
        input.placeholder = PLACEHOLDER[scope];
        modal.setAttribute('aria-label', scope === 'all' ? 'Search the documentation and the guides' : 'Search the documentation');
        Array.prototype.forEach.call(scopeBtns, function (b) {
            b.setAttribute('aria-pressed', String(b.getAttribute('data-scope') === scope));
        });
    }

    function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function score(e, terms, phrase) {
        var s = 0;
        for (var i = 0; i < terms.length; i++) {
            var t = terms[i], hit = false;
            if (e._h === t || e._t === t) { s += 60; hit = true; }
            if (e._h.indexOf(t) > -1) { s += e._h.indexOf(t) === 0 ? 26 : 18; hit = true; }
            if (e._t.indexOf(t) > -1) { s += 14; hit = true; }
            if (e._n.indexOf(t.replace(/[^a-z0-9]/g, '')) > -1) { s += 10; hit = true; }
            if (e._d.indexOf(t) > -1) { s += 16; hit = true; }
            var c = 0, p = e._x.indexOf(t);
            while (p > -1 && c < 6) { c++; p = e._x.indexOf(t, p + t.length); }
            if (c) { s += 2 + c * 1.5; hit = true; }
            if (!hit) return 0;
        }
        if (terms.length > 1 && (e._h.indexOf(phrase) > -1 || e._x.indexOf(phrase) > -1)) s += 20;
        if (!e.a) s += 4; // whole page entries slightly first
        return s;
    }

    function snippet(e, terms) {
        var x = e.x || '';
        var lx = e._x, pos = -1;
        for (var i = 0; i < terms.length && pos < 0; i++) pos = lx.indexOf(terms[i]);
        var start = Math.max(0, pos - 50);
        var out = (start > 0 ? '…' : '') + x.substr(start, 180);
        out = esc(out);
        terms.forEach(function (t) {
            if (t.length < 2) return;
            out = out.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
        });
        return out;
    }

    function render(q) {
        q = q.trim().toLowerCase();
        if (!q) {
            var nd = index ? index.filter(function (e) { return !e._guide; }).length : 0;
            var ng = index ? index.length - nd : 0;
            list.innerHTML = '<div class="search-empty">' + (scope === 'all'
                ? 'Search ' + nd + ' sections of the docs and ' + ng + ' of the guides.'
                : 'Search ' + nd + ' sections of the docs.') + '</div>';
            hits = []; return;
        }
        var terms = q.split(/\s+/).filter(Boolean);
        hits = index.map(function (e) { return { e: e, s: score(e, terms, q) }; })
            .filter(function (r) { return r.s > 0; })
            .sort(function (a, b) { return b.s - a.s; })
            .slice(0, scope === 'all' ? 18 : 14);
        if (!hits.length) {
            list.innerHTML = '<div class="search-empty">No results for “' + esc(q) + '”. Try a command name such as <code>deploy</code> or <code>ssl</code>' +
                (scope === 'docs' ? ', or <button type="button" data-scope="all">search the guides too</button>' : '') + '.</div>';
            return;
        }
        var html = '';
        hits.forEach(function (r, i) {
            var e = r.e;
            var title = e.a ? esc(e.h) + ' <small>in ' + esc(e.t) + '</small>' : esc(e.t);
            html += '<a class="search-hit' + (e._guide ? ' is-guide' : '') + '" role="option" id="sh' + i + '" href="' + e.u + (e.a ? '#' + e.a : '') + '" aria-selected="' + (i === 0) + '"><b><em>' + esc(e.g) + '</em>' + title + '</b><span>' + snippet(e, terms) + '</span></a>';
        });
        list.innerHTML = html;
        sel = 0;
        // keep DOM order == hits order for keyboard nav
        hits = Array.prototype.map.call(list.querySelectorAll('.search-hit'), function (a) { return a; });
    }

    function move(d) {
        if (!hits.length) return;
        hits[sel].setAttribute('aria-selected', 'false');
        sel = (sel + d + hits.length) % hits.length;
        hits[sel].setAttribute('aria-selected', 'true');
        hits[sel].scrollIntoView({ block: 'nearest' });
        input.setAttribute('aria-activedescendant', hits[sel].id);
    }

    function open(q, s) {
        setScope(s);
        lastFocus = document.activeElement;
        modal.hidden = false;
        document.documentElement.classList.add('lock-search');
        if (typeof q === 'string') input.value = q;
        input.focus(); input.select();
        load().then(function () { render(input.value); });
    }
    function close() {
        modal.hidden = true;
        document.documentElement.classList.remove('lock-search');
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    var onDocs = document.body.classList.contains('docs');

    document.addEventListener('click', function (e) {
        var opener = e.target.closest('[data-search-open]');
        var sc = e.target.closest('[data-scope]');
        if (opener) { e.preventDefault(); open(undefined, opener.getAttribute('data-search-open') || 'docs'); }
        else if (sc && modal.contains(sc)) {
            setScope(sc.getAttribute('data-scope'));
            load().then(function () { render(input.value); });
            input.focus();
        }
        else if (e.target.closest('[data-search-close]')) close();
        else if (e.target.closest('[data-q]')) { input.value = e.target.closest('[data-q]').getAttribute('data-q'); render(input.value); input.focus(); }
        else if (e.target.closest('.search-hit')) close();
    });
    input.addEventListener('input', function () { if (index) render(input.value); });
    input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
        else if (e.key === 'Enter' && hits[sel]) { e.preventDefault(); window.location.href = hits[sel].href; close(); }
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !modal.hidden) { close(); return; }
        var tag = (e.target.tagName || '').toLowerCase();
        var typing = tag === 'input' || tag === 'textarea' || e.target.isContentEditable;
        if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault(); modal.hidden ? open(undefined, 'all') : close();
        } else if (e.key === '/' && !typing) {
            e.preventDefault(); modal.hidden ? open(undefined, onDocs ? 'docs' : 'all') : close();
        }
    });

    var m = /[?&]q=([^&]+)/.exec(location.search);
    if (m) open(decodeURIComponent(m[1].replace(/\+/g, ' ')), onDocs ? 'docs' : 'all');
})();
