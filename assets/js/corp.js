/* Corporate pages: tabs ([data-cp-tabs]). */
(function () {
    'use strict';
    document.querySelectorAll('[data-cp-tabs]').forEach(function (box) {
        var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
        function show(i, focus) {
            tabs.forEach(function (t, j) {
                var on = i === j;
                t.setAttribute('aria-selected', String(on));
                t.tabIndex = on ? 0 : -1;
                var p = document.getElementById(t.getAttribute('aria-controls'));
                if (p) p.hidden = !on;
            });
            if (focus) tabs[i].focus();
        }
        tabs.forEach(function (t, i) {
            t.addEventListener('click', function () { show(i); });
            t.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    show((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true);
                }
            });
        });
    });
})();
