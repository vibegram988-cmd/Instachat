// ================= SUPABASE CONNECTION =================
const supabaseUrl = "https://dwoucbjweioeqmbuuwib.supabase.co";
const supabaseKey = "sb_publishable_wfx6PGi0GpAEMwA7dGvdqw_O38uYJZ9";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// ================= URL PARAMS =================
const params = new URLSearchParams(window.location.search);
const groupId = params.get("group");
const groupName = params.get("name") || "";

// ================= ELEMENTS =================
const backBtn = document.getElementById("backBtn");
const editHeaderDp = document.getElementById("editHeaderDp");
const editHeaderName = document.getElementById("editHeaderName");

// ================= BACK BUTTON =================
if (backBtn) {
    backBtn.addEventListener("click", function () {
        window.location.href = "group.html";
    });
}

// ================= LOAD GROUP DP, NAME & BACKGROUND =================
async function loadGroupHeader() {
    if (editHeaderName && groupName) {
        editHeaderName.textContent = groupName;
    }

    if (!groupId) return;

    const { data: group, error } = await supabaseClient
        .from("groups")
        .select("name, dp_url, bg_url, bg_type")
        .eq("id", groupId)
        .single();

    if (error || !group) return;

    if (editHeaderName) {
        editHeaderName.textContent = group.name || "Group";
    }

    // DP
    if (group.dp_url && editHeaderDp) {
        editHeaderDp.style.backgroundImage = `url(${group.dp_url})`;
    } else if (editHeaderDp) {
        editHeaderDp.textContent = (group.name || "G").charAt(0).toUpperCase();
        editHeaderDp.style.color = "#E91E63";
        editHeaderDp.style.display = "flex";
        editHeaderDp.style.alignItems = "center";
        editHeaderDp.style.justifyContent = "center";
        editHeaderDp.style.fontWeight = "700";
        editHeaderDp.style.fontSize = "14px";
    }

    // Background (image / GIF / video)
    if (group.bg_url) {
        const bgVideo = document.getElementById("groupBgVideo");
        const bgImg = document.getElementById("groupBgImg");

        if (group.bg_type === "video" && bgVideo) {
            bgVideo.src = group.bg_url;
            bgVideo.muted = true;
            bgVideo.loop = true;
            bgVideo.playsInline = true;
            bgVideo.setAttribute("playsinline", "");
            bgVideo.setAttribute("webkit-playsinline", "");
            bgVideo.style.display = "block";
            bgVideo.load();

            function tryPlayVideo() {
                const p = bgVideo.play();
                if (p !== undefined) {
                    p.catch(function () {
                        // autoplay block → पहली टैप पर चलाएँ
                        const startOnTap = function () {
                            bgVideo.play();
                            document.removeEventListener("click", startOnTap);
                            document.removeEventListener("touchstart", startOnTap);
                        };
                        document.addEventListener("click", startOnTap, { once: true });
                        document.addEventListener("touchstart", startOnTap, { once: true });
                    });
                }
            }

            tryPlayVideo();
        } else if (bgImg) {
            bgImg.src = group.bg_url;
            bgImg.style.display = "block";
        }
    }
}

loadGroupHeader();

// ================= PLUS BUTTON SPIN =================
const chatPlusBtn = document.getElementById("chatPlusBtn");

if (chatPlusBtn) {
    chatPlusBtn.addEventListener("click", function () {
        chatPlusBtn.classList.remove("spin");
        void chatPlusBtn.offsetWidth;
        chatPlusBtn.classList.add("spin");
    });
}