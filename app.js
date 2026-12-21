(function () {
    'use strict';

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* the note on the illustration */
    var btn = document.getElementById('portraitBtn');
    var note = document.getElementById('portraitNote');
    var TEXT = 'She built this page. I just live here.';
    var timer = null;

    function closeNote() {
        if (timer) { window.clearTimeout(timer); timer = null; }
        if (!note || !btn) return;
        note.textContent = '';
        note.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
    }

    function openNote() {
        if (!note || !btn) return;
        note.textContent = TEXT;
        note.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        timer = window.setTimeout(closeNote, 4200);
    }

    if (btn && note) {
        btn.addEventListener('click', function () {
            if (note.classList.contains('is-open')) closeNote();
            else openNote();
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') closeNote();
        });
    }

    /* the showreel */
    var reel = document.getElementById('reel');
    var soundBtn = document.getElementById('soundBtn');
    var soundLabel = document.getElementById('soundLabel');

    function setSound(on) {
        if (!reel) return;
        reel.muted = !on;
        if (on) {
            var attempt = reel.play();
            if (attempt && attempt.catch) attempt.catch(function () {});
        }
        if (soundBtn) {
            soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
            soundBtn.setAttribute('aria-label', on ? 'Mute the showreel' : 'Unmute the showreel');
            soundBtn.classList.add('is-shown');
        }
        if (soundLabel) soundLabel.textContent = on ? 'Sound on' : 'Sound off';
    }

    if (reel) {
        reel.muted = true;
        var play = reel.play();
        if (play && play.catch) play.catch(function () {});
        reel.addEventListener('click', function () {
            setSound(reel.muted);
        });
        if (soundBtn) {
            soundBtn.addEventListener('click', function (event) {
                event.stopPropagation();
                setSound(reel.muted);
            });
        }
    }

    /* one-time reveal */
    var blocks = document.querySelectorAll('.reveal');
    if (reduce.matches || !('IntersectionObserver' in window)) {
        for (var i = 0; i < blocks.length; i++) blocks[i].removeAttribute('data-hidden');
    } else {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.removeAttribute('data-hidden');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });

        for (var j = 0; j < blocks.length; j++) {
            var block = blocks[j];
            if (block.getBoundingClientRect().top > window.innerHeight * 0.92) {
                block.setAttribute('data-hidden', '');
                observer.observe(block);
            }
        }
    }
})();
