// ================= SUPABASE CONNECTION =================
const supabaseUrl = "https://dwoucbjweioeqmbuuwib.supabase.co";
const supabaseKey = "sb_publishable_wfx6PGi0GpAEMwA7dGvdqw_O38uYJZ9";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// ================= LOAD PROFILE FROM SUPABASE =================
async function loadProfile() {
    // पहले localStorage cache से तुरंत दिखाएँ (DP/cover बार-बार लोड न हो)
    const cached = JSON.parse(localStorage.getItem("cachedProfile") || "null");
    if (cached) {
        const profileName = document.getElementById("profileName");
        const profileUsername = document.getElementById("profileUsername");
        const profileBio = document.getElementById("profileBio");
        const profileDp = document.getElementById("profileDp");
        const coverBox = document.getElementById("coverBox");

        if (profileName) profileName.textContent = cached.name || "User Name";
        if (profileUsername) profileUsername.textContent = "@" + (cached.username || "username");
        if (profileBio) profileBio.textContent = cached.bio || "This is your bio...";
        if (profileDp && cached.avatar_url) profileDp.src = cached.avatar_url;

        // Cover image cache से दिखाएँ
        if (cached.cover_url && coverBox) {
            const oldImg = coverBox.querySelector("img");
            if (oldImg) oldImg.remove();
            const img = document.createElement("img");
            img.src = cached.cover_url;
            coverBox.appendChild(img);
            const text = coverBox.querySelector(".cover-text");
            if (text) text.style.display = "none";
        }
    }

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
        window.location.href = "account.html";
        return;
    }

    const { data: profile, error } = await supabaseClient
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    if (error || !profile) return;

    const profileName = document.getElementById("profileName");
    const profileUsername = document.getElementById("profileUsername");
    const profileBio = document.getElementById("profileBio");
    const profileDp = document.getElementById("profileDp");
    const coverBox = document.getElementById("coverBox");

    if (profileName) profileName.textContent = profile.name || "User Name";
    if (profileUsername) profileUsername.textContent = "@" + (profile.username || "username");
    if (profileBio) profileBio.textContent = profile.bio || "This is your bio...";
    if (profileDp && profile.avatar_url) profileDp.src = profile.avatar_url;

    // Cover image Supabase से दिखाएँ
    if (profile.cover_url && coverBox) {
        const oldImg = coverBox.querySelector("img");
        if (oldImg) oldImg.remove();
        const img = document.createElement("img");
        img.src = profile.cover_url;
        coverBox.appendChild(img);
        const text = coverBox.querySelector(".cover-text");
        if (text) text.style.display = "none";
    }

    // Cache अपडेट करें
    localStorage.setItem("cachedProfile", JSON.stringify({
        name: profile.name,
        username: profile.username,
        bio: profile.bio,
        avatar_url: profile.avatar_url,
        cover_url: profile.cover_url
    }));
}

loadProfile();

// ================= NAVIGATION =================
document.getElementById("homeBtn").addEventListener("click", function () {
    window.location.href = "home.html";
});

document.getElementById("searchBtn").addEventListener("click", function () {
    window.location.href = "search.html";
});

const navPlusBtn = document.getElementById("navPlusBtn");
if (navPlusBtn) {
    navPlusBtn.addEventListener("click", function () {
        window.location.href = "plus.html";
    });
}

document.getElementById("groupBtn").addEventListener("click", function () {
    window.location.href = "group.html";
});

// ================= COVER IMAGE SELECTION =================
const coverBox = document.getElementById("coverBox");
const coverInput = document.getElementById("coverInput");

coverBox.addEventListener("click", function () {
    coverInput.click();
});

coverInput.addEventListener("change", function () {
    const file = coverInput.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const oldImg = coverBox.querySelector("img");
    if (oldImg) oldImg.remove();

    const img = document.createElement("img");
    img.src = url;
    coverBox.appendChild(img);

    const text = coverBox.querySelector(".cover-text");
    if (text) text.style.display = "none";
});

// ================= TABS SWITCHING =================
const tabs = document.querySelectorAll(".tab-btn");
const panes = document.querySelectorAll(".tab-pane");

tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
        tabs.forEach(t => t.classList.remove("active"));
        panes.forEach(p => p.classList.remove("active"));

        tab.classList.add("active");

        if (tab.id === "badgesTab") document.getElementById("badgesPane").classList.add("active");
        if (tab.id === "postTab") document.getElementById("postPane").classList.add("active");
        if (tab.id === "reelTab") document.getElementById("reelPane").classList.add("active");
    });
});

// ================= EDIT PROFILE BUTTON =================
document.getElementById("editProfileBtn").addEventListener("click", function () {
    window.location.href = "edit-profile.html";
});