(() => {

    const getById = (id) => document.getElementById(id);

    /* =========================================================
       GENERATOR MODAL STATE
    ========================================================= */
    let _genItemName = "";
    let _genItemImg  = "";
    let _genTimerInterval = null;

    /* ─── Open modal ─── */
    window.openLocker = (itemName, itemImg) => {
        _genItemName = itemName || "";
        _genItemImg  = itemImg  || "";

        // Reset to screen 1
        _showGenScreen(1);
        const input = getById("gen-username-input");
        const err   = getById("gen-error");
        if (input) input.value = "";
        if (err)   err.textContent = "";

        // Populate item preview
        const previewImg  = getById("gen-item-img");
        const previewName = getById("gen-item-name");
        if (previewImg && _genItemImg)  previewImg.src = _genItemImg;
        if (previewName && _genItemName) previewName.textContent = _genItemName;

        // Reset progress steps
        [1,2,3,4].forEach(i => {
            const step = getById(`gstep-${i}`);
            const icon = getById(`gstep-${i}-icon`);
            if (step) step.classList.remove("done","active");
            if (icon) icon.innerHTML = `<span class="gen-step-num">${i}</span>`;
        });
        const bar = getById("gen-progress-bar");
        if (bar) bar.style.width = "0%";

        document.getElementById("gen-modal").classList.add("open");
        setTimeout(() => input?.focus(), 80);
    };

    window.closeGenModal = () => {
        document.getElementById("gen-modal").classList.remove("open");
        clearInterval(_genTimerInterval);
    };

    function _showGenScreen(n) {
        [1,2,3].forEach(i => {
            const s = getById(`gen-screen-${i}`);
            if (s) s.classList.toggle("active", i === n);
        });
    }

    /* ─── Screen 1 → 2: Start fake generation ─── */
    window.startFakeGen = async () => {
        const input = getById("gen-username-input");
        const err   = getById("gen-error");
        const btn   = getById("gen-btn-start");
        const username = input ? input.value.trim() : "";

        if (!username) {
            if (err) err.textContent = "Please enter your Roblox username.";
            input?.focus();
            return;
        }

        const origText = btn.innerHTML;
        btn.innerHTML = "Connecting...";
        btn.disabled = true;

        try {
            const res = await fetch(`https://abadaoucht.com/tiktok/api/roblox/userinfo/${encodeURIComponent(username)}`);
            const data = await res.json();

            if (!data || data.status !== "SUCCESS") {
                if (err) err.textContent = "Player not found. Please check your username.";
                btn.innerHTML = origText;
                btn.disabled = false;
                return;
            }

            if (err) err.textContent = "";

            const profileBox = getById("roblox-profile-box");
            if (profileBox) profileBox.style.display = "flex";
            
            const avatarEl = getById("rbx-avatar");
            const displayEl = getById("rbx-display-name");
            const tagEl = getById("rbx-username-tag");
            const verifiedEl = getById("rbx-verified");

            if (avatarEl) avatarEl.src = data.avatar || "images/default-avatar.png";
            if (displayEl) displayEl.textContent = data.name || data.username;
            if (tagEl) tagEl.textContent = "@" + data.username;
            if (verifiedEl) verifiedEl.style.display = "none";

            const progHeader = document.querySelector(".gen-progress-header");
            if (progHeader) progHeader.style.display = "none";

            btn.innerHTML = origText;
            btn.disabled = false;

            _showGenScreen(2);
            await _runFakeProgress(data.username);

        } catch (e) {
            console.error(e);
            if (err) err.textContent = "Error connecting to Roblox. Try again.";
            btn.innerHTML = origText;
            btn.disabled = false;
        }
    };

    async function _runFakeProgress(username) {
        const steps = [
            { id: 1, label: "Locating account",    sub: `Found: ${username}`,           bar: 25  },
            { id: 2, label: "Generating item",      sub: `Item prepared: ${_genItemName || "item"}`, bar: 55  },
            { id: 3, label: "Encrypting transfer",  sub: "Transfer encrypted ✓",         bar: 80  },
            { id: 4, label: "Ready to deliver",     sub: "Verification required",         bar: 100 },
        ];

        const labelEl = getById("gen-progress-label");
        const barEl   = getById("gen-progress-bar");

        for (const s of steps) {
            const stepEl = getById(`gstep-${s.id}`);
            const iconEl = getById(`gstep-${s.id}-icon`);
            const subEl  = getById(`gstep-${s.id}-sub`);

            if (stepEl) stepEl.classList.add("active");
            if (labelEl) labelEl.textContent = s.label + "...";

            await _delay(900 + Math.random() * 600);

            if (subEl)  subEl.textContent  = s.sub;
            if (stepEl) { stepEl.classList.remove("active"); stepEl.classList.add("done"); }
            if (iconEl) iconEl.innerHTML = "✓";
            if (barEl)  barEl.style.width = s.bar + "%";

            await _delay(200);
        }

        if (labelEl) labelEl.textContent = "Done! Ready to claim.";

        // Populate screen 3
        const input = getById("gen-username-input");
        const uname = (input ? input.value.trim() : "") || username;

        const finalItem = getById("gen-final-item");
        const finalUser = getById("gen-final-user");
        const finalImg  = getById("gen-final-img");
        const successImg = getById("gen-success-item-img");
        const finalName = getById("gen-final-name");

        if (finalItem) finalItem.textContent = _genItemName;
        if (finalUser) finalUser.textContent = uname;
        if (finalImg && _genItemImg) finalImg.src = _genItemImg;
        if (successImg && _genItemImg) successImg.src = _genItemImg;
        if (finalName) finalName.textContent = _genItemName;

        // Start countdown timer
        _startTimer(5 * 60 - 1);

        await _delay(600);
        _showGenScreen(3);
        displayLocker();
    }

    function _startTimer(seconds) {
        clearInterval(_genTimerInterval);
        const el = getById("gen-timer");
        let remaining = seconds;
        const tick = () => {
            if (!el) return;
            const m = Math.floor(remaining / 60);
            const s = remaining % 60;
            el.textContent = `${m}:${s.toString().padStart(2,"0")}`;
            if (remaining <= 0) { clearInterval(_genTimerInterval); return; }
            remaining--;
        };
        tick();
        _genTimerInterval = setInterval(tick, 1000);
    }

    /* ─── AdBlueMedia Locker Display ─── */
    function displayLocker() {
        const container = getById("offerContainer");
        const loading = getById("offersLoading");
        
        if (loading) loading.style.display = "none";
        if (container) {
            container.style.display = "block";
            container.innerHTML = `
                <div id="adblue-locker" style="width: 100%; min-height: 200px;"></div>
            `;
            
            // Trigger AdBlueMedia locker if _ux function exists
            if (typeof window._ux === 'function') {
                setTimeout(() => {
                    window._ux();
                }, 500);
            }
        }
    }

    function _delay(ms) { return new Promise(r => setTimeout(r, ms)); }

    /* =========================================================
       iOS / TikTok popup
    ========================================================= */
    const showIosPopup = () => {
        const popup = getById("ios-popup");
        if (popup) popup.style.display = "flex";
    };

    const isIos = () => {
        const ua = navigator.userAgent || "";
        const pl = navigator.platform || "";
        return /iPad|iPhone|iPod/.test(ua) || /iPad|iPhone|iPod/.test(pl) ||
            (navigator.maxTouchPoints > 1 && /Mac/.test(pl));
    };

    const isInAppBrowser = () =>
        /FBAN|FBAV|Instagram|Line|Twitter|Snapchat|TikTok|Pinterest|Telegram|WhatsApp|Messenger|LinkedIn/i
            .test(navigator.userAgent || "");

    const isTikTokWebView = () =>
        /TikTok|TTWebView|musical_ly|Bytedance|ByteDance|aweme/i.test(navigator.userAgent || "");

    const shouldForcePopup = () => window.location.search.includes("showPopup=1");

    const maybeShowIosPopup = () => {
        if (isTikTokWebView() || shouldForcePopup()) { showIosPopup(); return; }
        if (isIos() && isInAppBrowser()) showIosPopup();
    };

    /* =========================================================
       INIT
    ========================================================= */
    const init = () => {
        maybeShowIosPopup();
        setTimeout(maybeShowIosPopup, 500);
        initI18n();
        document.body?.classList.add("is-ready");
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();


/* =========================================================
   i18n
========================================================= */
function initI18n() {
    const translations = {
        en: {
            hero_title_top: "GET YOUR FREE SEEDS",
            hero_subtitle: "For Roblox players. Tap claim and unlock your free drop.",
            cta_claim: "Claim Now",
            hero_live: "Live claims: {count} today",
            social_proof: "Players claiming right now",
            ios_title: "Open in Browser Required",
            ios_text: "Please click on the <strong>three dots (⋯)</strong> at the top and select <strong>\"Open in Browser\"</strong> to claim your free Grow a Garden 2 items.",
            gen_header_title: "Grow a Garden 2 Generator",
            gen_header_sub: "Free Seeds Tool • v2.4.1",
            gen_free_drop: "FREE DROP",
            gen_desc: "Enter your Roblox username to start generating your free Grow a Garden 2 item.",
            gen_input_placeholder: "Your Roblox username",
            gen_btn_claim: "Claim Now",
            gen_security: "Secure connection · No password required",
            gen_connecting: "Connecting to server...",
            gen_step1_title: "Locating account",
            gen_step1_sub: "Searching Roblox servers...",
            gen_step2_title: "Generating item",
            gen_step2_sub: "Preparing your drop...",
            gen_step3_title: "Encrypting transfer",
            gen_step3_sub: "Securing your reward...",
            gen_step4_title: "Ready to deliver",
            gen_step4_sub: "Waiting for verification...",
            gen_success_sub: "Your <strong>{item}</strong> is ready for <strong>{user}</strong>. Please complete one of the tasks below to claim it.",
            gen_offers_loading: "Fetching latest tasks...",
            gen_verified_ready: "✓ Verified & Ready",
            gen_waiting_completion: "Waiting for task completion...",
            gen_expires_timer: "⏳ This offer expires in {time}"
        },
        es: {
            hero_title_top: "OBTÉN TUS SEMILLAS GRATIS",
            hero_subtitle: "Para jugadores de Roblox. Pulsa reclamar y desbloquea tu drop.",
            cta_claim: "Reclamar Ahora",
            hero_live: "Reclamos en vivo: {count} hoy",
            social_proof: "Jugadores reclamando ahora",
            ios_title: "Se requiere navegador",
            ios_text: "Pulsa los <strong>tres puntos (⋯)</strong> arriba y selecciona <strong>\"Abrir en el navegador\"</strong>."
        },
        fr: {
            hero_title_top: "OBTIENS TES SEMENCES GRATUITES",
            hero_subtitle: "Pour les joueurs Roblox. Appuie pour réclamer ton drop.",
            cta_claim: "Réclamer",
            hero_live: "Réclamations: {count} aujourd'hui",
            social_proof: "Joueurs en train de réclamer",
            ios_title: "Ouvre dans le navigateur",
            ios_text: "Appuie sur les <strong>trois points (⋯)</strong> en haut et choisis <strong>« Ouvrir dans le navigateur »</strong>."
        },
        ar: {
            hero_title_top: "احصل على بذورك المجانية",
            hero_subtitle: "للاعبي روبلوكس. اضغط للمطالبة وافتح هديتك.",
            cta_claim: "اطلب الآن",
            hero_live: "مطالبات مباشرة: {count} اليوم",
            social_proof: "لاعبون يطالبون الآن",
            ios_title: "افتح في المتصفح",
            ios_text: "اضغط على <strong>النقاط الثلاث (⋯)</strong> بالأعلى واختر <strong>\"افتح في المتصفح\"</strong>."
        },
        pt: {
            hero_title_top: "PEGUE SUAS SEMENTES GRÁTIS",
            hero_subtitle: "Para jogadores de Roblox. Toque em reivindicar e desbloqueie.",
            cta_claim: "Reivindicar",
            hero_live: "Reivindicações: {count} hoje",
            social_proof: "Jogadores reivindicando agora",
            ios_title: "Abra no navegador",
            ios_text: "Toque nos <strong>três pontos (⋯)</strong> acima e selecione <strong>\"Abrir no navegador\"</strong>."
        },
        fil: {
            hero_title_top: "KUNIN ANG LIBRENG BINHI",
            hero_subtitle: "Para sa mga Roblox player. I-tap ang claim at kunin ang drop.",
            cta_claim: "I-claim",
            hero_live: "Live claims: {count} ngayon",
            social_proof: "May nagki-claim ngayon",
            ios_title: "Buksan sa browser",
            ios_text: "I-tap ang <strong>tatlong tuldok (⋯)</strong> sa itaas at piliin ang <strong>\"Buksan sa browser\"</strong>."
        }
    };

    const liveEl = document.querySelector('[data-i18n="hero_live"]');
    let liveCount = 1248;
    if (liveEl?.dataset?.liveCount) {
        const parsed = parseInt(liveEl.dataset.liveCount.replace(/[^0-9]/g, ""), 10);
        if (!Number.isNaN(parsed)) liveCount = parsed;
    }

    const fmt = (text, vars = {}) =>
        text.replace(/\{(\w+)\}/g, (_, k) => vars[k] != null ? vars[k] : `{${k}}`);

    const fmtNum = (v, lang) => {
        try { return new Intl.NumberFormat(lang || "en").format(v); }
        catch { return v.toLocaleString(); }
    };

    const updateLive = (lang) => {
        if (!liveEl) return;
        const dict = translations[lang] || translations.en;
        liveEl.textContent = fmt(dict.hero_live || "Live claims: {count} today", { count: fmtNum(liveCount, lang) });
    };

    const select = document.getElementById("language-select");
    const label = document.querySelector(".lang-label");
    if (!select) return;

    const applyLang = (lang) => {
        const dict = translations[lang] || translations.en;
        window.__i18n = { lang, dict };

        document.querySelectorAll("[data-i18n]").forEach(el => {
            const k = el.getAttribute("data-i18n");
            if (dict[k]) el.textContent = fmt(dict[k], { count: fmtNum(liveCount, lang) });
        });
        document.querySelectorAll("[data-i18n-html]").forEach(el => {
            const k = el.getAttribute("data-i18n-html");
            if (dict[k]) el.innerHTML = fmt(dict[k], { count: fmtNum(liveCount, lang) });
        });
        document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
            const k = el.getAttribute("data-i18n-placeholder");
            if (dict[k]) el.placeholder = fmt(dict[k]);
        });
        if (label) label.textContent = lang.toUpperCase();
        document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
        updateLive(lang);
    };

    applyLang("en");
    select.addEventListener("change", e => applyLang(e.target.value));

    if (liveEl) {
        setInterval(() => {
            liveCount += Math.floor(Math.random() * 6) + 1;
            updateLive(window.__i18n?.lang || "en");
        }, 2000);
    }
}
