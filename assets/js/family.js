/* Cipi — the family, in the footer: one project at a time on the stage, with a tab for each.
   The list of links comes from _source/family.json (scripts/build.py) and stays as it is without JavaScript.
   The stage moves on when the bar of the selected tab is full (a CSS animation): hovering, keyboard focus, the
   pause button and a footer out of view hold it, and with reduced motion it waits. */
(function () {
    'use strict';
    var band = document.querySelector('[data-family]');
    var list = band && band.querySelector('.fam-list');
    if (!list) return;

    var links = Array.prototype.slice.call(list.querySelectorAll('a'));
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var stage = el('div', { 'class': 'fam-stage' });
    var tablist = el('div', { 'class': 'fam-tabs', role: 'tablist', 'aria-label': 'The projects of the family' });
    var tabs = [], panels = [], index = 0, playing = false;

    function el(tag, attrs, children) {
        var n = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
        (children || []).forEach(function (c) { n.append(c); });
        return n;
    }
    function icon(d) {
        var s = el('span', { 'class': 'fam-icon', 'aria-hidden': 'true' });
        s.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
        return s;
    }
    function two(n) { return (n < 10 ? '0' : '') + n; }

    links.forEach(function (a, n) {
        var id = a.getAttribute('data-id');
        var style = a.getAttribute('style');
        var name = a.querySelector('span').textContent;
        var src = a.querySelector('img').getAttribute('src');
        var here = a.hasAttribute('aria-current');
        if (here) index = n;

        var bar = el('span', { 'class': 'fam-bar', 'aria-hidden': 'true' });
        bar.addEventListener('animationend', function () { if (playing && n === index) select(index + 1); });
        var tab = el('button', {
            type: 'button', role: 'tab', id: 'family-tab-' + id, 'class': 'fam-tab' + (here ? ' is-here' : ''),
            'aria-controls': 'family-panel-' + id
        }, [el('img', { src: src, alt: '', width: 30, height: 30 }), el('span', {}, [name]), bar]);
        tab.addEventListener('click', function () { select(n); });
        tabs.push(tab);

        var count = el('p', { 'class': 'fam-count' }, [two(n + 1) + ' / ' + links.length]);
        if (here) count.append(el('span', {}, ['You are here']));
        var go = el('a', { 'class': 'btn fam-link', href: a.getAttribute('href') }, [here ? 'cipi.sh' : a.host, icon('M5 12h14M13 6l6 6-6 6')]);
        if (!here) { go.target = '_blank'; go.rel = 'noopener'; }
        panels.push(el('div', {
            'class': 'fam-panel', role: 'tabpanel', id: 'family-panel-' + id, 'aria-labelledby': tab.id, style: style
        }, [
            el('div', { 'class': 'fam-copy' }, [
                count,
                el('p', { 'class': 'fam-name' }, [name]),
                el('p', { 'class': 'fam-text' }, [a.querySelector('small').textContent]),
                go
            ]),
            // The four squares of the mark: the project is in the lit one
            el('div', { 'class': 'fam-mark', 'aria-hidden': 'true' }, [
                el('i'), el('i', {}, [el('img', { src: src, alt: '', width: 72, height: 72 })]), el('i'), el('i')
            ])
        ]));
    });

    function select(next, focus) {
        index = (next + tabs.length) % tabs.length;
        tabs.forEach(function (tab, n) {
            var on = n === index;
            tab.setAttribute('aria-selected', String(on));
            tab.tabIndex = on ? 0 : -1;
            panels[n].classList.toggle('is-active', on);
            panels[n].inert = !on;
        });
        var tab = tabs[index];
        if (focus) tab.focus();
        if (tablist.scrollWidth > tablist.clientWidth) {
            tablist.scrollTo({
                left: tab.offsetLeft - (tablist.clientWidth - tab.offsetWidth) / 2,
                behavior: reduced ? 'auto' : 'smooth'
            });
        }
    }

    function control(label, d, fn) {
        var b = el('button', { type: 'button', 'class': 'fam-btn', 'aria-label': label }, [icon(d)]);
        b.addEventListener('click', fn);
        return b;
    }
    var PAUSE = 'M9 6v12M15 6v12', PLAY = 'M8 5.5v13l10-6.5z';
    var toggle = control('Pause', PAUSE, function () { play(!playing); });
    function play(on) {
        playing = on;
        band.classList.toggle('is-playing', on);
        toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
        toggle.replaceChildren(icon(on ? PAUSE : PLAY));
        stage.setAttribute('aria-live', on ? 'off' : 'polite');
    }

    tablist.addEventListener('keydown', function (e) {
        var to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(to, true);
    });

    // A swipe on the stage changes project, and is not a click on its link
    var start = null, swiped = false;
    stage.addEventListener('pointerdown', function (e) { start = e.clientX; swiped = false; });
    stage.addEventListener('pointerup', function (e) {
        if (start === null) return;
        var move = e.clientX - start;
        start = null;
        if (Math.abs(move) < 48) return;
        swiped = true;
        select(index + (move < 0 ? 1 : -1));
    });
    stage.addEventListener('click', function (e) { if (swiped) e.preventDefault(); swiped = false; }, true);
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

    new IntersectionObserver(function (entries) {
        band.classList.toggle('is-offscreen', !entries[0].isIntersecting);
    }, { threshold: 0.25 }).observe(band);

    panels.forEach(function (p) { stage.append(p); });
    tabs.forEach(function (t) { tablist.append(t); });
    band.querySelector('.fam-head').append(el('div', { 'class': 'fam-controls' }, [
        control('Previous project', 'M15 6l-6 6 6 6', function () { select(index - 1); }),
        toggle,
        control('Next project', 'M9 6l6 6-6 6', function () { select(index + 1); })
    ]));
    list.replaceWith(stage, tablist);
    play(!reduced);
    select(index);
})();
