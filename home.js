// ================= NAVIGATION =================
document.getElementById("storyBtn").addEventListener("click", function () {
    window.location.href = "story.html";
});

document.getElementById("searchBtn").addEventListener("click", function () {
    window.location.href = "search.html";
});

document.getElementById("groupBtn").addEventListener("click", function () {
    window.location.href = "group.html";
});

document.getElementById("profileBtn").addEventListener("click", function () {
    window.location.href = "profile.html";
});

// ================= SUPABASE + UPDATE + PROFILE DATA =================
(function () {
    if (typeof supabase === "undefined") {
        console.log("Supabase SDK not loaded on home page");
        return;
    }

    const supabaseUrl = "https://dwoucbjweioeqmbuuwib.supabase.co";
    const supabaseKey = "sb_publishable_wfx6PGi0GpAEMwA7dGvdqw_O38uYJZ9";
    const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

    // ---------- LOAD USER PROFILE (STORY + POST CARDS) ----------
    async function loadUserProfile() {
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) return;

        const { data, error } = await supabaseClient
            .from("profiles")
            .select("avatar_url, name")
            .eq("id", user.id)
            .single();

        if (error || !data) return;

        // 1) Story circle DP
        const storyImg = document.querySelector("#storyBtn .story-img");
        if (storyImg && data.avatar_url) {
            storyImg.src = data.avatar_url;
        }

        // 2) Story name
        const nameSpan = document.querySelector(".story-item > span");
        if (nameSpan && data.name) {
            nameSpan.textContent = data.name;
        }

        // 3) Post cards DP + name
        document.querySelectorAll(".post-card").forEach(function (card) {
            // avatar
            const avatar = card.querySelector(".post-avatar");
            if (avatar && data.avatar_url) {
                avatar.style.backgroundImage = `url(${data.avatar_url})`;
                avatar.style.backgroundSize = "cover";
                avatar.style.backgroundPosition = "center";
            }

            // name
            const postName = card.querySelector(".post-name");
            if (postName && data.name) {
                postName.textContent = data.name;
            }
        });
    }

    loadUserProfile();

    // ---------- UPDATE CHECK ----------
    const currentVersion = 1;

    async function checkAppUpdate() {
        try {
            const { data, error } = await supabaseClient
                .from("app_config")
                .select("*")
                .eq("id", 1)
                .single();

            if (error || !data) return;

            if (data.version_code > currentVersion) {
                showUpdatePopup(data.apk_url, data.version_name, data.force_update);
            }
        } catch (e) {
            console.log("Update check error:", e);
        }
    }

    function showUpdatePopup(url, versionName, force) {
        if (document.getElementById("updateOverlay")) return;

        const overlay = document.createElement("div");
        overlay.id = "updateOverlay";
        overlay.style.cssText = `
            position:fixed;inset:0;background:rgba(0,0,0,0.8);
            display:flex;align-items:center;justify-content:center;z-index:99999;
        `;

        overlay.innerHTML = `
            <div style="background:#12121A;border:1px solid #E91E63;border-radius:16px;
              padding:20px;max-width:300px;text-align:center;color:#fff;">
              <h3 style="color:#E91E63;margin-bottom:8px;">Update Available</h3>
              <p style="font-size:13px;margin-bottom:14px;">New version ${versionName} available. Please update.</p>
              <button id="updateNowBtn" style="background:#E91E63;color:#fff;border:none;
                padding:10px 18px;border-radius:10px;font-weight:600;">Update Now</button>
              ${force ? "" : '<button id="laterBtn" style="background:none;color:#888;border:none;margin-left:10px;">Later</button>'}
            </div>
        `;

        document.body.appendChild(overlay);

        overlay.querySelector("#updateNowBtn").onclick = () => {
            window.location.href = url;
        };

        const later = overlay.querySelector("#laterBtn");
        if (later) later.onclick = () => overlay.remove();
    }

    checkAppUpdate();
    setInterval(checkAppUpdate, 120000);
})();

// ... आपका पुराना home.js कोड ...

// ================= PLUS BUTTON =================
const navPlusBtn = document.getElementById("navPlusBtn");
if (navPlusBtn) {
    navPlusBtn.addEventListener("click", function () {
        window.location.href = "plus.html";
    });
}