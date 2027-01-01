/* أوابد قريش — الإيستر إيجز والانتقالات.
   ملف مستقل بيشتغل على الواجهة الموجودة من غير ما يلمس منطق اللعب ولا التحدي. */
(function () {
    'use strict';

    var KEY = 'awabid.motion.v1';
    var SECRET = 'abad';
    var EMOJI = ['✨', '🌟', '🐾', '🌙', '⭐', '🕌'];
    var state = {
        motion: true,
        disco: false,
        midnight: false,
        rollUntil: 0,
        secret: false,
        lastShake: 0,
        lastCat: 0
    };

    function root() { return document.documentElement; }
    function on(el, ev, fn, opts) { if (el) el.addEventListener(ev, fn, opts || false); }
    function cls(name, add) { root().classList[add ? 'add' : 'remove'](name); }

    /* ---------- إعداد الحركة ---------- */
    function prefersReduced() {
        try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
        catch (e) { return false; }
    }

    function readMotion() {
        var saved = null;
        try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }
        if (saved === 'off') return false;
        if (saved === 'on') return true;
        return !prefersReduced();
    }

    function applyMotion() {
        cls('awb-nomotion', !state.motion);
        var btn = document.getElementById('awb-motion');
        if (btn) {
            btn.setAttribute('aria-pressed', state.motion ? 'true' : 'false');
            btn.textContent = state.motion ? 'الحركات: شغالة' : 'الحركات: مقفولة';
        }
    }

    function setMotion(next) {
        state.motion = next;
        try { localStorage.setItem(KEY, next ? 'on' : 'off'); } catch (e) { /* ignore */ }
        if (!next) { stopDisco(); }
        applyMotion();
    }

    /* ---------- أدوات واجهة ---------- */
    function toast(text) {
        var el = document.createElement('div');
        el.className = 'awb-toast';
        el.setAttribute('role', 'status');
        el.textContent = text;
        document.body.appendChild(el);
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2200);
    }

    function secretCard() {
        if (document.querySelector('.awb-secret')) return;
        var wrap = document.createElement('div');
        wrap.className = 'awb-secret';
        wrap.setAttribute('role', 'dialog');
        wrap.setAttribute('aria-modal', 'true');
        wrap.innerHTML =
            '<div class="awb-secret-card">' +
            '<h3>الوضع السري</h3>' +
            '<p>لقيت الكود السري <b>ABAD</b>. ده مش بيغيّر اللعب — بس بقيت من أهل الديوان.</p>' +
            '<p>لو عايز تشوف الكلمات اللي جوه اللعبة كلها: افتح الكونسول واكتب <b>awabid()</b>.</p>' +
            '<button type="button">تمام، ارجع للعب</button>' +
            '</div>';
        wrap.addEventListener('click', function (ev) {
            if (ev.target === wrap || ev.target.tagName === 'BUTTON') {
                if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
            }
        });
        document.body.appendChild(wrap);
        var b = wrap.querySelector('button');
        if (b) b.focus();
    }

    /* ---------- ١. الكود السري ---------- */
    var typed = '';
    function onKey(ev) {
        var tag = (ev.target && ev.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        var k = (ev.key || '').toLowerCase();
        if (k.length !== 1) return;

        // ١ الكود السري
        typed = (typed + k).slice(-SECRET.length);
        if (typed === SECRET) { typed = ''; secretCard(); return; }

        // ٤ ديسكو: D مرتين
        if (k === 'd') {
            state.dCount = (state.dCount || 0) + 1;
            clearTimeout(state.dTimer);
            state.dTimer = setTimeout(function () { state.dCount = 0; }, 900);
            if (state.dCount >= 2) { state.dCount = 0; toggleDisco(); return; }
        }

        // ٧ بارل رول: Shift+B (لو B لوحدها بتتعارض مع الكود السري)
        if (k === 'b' && ev.shiftKey) { barrelRoll(); return; }

        // ٨ الوضع الليلي: N
        if (k === 'n') { toggleMidnight(); return; }
    }

    /* ---------- ٢. لفة الشعار ---------- */
    function onDocClick(ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var title = t.closest('.sf-title, .file-title, .awb-title, h1');
        if (title && !title.classList.contains('awb-logo-spin')) {
            title.classList.add('awb-logo-spin');
            setTimeout(function () { title.classList.remove('awb-logo-spin'); }, 720);
        }
    }

    /* ---------- ٣. الجاذبية ---------- */
    function gravityDrop() {
        if (!state.motion) return;
        cls('awb-drop', true);
        setTimeout(function () { cls('awb-drop', false); }, 900);
    }

    /* ---------- ٤. ديسكو ---------- */
    function toggleDisco() {
        if (!state.motion) { toast('الحركات مقفولة — شغّلها الأول'); return; }
        state.disco = !state.disco;
        cls('awb-disco', state.disco);
        toast(state.disco ? 'ديسكو! 🪩' : 'رجعنا هادي');
    }
    function stopDisco() { state.disco = false; cls('awb-disco', false); }

    /* ---------- ٥. إيموجي ورا اللمس ---------- */
    var trailLayer = null;
    var lastTrail = 0;
    function ensureTrail() {
        if (trailLayer && trailLayer.parentNode) return trailLayer;
        trailLayer = document.createElement('div');
        trailLayer.className = 'awb-trail';
        trailLayer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(trailLayer);
        return trailLayer;
    }
    function trailAt(x, y) {
        if (!state.motion) return;
        var now = Date.now();
        if (now - lastTrail < 70) return;
        lastTrail = now;
        var layer = ensureTrail();
        var s = document.createElement('span');
        s.textContent = EMOJI[Math.floor(Math.random() * EMOJI.length)];
        s.style.left = x + 'px';
        s.style.top = y + 'px';
        layer.appendChild(s);
        setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 900);
    }
    function onMove(ev) {
        var x, y;
        if (ev.touches && ev.touches[0]) { x = ev.touches[0].clientX; y = ev.touches[0].clientY; }
        else { x = ev.clientX; y = ev.clientY; }
        if (typeof x === 'number' && typeof y === 'number') trailAt(x, y);
    }

    /* ---------- ٦. رسالة الكونسول ---------- */
    function consoleNote() {
        try {
            console.log('%cأوابد قريش', 'color:#f2c14e;font-size:18px;font-weight:700');
            console.log('%cلو وصلت هنا: اكتب ABAD على الكيبورد، أو نادي awabid() وشوف الكلمات كلها.', 'color:#cbb894');
            window.awabid = function () {
                var words = [];
                document.querySelectorAll('.awb-word, .dwn-word').forEach(function (n) { words.push(n.textContent); });
                console.log('كلمات ظاهرة على الشاشة:', words);
                return 'اكتب ABAD في اللعبة للوضع السري';
            };
        } catch (e) { /* ignore */ }
    }

    /* ---------- ٧. بارل رول ---------- */
    function barrelRoll() {
        if (!state.motion) { toast('الحركات مقفولة'); return; }
        var now = Date.now();
        if (now - state.rollUntil < 1200) return;
        state.rollUntil = now;
        cls('awb-roll', true);
        setTimeout(function () { cls('awb-roll', false); }, 920);
    }

    /* ---------- ٨. الوضع الليلي ---------- */
    function toggleMidnight() {
        state.midnight = !state.midnight;
        cls('awb-midnight', state.midnight);
        toast(state.midnight ? 'وضع منتصف الليل 🌙' : 'رجعنا للوح الرملي');
    }

    /* ---------- ٩. هز الموبايل ---------- */
    function onMotionEvent(ev) {
        var a = ev.accelerationIncludingGravity || ev.acceleration;
        if (!a || typeof a.x !== 'number') return;
        var mag = Math.abs(a.x) + Math.abs(a.y) + Math.abs(a.z);
        if (mag < 34) return;
        var now = Date.now();
        if (now - state.lastShake < 2500) return;
        state.lastShake = now;
        barrelRoll();
        toast('هزّيت الموبايل! 🎉');
    }

    /* ---------- ١٠. قطة الفوتر + زر الحركة ---------- */
    function footRow() {
        var foot = document.querySelector('.sf-closing, .file-closing');
        if (!foot || foot.querySelector('.awb-footrow')) return;
        var row = document.createElement('div');
        row.className = 'awb-footrow';
        row.innerHTML =
            '<button type="button" id="awb-motion" class="awb-motionbtn" aria-pressed="true">الحركات: شغالة</button>' +
            '<button type="button" class="awb-cat" aria-label="قطة صغيرة">🐈</button>';
        foot.appendChild(row);
        var cat = row.querySelector('.awb-cat');
        on(cat, 'click', function () {
            var now = Date.now();
            if (now - state.lastCat < 400) return;
            state.lastCat = now;
            cat.classList.add('awb-cat-pop');
            setTimeout(function () { cat.classList.remove('awb-cat-pop'); }, 640);
            var lines = ['مياو', 'مياو؟ 🐾', 'أوابد قريش بتحبك', 'خد كلمة جديدة النهاردة', 'مياااو 🐈'];
            toast(lines[Math.floor(Math.random() * lines.length)]);
        });
        var btn = row.querySelector('#awb-motion');
        on(btn, 'click', function () { setMotion(!state.motion); });
        applyMotion();
    }

    /* ---------- انتقال بين الكلمات (Card Morph) ---------- */
    function watchWords() {
        var last = '';
        var obs = new MutationObserver(function () {
            var m = document.querySelector('.awb-mtext');
            var text = m ? m.textContent : '';
            if (!text || text === last) return;
            last = text;
            if (!state.motion) return;
            ['.awb-meaning', '.awb-build', '.awb-hand'].forEach(function (sel) {
                var el = document.querySelector(sel);
                if (!el) return;
                el.classList.remove('awb-wordin');
                void el.offsetWidth;
                el.classList.add('awb-wordin');
                setTimeout(function () { el.classList.remove('awb-wordin'); }, 320);
            });
        });
        obs.observe(document.body, { subtree: true, childList: true, characterData: true });
    }

    /* ---------- تشغيل ---------- */
    function boot() {
        state.motion = readMotion();
        applyMotion();
        on(document, 'keydown', onKey);
        on(document, 'click', onDocClick, true);
        on(document, 'pointermove', onMove, { passive: true });
        on(document, 'touchmove', onMove, { passive: true });
        try { on(window, 'devicemotion', onMotionEvent, false); } catch (e) { /* ignore */ }
        consoleNote();
        watchWords();

        var tries = 0;
        var timer = setInterval(function () {
            tries += 1;
            footRow();
            if (document.querySelector('.sf-closing .awb-footrow, .file-closing .awb-footrow') || tries > 40) clearInterval(timer);
        }, 250);

        setTimeout(gravityDrop, 260);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
