/* ==========================================================
   Daara Mafatikhoul Bishri - js/site.js
   Script commun à toutes les pages.
   ========================================================== */
(function () {
    'use strict';

    window.dzReady = true;

    var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Données de contact (à remplacer par les vraies) */
    var WA_NUMBER = '221764975644';
    var EMAIL = 'contact@daara-bishri.sn';

    function $(sel, root) { return (root || document).querySelector(sel); }
    function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    /* ---------- 1. En-tête : menu mobile, sous-menu, ombre au défilement ---------- */

    function initHeader() {
        var header = $('.dz-header');
        if (!header) return;

        var check = $('#dz-nav-check', header);
        var toggler = $('.dz-toggler', header);
        var ddList = $all('.dz-dd', header);

        function closeDropdowns(except) {
            ddList.forEach(function (dd) {
                if (dd === except) return;
                dd.classList.remove('open');
                var b = $('.dz-dd-btn', dd);
                if (b) b.setAttribute('aria-expanded', 'false');
            });
        }

        /* Le menu s'ouvre grâce à la case à cocher (si présente, marche même sans JavaScript)
           ou via le bouton .dz-toggler sur les pages qui n'ont pas #dz-nav-check. */
        var isOpen = false;

        function sync() {
            var open = check ? !!check.checked : isOpen;
            header.classList.toggle('menu-open', open);
            if (toggler) {
                toggler.setAttribute('aria-expanded', String(open));
                toggler.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
            }
            if (!open) closeDropdowns();
        }

        function setMenu(open) {
            isOpen = !!open;
            if (check) check.checked = isOpen;
            sync();
        }

        if (check) check.addEventListener('change', sync);

        if (toggler) {
            if (!check) {
                toggler.addEventListener('click', function (e) {
                    e.stopPropagation();
                    setMenu(!isOpen);
                });
            }
            toggler.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setMenu(check ? !check.checked : !isOpen);
                }
            });
        }

        ddList.forEach(function (dd) {
            var btn = $('.dz-dd-btn', dd);
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                var open = !dd.classList.contains('open');
                closeDropdowns(dd);
                dd.classList.toggle('open', open);
                btn.setAttribute('aria-expanded', String(open));
            });
        });

        $all('.dz-menu a', header).forEach(function (a) {
            a.addEventListener('click', function () { setMenu(false); });
        });

        document.addEventListener('click', function (e) {
            if (!header.contains(e.target)) {
                setMenu(false);
                closeDropdowns();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                setMenu(false);
                closeDropdowns();
            }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth >= 1100) setMenu(false);
        });

        sync();
    }

    /* ---------- 2. Défilement : ombre, barre de progression, bouton retour ---------- */

    function initScroll() {
        var header = $('.dz-header');
        var bar = document.createElement('div');
        bar.className = 'dz-progress';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);

        var topBtn = $('#haut-page');
        if (!topBtn) {
            topBtn = document.createElement('button');
            topBtn.id = 'haut-page';
            topBtn.type = 'button';
            topBtn.setAttribute('aria-label', 'Retour en haut');
            topBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>';
            document.body.appendChild(topBtn);
        }

        var heroBg = $('.dz-hero-bg');
        var ticking = false;

        function update() {
            var y = window.pageYOffset || document.documentElement.scrollTop;
            var max = document.documentElement.scrollHeight - window.innerHeight;
            if (header) header.classList.toggle('scrolled', y > 10);
            bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
            topBtn.classList.toggle('show', y > 500);
            topBtn.style.setProperty('--p', max > 0 ? Math.min(100, (y / max) * 100).toFixed(1) : 0);
            if (heroBg && !REDUCE && y < window.innerHeight) {
                heroBg.style.marginTop = (y * 0.18) + 'px';
            }
            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });

        topBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' });
        });

        update();
    }

    /* ---------- 3. Apparition au défilement ---------- */

    function initReveal() {
        var els = $all('.reveal');
        if (!els.length) return;

        if (REDUCE || !('IntersectionObserver' in window)) {
            els.forEach(function (el) { el.classList.add('visible'); });
            return;
        }

        /* Décalage automatique entre les éléments d'un même groupe */
        $all('.dz-stagger').forEach(function (group) {
            $all('.reveal', group).forEach(function (el, i) {
                el.style.setProperty('--d', (i * 0.12) + 's');
            });
        });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                en.target.classList.add('visible');
                io.unobserve(en.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        els.forEach(function (el) { io.observe(el); });
    }

    /* ---------- 4. Images manquantes : on garde le fond décoratif ---------- */

    function initImages() {
        function mark(img) {
            var media = img.closest('.dz-card-media, .dz-portrait');
            if (media) media.classList.add('no-img');
            img.style.display = 'none';
        }
        $all('.dz-card-media img, .dz-portrait img').forEach(function (img) {
            img.addEventListener('error', function () { mark(img); });
            if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) mark(img);
        });
    }

    /* ---------- 5. Carrousel de la page Kaggu ---------- */

    function initCarousel() {
        var root = $('.dz-slides');
        if (!root) return;

        var slides = $all('.dz-slide', root);
        var dots = $all('.dz-dots button', root);
        var current = 0;
        var timer = null;

        function show(n) {
            current = (n + slides.length) % slides.length;
            slides.forEach(function (s, k) {
                s.classList.toggle('active', k === current);
                s.setAttribute('aria-hidden', k === current ? 'false' : 'true');
            });
            dots.forEach(function (d, k) {
                d.classList.toggle('active', k === current);
                d.setAttribute('aria-current', k === current ? 'true' : 'false');
            });
        }
        function play() {
            if (REDUCE || timer) return;
            timer = setInterval(function () { show(current + 1); }, 6000);
        }
        function stop() {
            clearInterval(timer);
            timer = null;
        }

        var prev = $('.dz-prev', root);
        var next = $('.dz-next', root);
        if (prev) prev.addEventListener('click', function () { show(current - 1); });
        if (next) next.addEventListener('click', function () { show(current + 1); });
        dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });

        root.addEventListener('mouseenter', stop);
        root.addEventListener('mouseleave', play);
        root.addEventListener('focusin', stop);
        root.addEventListener('focusout', play);
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) stop(); else play();
        });

        var x0 = null;
        root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
        root.addEventListener('touchend', function (e) {
            if (x0 === null) return;
            var dx = e.changedTouches[0].clientX - x0;
            if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
            x0 = null;
        });

        show(0);
        play();
    }

    /* ---------- 6. FAQ : une seule question ouverte à la fois ---------- */

    function initFaq() {
        var items = $all('.dz-faq details');
        items.forEach(function (d) {
            d.addEventListener('toggle', function () {
                if (!d.open) return;
                items.forEach(function (o) { if (o !== d) o.open = false; });
            });
        });
    }

    /* ---------- 6b. Onglets (page Qacidas) ---------- */

    function initTabs() {
        $all('.dz-tabs').forEach(function (list) {
            var tabs = $all('[role="tab"]', list);

            function select(tab, focus) {
                tabs.forEach(function (t) {
                    var on = t === tab;
                    t.setAttribute('aria-selected', String(on));
                    t.setAttribute('tabindex', on ? '0' : '-1');
                    var panel = document.getElementById(t.getAttribute('aria-controls'));
                    if (panel) panel.hidden = !on;
                });
                if (focus) tab.focus();
            }

            tabs.forEach(function (tab, i) {
                tab.addEventListener('click', function () { select(tab, false); });
                tab.addEventListener('keydown', function (e) {
                    var k = e.key;
                    if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
                    if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
                    if (k === 'Home') { e.preventDefault(); select(tabs[0], true); }
                    if (k === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
                });
            });
        });
    }

    /* ---------- 7. Formulaire de contact ---------- */

    function initContactForm() {
        var form = $('#form-contact');
        if (!form) return;

        var fields = {
            nom: $('#nom', form),
            email: $('#email', form),
            sujet: $('#sujet', form),
            message: $('#message', form)
        };
        var merci = $('#merci');

        function check(el) {
            var v = el.value.trim();
            var ok = !!v;
            if (el === fields.email) ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
            el.closest('.dz-field').classList.toggle('invalid', !ok);
            el.setAttribute('aria-invalid', String(!ok));
            return ok;
        }

        Object.keys(fields).forEach(function (k) {
            var el = fields[k];
            el.addEventListener('blur', function () { check(el); });
            el.addEventListener('input', function () {
                if (el.closest('.dz-field').classList.contains('invalid')) check(el);
            });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var ok = Object.keys(fields).map(function (k) { return check(fields[k]); }).every(Boolean);
            if (!ok) {
                var bad = $('.dz-field.invalid input, .dz-field.invalid select, .dz-field.invalid textarea', form);
                if (bad) bad.focus();
                if (merci) merci.classList.remove('show');
                return;
            }

            var mode = (e.submitter && e.submitter.value) || 'mail';
            var nom = fields.nom.value.trim();
            var mail = fields.email.value.trim();
            var sujet = fields.sujet.value;
            var msg = fields.message.value.trim();
            var texte = msg + '\n\n' + nom + '\n' + mail;

            if (mode === 'wa') {
                var wa = 'Bonjour, ' + sujet + '\n\n' + texte;
                window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(wa), '_blank', 'noopener');
            } else {
                window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(sujet + ' - ' + nom) +
                    '&body=' + encodeURIComponent(texte);
            }

            if (merci) merci.classList.add('show');
            form.reset();
        });
    }

    /* ---------- 8. Soutenir le Daara avec Wave ---------- */

    function initWave() {
        var box = $('#soutenir');
        if (!box) return;

        var link = (box.getAttribute('data-wave-link') || '').trim();
        var numero = (box.getAttribute('data-wave-numero') || '').trim();
        var btns = $all('.montant', box);
        var autre = $('#autre-montant', box);
        var pay = $('#btn-wave', box);
        var msg = $('#wave-msg', box);
        var copier = $('#copier-num', box);
        var montant = 0;

        /* Si data-wave-link est vide, on utilise le lien du bouton « Payer avec Wave » */
        if (!link && pay) {
            var h = (pay.getAttribute('href') || '').trim();
            if (/^https?:\/\//i.test(h)) link = h;
        }

        function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
        function say(text, err) {
            msg.textContent = text;
            msg.classList.toggle('err', !!err);
        }

        btns.forEach(function (b) {
            b.addEventListener('click', function () {
                btns.forEach(function (o) { o.classList.remove('active'); });
                b.classList.add('active');
                montant = parseInt(b.getAttribute('data-m'), 10) || 0;
                autre.value = '';
                say('Montant choisi : ' + fmt(montant) + ' F');
            });
        });

        autre.addEventListener('input', function () {
            btns.forEach(function (o) { o.classList.remove('active'); });
            montant = parseInt(autre.value, 10) || 0;
            say(montant >= 100 ? 'Montant choisi : ' + fmt(montant) + ' F' : '');
        });

        pay.addEventListener('click', function (e) {
            e.preventDefault();
            if (montant < 100) {
                say('Choisissez un montant (100 F minimum).', true);
                return;
            }
            if (link) {
                var url = link + (link.indexOf('?') === -1 ? '?' : '&') + 'amount=' + montant;
                window.open(url, '_blank', 'noopener');
                say('Redirection vers Wave...');
            } else {
                say('Le lien de paiement Wave n\u2019est pas encore configuré. Envoyez ' + fmt(montant) +
                    ' F au numéro Wave ci-dessous.', true);
            }
        });

        copier.addEventListener('click', function () {
            var brut = numero.replace(/\s/g, '');
            function ok() {
                var old = copier.textContent;
                copier.textContent = 'Copié';
                setTimeout(function () { copier.textContent = old; }, 1600);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(brut).then(ok, function () { say('Copie impossible.', true); });
            } else {
                var t = document.createElement('textarea');
                t.value = brut;
                document.body.appendChild(t);
                t.select();
                try { document.execCommand('copy'); ok(); } catch (err) { say('Copie impossible.', true); }
                document.body.removeChild(t);
            }
        });

        /* Mise en évidence quand on arrive par le lien #soutenir */
        function flash() {
            if (location.hash === '#soutenir') {
                box.classList.remove('flash');
                void box.offsetWidth;
                box.classList.add('flash');
            }
        }
        window.addEventListener('hashchange', flash);
        flash();
    }

    /* ==========================================================
       ANIMATIONS : curseur, projecteur, aimant, inclinaison,
       ondulation, défilement fluide, menu intelligent, particules
       ========================================================== */

    var FINE = !!(window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches);

    function mk(cls) {
        var d = document.createElement('div');
        d.className = cls;
        d.setAttribute('aria-hidden', 'true');
        document.body.appendChild(d);
        return d;
    }

    /* ---------- A. Curseur personnalisé ---------- */
    function initCursor() {
        if (!FINE || REDUCE) return;
        var dot = mk('dz-cur-dot'), ring = mk('dz-cur-ring');
        var x = -100, y = -100, rx = -100, ry = -100, shown = false;

        document.addEventListener('mousemove', function (e) {
            x = e.clientX; y = e.clientY;
            if (!shown) {
                shown = true; rx = x; ry = y;
                document.documentElement.classList.add('dz-cc');
                dot.classList.add('on'); ring.classList.add('on');
            }
        }, { passive: true });
        document.addEventListener('mouseover', function (e) {
            var t = e.target.closest ? e.target : null;
            if (!t) return;
            ring.classList.toggle('hover', !!t.closest('a, button, summary, label, select, [role="button"], .montant'));
            ring.classList.toggle('text', !!t.closest('input, textarea'));
        });
        document.addEventListener('mousedown', function () { ring.classList.add('down'); });
        document.addEventListener('mouseup', function () { ring.classList.remove('down'); });
        document.documentElement.addEventListener('mouseleave', function () {
            dot.classList.remove('on'); ring.classList.remove('on'); shown = false;
        });

        (function loop() {
            rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
            dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
            ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) translate(-50%,-50%)';
            requestAnimationFrame(loop);
        })();
    }

    /* ---------- B. Projecteur lumineux qui suit la souris ---------- */
    function initSpotlight() {
        if (!FINE || REDUCE) return;
        var s = mk('dz-spot');
        var x = innerWidth / 2, y = innerHeight / 2, sx = x, sy = y;
        document.addEventListener('mousemove', function (e) {
            x = e.clientX; y = e.clientY; s.classList.add('on');
        }, { passive: true });
        document.documentElement.addEventListener('mouseleave', function () { s.classList.remove('on'); });
        (function loop() {
            sx += (x - sx) * 0.12; sy += (y - sy) * 0.12;
            s.style.setProperty('--sx', sx.toFixed(1) + 'px');
            s.style.setProperty('--sy', sy.toFixed(1) + 'px');
            requestAnimationFrame(loop);
        })();
    }

    /* ---------- C. Boutons magnétiques ---------- */
    function initMagnetic() {
        if (!FINE || REDUCE) return;
        $all('.dz-btn, .dz-link, #haut-page, .dz-arrow-btn, .dz-social a, .dz-dots button, .dj-hero-links a').forEach(function (el) {
            var cur = '0px 0px';
            el.addEventListener('mousemove', function (e) {
                var r = el.getBoundingClientRect();
                var dx = (e.clientX - (r.left + r.width / 2)) * 0.28;
                var dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
                cur = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
                el.style.translate = cur;
            });
            el.addEventListener('mouseleave', function () {
                if (el.animate) {
                    el.animate([{ translate: cur }, { translate: '0px 0px' }],
                        { duration: 450, easing: 'cubic-bezier(0.22,0.8,0.2,1)' });
                }
                el.style.translate = '';
                cur = '0px 0px';
            });
        });
    }

    /* ---------- D. Cartes inclinables (effet 3D + reflet) ---------- */
    function initTilt() {
        if (!FINE || REDUCE) return;
        $all('.dz-card, .dz-box, .dz-wave, .dj-fcard, .dz-module').forEach(function (el) {
            el.addEventListener('mousemove', function (e) {
                if (el.classList.contains('reveal') && !el.classList.contains('visible')) return;
                var r = el.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width - 0.5;
                var py = (e.clientY - r.top) / r.height - 0.5;
                el.classList.add('is-tilting');
                el.style.transform = 'perspective(900px) rotateX(' + (-py * 7).toFixed(2) + 'deg) rotateY(' +
                    (px * 9).toFixed(2) + 'deg) translateY(-6px)';
                el.style.setProperty('--gx', ((px + 0.5) * 100).toFixed(0) + '%');
                el.style.setProperty('--gy', ((py + 0.5) * 100).toFixed(0) + '%');
            });
            el.addEventListener('mouseleave', function () {
                el.classList.remove('is-tilting');
                el.style.transform = '';
            });
        });
    }

    /* ---------- E. Ondulation au clic (retour visuel) ---------- */
    function initRipple() {
        if (REDUCE) return;
        document.addEventListener('pointerdown', function (e) {
            var b = e.target.closest && e.target.closest('.dz-btn, .dz-link');
            if (!b) return;
            var r = b.getBoundingClientRect();
            var d = Math.max(r.width, r.height) * 2;
            var s = document.createElement('span');
            s.className = 'dz-ripple';
            s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) +
                'px;top:' + (e.clientY - r.top - d / 2) + 'px';
            b.appendChild(s);
            setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 700);
        });
    }

    /* ---------- F. Défilement fluide vers les ancres ---------- */
    function initSmoothAnchors() {
        if (REDUCE) return;
        document.addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a[href*="#"]');
            if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || a.target === '_blank') return;
            var url;
            try { url = new URL(a.href, location.href); } catch (err) { return; }
            if (url.origin !== location.origin || url.pathname !== location.pathname) return;
            if (!url.hash || url.hash === '#') return;
            var t = document.getElementById(decodeURIComponent(url.hash.slice(1)));
            if (!t) return;
            e.preventDefault();

            var root = document.documentElement;
            var hh = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 78;
            var from = window.pageYOffset;
            var to = Math.max(0, t.getBoundingClientRect().top + from - hh - 14);
            var dur = Math.min(1100, 450 + Math.abs(to - from) * 0.35);
            var t0 = null;
            root.style.scrollBehavior = 'auto';

            function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
            function step(ts) {
                if (t0 === null) t0 = ts;
                var p = Math.min(1, (ts - t0) / dur);
                window.scrollTo(0, from + (to - from) * ease(p));
                if (p < 1) {
                    requestAnimationFrame(step);
                } else {
                    root.style.scrollBehavior = '';
                    if (location.hash !== url.hash) {
                        history.pushState(null, '', url.hash);
                        window.dispatchEvent(new Event('hashchange'));
                    }
                }
            }
            requestAnimationFrame(step);
        });
    }

    /* ---------- G. En-tête intelligent : se masque en descendant, revient en remontant ---------- */
    function initStickyNav() {
        var header = $('.dz-header');
        if (!header) return;
        var last = window.pageYOffset;
        window.addEventListener('scroll', function () {
            var y = window.pageYOffset, d = y - last;
            if (Math.abs(d) < 6) return;
            var busy = header.classList.contains('menu-open') || header.querySelector('.dz-dd.open');
            header.classList.toggle('nav-hide', d > 0 && y > 420 && !busy);
            last = y;
        }, { passive: true });
        header.addEventListener('focusin', function () { header.classList.remove('nav-hide'); });
    }

    /* ---------- H. Menu déroulant : s'ouvre au survol sur ordinateur ---------- */
    function initDropdownHover() {
        if (!FINE) return;
        $all('.dz-dd').forEach(function (dd) {
            var btn = $('.dz-dd-btn', dd), tm;
            function set(open) {
                dd.classList.toggle('open', open);
                btn.setAttribute('aria-expanded', String(open));
            }
            dd.addEventListener('mouseenter', function () {
                if (window.innerWidth < 1100) return;
                clearTimeout(tm); set(true);
            });
            dd.addEventListener('mouseleave', function () {
                if (window.innerWidth < 1100) return;
                tm = setTimeout(function () { set(false); }, 180);
            });
            /* Un clic souris ne referme pas un menu déjà ouvert au survol ; le clavier fonctionne comme avant */
            btn.addEventListener('click', function (e) {
                if (window.innerWidth >= 1100 && e.detail > 0) e.stopImmediatePropagation();
            });
        });
    }

    /* ---------- I. Particules dorées dans les bandeaux ---------- */
    function initParticles() {
        if (REDUCE) return;
        var host = $('.dz-hero') || $('.dz-page-hero');
        if (!host) return;
        var cv = document.createElement('canvas');
        cv.className = 'dz-particles';
        cv.setAttribute('aria-hidden', 'true');
        host.insertBefore(cv, host.firstChild);
        var ctx = cv.getContext('2d'), W = 0, H = 0, dots = [], visible = true;

        function size() {
            W = cv.width = host.offsetWidth;
            H = cv.height = host.offsetHeight;
            var n = Math.max(18, Math.min(46, Math.round(W / 36)));
            while (dots.length < n) dots.push(spawn(true));
            dots.length = n;
        }
        function spawn(any) {
            return { x: Math.random() * (W || 800), y: any ? Math.random() * (H || 500) : (H || 500) + 10,
                r: 0.8 + Math.random() * 2.2, v: 0.15 + Math.random() * 0.45, a: 0.25 + Math.random() * 0.5,
                s: Math.random() * 6.28 };
        }
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(host);
        }
        size();
        window.addEventListener('resize', size);
        (function frame() {
            if (visible && !document.hidden) {
                ctx.clearRect(0, 0, W, H);
                dots.forEach(function (d, i) {
                    d.y -= d.v; d.s += 0.015; d.x += Math.sin(d.s) * 0.25;
                    if (d.y < -10) dots[i] = spawn(false);
                    ctx.beginPath();
                    ctx.fillStyle = 'rgba(240,210,122,' + d.a + ')';
                    ctx.arc(d.x, d.y, d.r, 0, 6.2832);
                    ctx.fill();
                });
            }
            requestAnimationFrame(frame);
        })();
    }

    /* ---------- Démarrage ---------- */

    function start() {
        initDropdownHover();
        initHeader();
        initScroll();
        initReveal();
        initImages();
        initCarousel();
        initFaq();
        initTabs();
        initContactForm();
        initWave();
        initStickyNav();
        initSmoothAnchors();
        initMagnetic();
        initTilt();
        initRipple();
        initCursor();
        initSpotlight();
        initParticles();
    }


    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
