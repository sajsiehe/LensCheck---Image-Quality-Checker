   /* ══════════════════════════════
           AUTH
        ══════════════════════════════ */
        const VALID_EMAIL    = "demo@lenscheck.ai";
        const VALID_PASSWORD = "demo123";
 
        function getSession() {
            const s = sessionStorage.getItem("lc_user") || localStorage.getItem("lc_user");
            try { return s ? JSON.parse(s) : null; } catch(e) { return null; }
        }
 
        function showScreen(name) {
            document.getElementById("loginScreen").classList.toggle("active", name === "login");
            document.getElementById("appScreen").classList.toggle("active",  name === "app");
            document.body.style.overflow = "";
        }
 
        function bootApp(user) {
            document.getElementById("navEmail").textContent  = user.email;
            document.getElementById("navAvatar").textContent = user.email[0].toUpperCase();
            showScreen("app");
        }
 
        function signOut() {
            sessionStorage.removeItem("lc_user");
            localStorage.removeItem("lc_user");
            showScreen("login");
        }
 
        // Boot: check existing session
        const existingSession = getSession();
        if (existingSession) {
            bootApp(existingSession);
        } else {
            showScreen("login");
        }
 
        /* ══════════════════════════════
           LOGIN LOGIC
        ══════════════════════════════ */
        const emailInput    = document.getElementById("emailInput");
        const passwordInput = document.getElementById("passwordInput");
        const submitBtn     = document.getElementById("submitBtn");
        const loginAlert    = document.getElementById("loginAlert");
        const loginAlertMsg = document.getElementById("loginAlertMsg");
        const emailError    = document.getElementById("emailError");
        const passwordError = document.getElementById("passwordError");
 
        document.getElementById("pwToggle").addEventListener("click", function () {
            const isText = passwordInput.type === "text";
            passwordInput.type = isText ? "password" : "text";
            document.getElementById("eyeIcon").innerHTML = isText
                ? `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`
                : `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>`;
        });
 
        emailInput.addEventListener("input",    () => { emailInput.classList.remove("inp-error");    emailError.classList.remove("vis");    hideLoginAlert(); });
        passwordInput.addEventListener("input", () => { passwordInput.classList.remove("inp-error"); passwordError.classList.remove("vis"); hideLoginAlert(); });
        [emailInput, passwordInput].forEach(el => el.addEventListener("keydown", e => { if (e.key === "Enter") handleLogin(); }));
 
        function showLoginAlert(msg, type = "err") {
            loginAlertMsg.textContent = msg;
            loginAlert.className = `login-alert ${type} vis`;
        }
 
        function hideLoginAlert() { loginAlert.classList.remove("vis"); }
 
        function fillDemo() {
            emailInput.value    = VALID_EMAIL;
            passwordInput.value = VALID_PASSWORD;
            emailInput.classList.remove("inp-error");
            passwordInput.classList.remove("inp-error");
            emailError.classList.remove("vis");
            passwordError.classList.remove("vis");
            hideLoginAlert();
        }
 
        function validateLogin() {
            let ok = true;
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailInput.value.trim())) {
                emailInput.classList.add("inp-error");
                emailError.classList.add("vis");
                ok = false;
            }
            if (passwordInput.value.length < 6) {
                passwordInput.classList.add("inp-error");
                passwordError.classList.add("vis");
                ok = false;
            }
            return ok;
        }
 
        function handleLogin() {
            hideLoginAlert();
            if (!validateLogin()) return;
 
            submitBtn.classList.add("loading");
            submitBtn.querySelector(".s-text").textContent = "Signing in";
 
            setTimeout(() => {
                const email    = emailInput.value.trim();
                const password = passwordInput.value;
 
                if (email === VALID_EMAIL && password === VALID_PASSWORD) {
                    const session = JSON.stringify({ email });
                    if (document.getElementById("rememberMe").checked) {
                        localStorage.setItem("lc_user", session);
                    } else {
                        sessionStorage.setItem("lc_user", session);
                    }
 
                    submitBtn.classList.remove("loading");
                    submitBtn.querySelector(".s-text").textContent = "Sign In";
                    showLoginAlert("✓ Signed in! Opening app…", "suc");
 
                    setTimeout(() => { bootApp({ email }); }, 900);
                } else {
                    submitBtn.classList.remove("loading");
                    submitBtn.querySelector(".s-text").textContent = "Sign In";
                    showLoginAlert("Incorrect email or password. Try the demo credentials below.");
                }
            }, 1100);
        }
 
        /* ══════════════════════════════
           IMAGE CHECKER LOGIC (unchanged)
        ══════════════════════════════ */
        const canvas      = document.getElementById("canvas");
        const ctx         = canvas.getContext("2d");
        const uploadZone  = document.getElementById("uploadZone");
        const previewSec  = document.getElementById("previewSection");
        const analyzeBtn  = document.getElementById("analyzeBtn");
        let img = new Image();
 
        document.getElementById("imageInput").addEventListener("change", function () {
            const file = this.files[0];
            if (!file) return;
            uploadZone.classList.add("has-file");
            const reader = new FileReader();
            reader.onload = e => { img.src = e.target.result; };
            reader.readAsDataURL(file);
        });
 
        img.onload = function () {
            canvas.style.display = "block";
            canvas.width  = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            previewSec.classList.add("visible");
            document.getElementById("previewBadge").textContent = `${img.width}×${img.height}px`;
            document.getElementById("result").classList.remove("visible");
        };
 
        function analyzeImage() {
            analyzeBtn.classList.add("loading");
            analyzeBtn.querySelector(".btn-text").textContent = "Analysing";
 
            setTimeout(() => {
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imageData.data;
 
                let brightness = 0, edges = 0, sharpness = 0;
                let minGray = 255, maxGray = 0;
 
                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i], g = data[i + 1], b = data[i + 2];
                    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
                    brightness += gray;
                    if (gray < minGray) minGray = gray;
                    if (gray > maxGray) maxGray = gray;
 
                    if (i > 4) {
                        const prevGray = 0.299 * data[i-4] + 0.587 * data[i-3] + 0.114 * data[i-2];
                        const diff = Math.abs(gray - prevGray);
                        if (diff > 12) edges++;
                        sharpness += diff;
                    }
                }
 
                const totalPixels  = data.length / 4;
                brightness /= totalPixels;
                edges      /= totalPixels;
                sharpness  /= totalPixels;
 
                const contrast   = maxGray - minGray;
                const resolution = canvas.width * canvas.height;
 
                // ── Smart Scoring (each out of 25) ──
                let clarityScore    = Math.min(25, Math.max(0, edges * 900 + sharpness * 0.6));
                let brightnessScore = Math.max(0, 25 - Math.abs(brightness - 140) / 4);
                let contrastScore   = Math.min(25, contrast / 10.2);
                let resolutionScore = Math.min(25, Math.max(0, (Math.log10(Math.max(resolution, 1)) - 3) * 12.5));
 
                // Round to 1 decimal
                clarityScore    = Math.round(clarityScore    * 10) / 10;
                brightnessScore = Math.round(brightnessScore * 10) / 10;
                contrastScore   = Math.round(contrastScore   * 10) / 10;
                resolutionScore = Math.round(resolutionScore * 10) / 10;
 
                const totalScore = Math.min(100, Math.round(clarityScore + brightnessScore + contrastScore + resolutionScore));
 
                // ── 6-Tier Quality Labels ──
                let quality;
                if      (totalScore >= 90) quality = "Excellent";
                else if (totalScore >= 70) quality = "Superb";
                else if (totalScore >= 55) quality = "Good";
                else if (totalScore >= 45) quality = "Average";
                else if (totalScore >= 35) quality = "Below Average";
                else                       quality = "Poor";
 
                // ── Dynamic Suggestions ──
                const suggestions = [];
                if (clarityScore    < 18) suggestions.push("Image appears blurry — use a tripod for sharper shots");
                if (brightnessScore < 18) suggestions.push("Adjust lighting — image is too dark or overexposed");
                if (contrastScore   < 18) suggestions.push("Increase contrast for better product definition");
                if (resolutionScore < 18) suggestions.push("Use a higher resolution camera or setting");
                if (suggestions.length === 0) suggestions.push("Great image! No improvements needed.");
 
                analyzeBtn.classList.remove("loading");
                analyzeBtn.querySelector(".btn-text").textContent = "Analyse Image Quality";
 
                // ── Quality → style mapping ──
                const qcMap = {
                    "Excellent":     "excellent",
                    "Superb":        "superb",
                    "Good":          "good",
                    "Average":       "average",
                    "Below Average": "belowavg",
                    "Poor":          "poor"
                };
                const qc = qcMap[quality];
 
                const iconSVGs = {
                    excellent: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5a8a6a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
                    superb:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4a7a9b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
                    good:      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6a8a5a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>`,
                    average:   `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c8956a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/></svg>`,
                    belowavg:  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b07840" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
                    poor:      `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b85c4a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`
                };
 
                const fillClass = {
                    excellent: "fill-excellent",
                    superb:    "fill-superb",
                    good:      "fill-good",
                    average:   "fill-average",
                    belowavg:  "fill-belowavg",
                    poor:      "fill-poor"
                }[qc];
 
                const suggestionsHTML = suggestions
                    .map(s => `<li><span class="suggestion-dot"></span>${s}</li>`)
                    .join("");
 
                document.getElementById("result").innerHTML = `
                    <div class="result-card">
                        <div class="result-header">
                            <div class="result-header-left">
                                <div class="result-icon ${qc}">${iconSVGs[qc]}</div>
                                <div class="result-title-group">
                                    <div class="result-heading">Analysis Complete</div>
                                    <span class="result-quality-badge badge-${qc}">● ${quality}</span>
                                </div>
                            </div>
                            <div class="score-total">
                                <div class="score-number">${totalScore}</div>
                                <div class="score-denom">out of 100</div>
                            </div>
                        </div>
                        <div class="metrics" style="margin-bottom:20px;">
                            <div class="metric-row">
                                <span class="metric-label">Clarity</span>
                                <div class="metric-bar-track"><div class="metric-bar-fill ${fillClass}" data-width="${Math.round(clarityScore/25*100)}"></div></div>
                                <span class="metric-score">${clarityScore}/25</span>
                            </div>
                            <div class="metric-row">
                                <span class="metric-label">Brightness</span>
                                <div class="metric-bar-track"><div class="metric-bar-fill ${fillClass}" data-width="${Math.round(brightnessScore/25*100)}"></div></div>
                                <span class="metric-score">${brightnessScore}/25</span>
                            </div>
                            <div class="metric-row">
                                <span class="metric-label">Contrast</span>
                                <div class="metric-bar-track"><div class="metric-bar-fill ${fillClass}" data-width="${Math.round(contrastScore/25*100)}"></div></div>
                                <span class="metric-score">${contrastScore}/25</span>
                            </div>
                            <div class="metric-row">
                                <span class="metric-label">Resolution</span>
                                <div class="metric-bar-track"><div class="metric-bar-fill ${fillClass}" data-width="${Math.round(resolutionScore/25*100)}"></div></div>
                                <span class="metric-score">${resolutionScore}/25</span>
                            </div>
                        </div>
                        <div class="result-divider"></div>
                        <div class="suggestions-label">Recommendations</div>
                        <ul class="suggestions-list">${suggestionsHTML}</ul>
                    </div>`;
 
                document.getElementById("result").classList.add("visible");
 
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        document.querySelectorAll(".metric-bar-fill").forEach(b => { b.style.width = b.dataset.width + "%"; });
                    }, 80);
                });
 
            }, 900);
        }