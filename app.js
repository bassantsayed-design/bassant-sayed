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
        var canHover = window.matchMedia('(hover: hover)').matches;
        reel.muted = true;

        function startReel() {
            var attempt = reel.play();
            if (attempt && attempt.catch) attempt.catch(function () {});
        }

        /* reduced motion: the reel rests on its poster until someone asks for it */
        if (!reduce.matches) startReel();

        /* with a pointer it plays while the pointer is on it, and rests when it leaves */
        if (canHover && !reduce.matches) {
            var reelHold = reel.closest('.film-frame') || reel;
            reelHold.addEventListener('pointerenter', startReel);
            reelHold.addEventListener('pointerleave', function () { reel.pause(); });
        }

        /* a tap plays and pauses; the sound keeps its own button */
        reel.addEventListener('click', function () {
            if (canHover) { setSound(reel.muted); return; }
            if (reel.paused) startReel();
            else reel.pause();
        });
        if (soundBtn) {
            soundBtn.addEventListener('click', function (event) {
                event.stopPropagation();
                setSound(reel.muted);
            });
        }
    }

    /* one-time reveal, children rise in sequence */
    var blocks = document.querySelectorAll('.reveal');

    function prime(group) {
        var kids = group.children;
        for (var k = 0; k < kids.length; k++) {
            var kid = kids[k];
            if (kid.nodeType !== 1 || kid.classList.contains('w')) continue;
            kid.classList.add('rise');
            if (kids.length > 1) kid.style.transitionDelay = Math.min(k, 5) * 70 + 'ms';
        }
    }

    if (reduce.matches || !('IntersectionObserver' in window)) {
        for (var i = 0; i < blocks.length; i++) {
            blocks[i].removeAttribute('data-hidden');
            blocks[i].classList.add('is-in');
        }
    } else {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                entry.target.removeAttribute('data-hidden');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });

        for (var j = 0; j < blocks.length; j++) {
            var block = blocks[j];
            prime(block);
            if (block.getBoundingClientRect().top > window.innerHeight * 0.92) {
                block.setAttribute('data-hidden', '');
                observer.observe(block);
            } else {
                block.classList.add('is-in');
            }
        }
    }








    /* the contact penguin arrives once, when the contact block comes into view */
    var cpeng = document.getElementById('contactPenguin');
    if (cpeng) {
        var cpFrames = cpeng.querySelectorAll('.contact-penguin-frame');
        var cpShow = function (i) {
            for (var f = 0; f < cpFrames.length; f++) cpFrames[f].classList.toggle('is-on', f === i);
        };
        var cpTimers = [];
        var cpWaved = false;
        var cpWave = function () {
            for (var t = 0; t < cpTimers.length; t++) clearTimeout(cpTimers[t]);
            cpTimers = [];
            var seq = [1, 2, 1, 2, 1, 2, 1];   /* 0-based: frames 2 and 3 alternate */
            var at = 0;
            for (var s2 = 0; s2 < seq.length; s2++) {
                at += 120;
                (function (idx, delay) {
                    cpTimers.push(setTimeout(function () { cpShow(idx); }, delay));
                })(seq[s2], at);
            }
            cpTimers.push(setTimeout(function () { cpShow(3); }, at + 120));
            cpTimers.push(setTimeout(function () { cpShow(0); }, at + 120 + 3000));
        };
        if (!reduce.matches && 'IntersectionObserver' in window) {
            var cpObs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        cpeng.classList.add('is-in');
                        if (!cpWaved) { cpWaved = true; cpTimers.push(setTimeout(cpWave, 520)); }
                    } else {
                        cpeng.classList.remove('is-in');
                        cpWaved = false;
                        for (var t2 = 0; t2 < cpTimers.length; t2++) clearTimeout(cpTimers[t2]);
                        cpTimers = [];
                        cpShow(0);
                    }
                });
            }, { threshold: 0.4 });
            cpObs.observe(cpeng);
        } else {
            cpeng.classList.add('is-in');
            cpShow(0);
        }
    }

    /* the penguin walks along the frame's top edge toward the pointer */
    var walkMedia = document.querySelector('.film-media');
    var walkHold = walkMedia ? walkMedia.querySelector('.penguin-hold') : null;
    if (walkMedia && walkHold && !reduce.matches && window.matchMedia('(hover: hover)').matches && window.innerWidth > 620) {
        var px = 0;
        var target = 0;
        var raf = null;
        var restLeft = 10;
        var step = function () {
            px += (target - px) * 0.18;
            if (Math.abs(target - px) < 0.4) px = target;
            walkHold.style.setProperty('--px', px.toFixed(1) + 'px');
            if (px !== target) raf = window.requestAnimationFrame(step);
            else raf = null;
        };
        var go = function () {
            if (!raf) raf = window.requestAnimationFrame(step);
        };
        walkMedia.addEventListener('pointermove', function (event) {
            var mediaRect = walkMedia.getBoundingClientRect();
            var frame = walkMedia.querySelector('.film-frame');
            if (!frame) return;
            var frameRect = frame.getBoundingClientRect();
            var width = walkHold.offsetWidth || 56;
            var wanted = event.clientX - frameRect.left - width / 2;
            var maxX = frameRect.width - width - restLeft;
            var next = Math.max(0, Math.min(maxX, wanted));
            if (next < target - 1) walkHold.classList.add('is-left');
            else if (next > target + 1) walkHold.classList.remove('is-left');
            walkHold.classList.add('is-walking');
            target = next;
            go();
        });
        walkMedia.addEventListener('pointerleave', function () {
            walkHold.classList.remove('is-left');
            walkHold.classList.remove('is-walking');
            target = 0;
            go();
        });
    }

    /* the penguin turns its head now and then, and toward the visitor on scroll */
    var pHead = document.querySelector('.penguin-hold');
    var pFrames = pHead ? pHead.querySelectorAll('.penguin-frame') : [];
    if (pFrames.length === 4 && !reduce.matches && window.innerWidth > 620) {
        var pTimers = [];
        var pCycle = null;
        var showP = function (i) {
            for (var k = 0; k < pFrames.length; k++) pFrames[k].classList.toggle('is-on', k === i);
        };
        var stopP = function () {
            for (var t = 0; t < pTimers.length; t++) clearTimeout(pTimers[t]);
            pTimers = [];
            if (pCycle) { clearInterval(pCycle); pCycle = null; }
        };
        var stepP = function (i, ms) { pTimers.push(setTimeout(function () { showP(i); }, ms)); };
        var turn = function () {
            stopP();
            stepP(1, 140);   /* head front-on */
            stepP(2, 300);   /* turned away */
            stepP(1, 620);   /* back through front-on */
            stepP(0, 780);   /* rest */
            stepP(3, 2450);  /* slow glance up */
            stepP(0, 3120);  /* rest */
        };
        var startCycle = function () { pCycle = setInterval(turn, 7200); };
        startCycle();
        setTimeout(turn, 2800);
        var settle = null;
        var lastScroll = 0;
        window.addEventListener('scroll', function () {
            var now = Date.now();
            if (now - lastScroll < 120) return;
            lastScroll = now;
            stopP();
            showP(1);
            if (settle) clearTimeout(settle);
            settle = setTimeout(function () { showP(0); startCycle(); setTimeout(turn, 1400); }, 950);
        }, { passive: true });
    }

    /* voice note under the portrait: nothing plays until it is tapped */
    var voiceBar = document.getElementById('voiceBar');
    if (voiceBar) {
        var voiceBtn = voiceBar.querySelector('.voice-play');
        var voiceBars = voiceBar.querySelectorAll('.voice-wave i');
        var voiceTime = voiceBar.querySelector('.voice-time');
        var voiceAudio = null;
        var paintVoice = function (ratio) {
            var lit = Math.round(ratio * voiceBars.length);
            for (var b = 0; b < voiceBars.length; b++) {
                if (b < lit) voiceBars[b].classList.add('on');
                else voiceBars[b].classList.remove('on');
            }
        };
        voiceBtn.addEventListener('click', function () {
            if (!voiceAudio) {
                voiceAudio = new Audio(voiceBar.getAttribute('data-src'));
                voiceAudio.preload = 'auto';
                voiceAudio.addEventListener('timeupdate', function () {
                    if (voiceAudio.duration) paintVoice(voiceAudio.currentTime / voiceAudio.duration);
                    var left = Math.max(0, Math.ceil(voiceAudio.duration - voiceAudio.currentTime));
                    voiceTime.textContent = voiceAudio.duration ? '0:' + String(left).padStart(2, '0') : '0:09';
                });
                voiceAudio.addEventListener('ended', function () { paintVoice(0); voiceTime.textContent = '0:09'; });
                voiceAudio.addEventListener('error', function () { voiceBar.classList.add('is-missing'); });
            }

        if ('IntersectionObserver' in window) {
            var voiceSeen = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting && voiceAudio && !voiceAudio.paused) {
                        voiceAudio.pause();
                        paintVoice(0);
                        voiceTime.textContent = '0:09';
                    }
                });
            }, { threshold: 0.25 });
            voiceSeen.observe(voiceBar);
        }
            if (voiceBar.classList.contains('is-missing')) return;
            if (voiceAudio.paused) {
                var p = voiceAudio.play();
                if (p && p.catch) p.catch(function () {});
            } else {
                voiceAudio.pause();
            }
        });
    }

    /* About: the key words take the accent in turn, and give it back */
    var marks = document.querySelectorAll('.mark');
    if (marks.length) {
        var aboutPara = marks[0].closest('p');
        if (!reduce.matches && 'IntersectionObserver' in window && aboutPara) {
            var markObs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    for (var m = 0; m < marks.length; m++) {
                        var mark = marks[m];
                        if (entry.isIntersecting) {
                            mark.style.transitionDelay = (m * 170) + 'ms';
                            mark.classList.add('on');
                        } else {
                            mark.style.transitionDelay = '0ms';
                            mark.classList.remove('on');
                        }
                    }
                });
            }, { threshold: 0.55 });
            markObs.observe(aboutPara);
        } else {
            for (var m2 = 0; m2 < marks.length; m2++) marks[m2].classList.add('on');
        }
    }

    /* the portrait sits a little deeper than the page as it scrolls */
    var parallaxHold = document.querySelector('.portrait-hold');
    if (parallaxHold && !reduce.matches) {
        var ticking = false;
        var drift = function () {
            var rect = parallaxHold.getBoundingClientRect();
            var mid = rect.top + rect.height / 2 - window.innerHeight / 2;
            var off = Math.max(-1, Math.min(1, mid / window.innerHeight)) * -16;
            parallaxHold.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
            ticking = false;
        };
        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(drift);
        }, { passive: true });
        drift();
    }

    /* video track: play a piece in place */
    var pieces = document.querySelectorAll('.thumb[data-video]');
    for (var p = 0; p < pieces.length; p++) {
        (function (thumb) {
            var btn = thumb.querySelector('.thumb-play');
            if (!btn) return;
            btn.addEventListener('click', function (event) {
                event.preventDefault();
                event.stopPropagation();
                if (thumb.querySelector('.thumb-video')) return;
                var others = document.querySelectorAll('.thumb-video');
                for (var o = 0; o < others.length; o++) {
                    others[o].pause();
                    if (others[o].parentNode) others[o].parentNode.classList.remove('is-playing');
                    others[o].remove();
                }
                var v = document.createElement('video');
                v.className = 'thumb-video';
                if (thumb.getAttribute('data-fit') === 'contain') v.classList.add('thumb-video-contain');
                v.src = thumb.getAttribute('data-video');
                v.poster = thumb.querySelector('.thumb-img') ? thumb.querySelector('.thumb-img').getAttribute('src') : '';
                v.controls = true;
                v.playsInline = true;
                v.setAttribute('playsinline', '');
                v.preload = 'auto';
                thumb.appendChild(v);
                thumb.classList.add('is-playing');
                var play = v.play();
                if (play && play.catch) play.catch(function () {});
                v.addEventListener('ended', function () {
                    v.remove();
                    thumb.classList.remove('is-playing');
                });
            });
        })(pieces[p]);
    }

    /* tool names arrive one after another */
    var toolWrap = document.querySelector('.tools');
    if (toolWrap) {
        var tools = toolWrap.querySelectorAll('.tool');
        for (var t = 0; t < tools.length; t++) tools[t].style.setProperty('--t', t);
        if (!reduce.matches && 'IntersectionObserver' in window) {
            toolWrap.classList.add('will-in');
            var toolObs = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    toolWrap.classList.add('tools-in');
                    toolObs.unobserve(entry.target);
                });
            }, { threshold: 0.2 });
            toolObs.observe(toolWrap);
        } else {
            toolWrap.classList.add('tools-in');
        }
    }

    /* the illustration tilts a little toward the pointer */
    var hold = document.querySelector('.portrait-hold');
    var frame = hold ? hold.querySelector('.portrait-frame') : null;
    if (hold && frame && !reduce.matches && window.matchMedia('(hover: hover)').matches) {
        hold.addEventListener('pointermove', function (event) {
            var rect = hold.getBoundingClientRect();
            var dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            var dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            var rx = Math.max(-1, Math.min(1, dy)) * -4;
            var ry = Math.max(-1, Math.min(1, dx)) * 5;
            frame.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
            frame.style.boxShadow = (ry * -0.9).toFixed(1) + 'px ' + (18 - rx * 1.2).toFixed(1) + 'px 34px rgba(43, 35, 32, 0.17)';
        });
        hold.addEventListener('pointerleave', function () {
            frame.style.transform = '';
            frame.style.boxShadow = '';
        });
    }
})();
