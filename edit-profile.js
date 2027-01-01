// ================= SUPABASE CONNECTION =================
const supabaseUrl = "https://dwoucbjweioeqmbuuwib.supabase.co";
const supabaseKey = "sb_publishable_wfx6PGi0GpAEMwA7dGvdqw_O38uYJZ9";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

let selectedAvatar = null;
let uploadedAvatarUrl = null;
let selectedCoverUrl = null;

// ================= LOAD PROFILE FROM SUPABASE =================
async function loadProfileData() {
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

    // Name, Username, Bio भरें
    document.getElementById("nameInput").value = profile.name || "";
    document.getElementById("usernameInput").value = profile.username || "";
    document.getElementById("bioInput").value = profile.bio || "";

    // पहले से चुना हुआ Avatar दिखाएँ
    if (profile.avatar_url) {
        selectedAvatar = profile.avatar_url;
        document.querySelectorAll(".avatar-item").forEach(function (item) {
            if (item.dataset.avatar === profile.avatar_url) {
                item.classList.add("selected");
            }
        });
    }

    // पहले से चुना हुआ Cover दिखाएँ
    if (profile.cover_url) {
        selectedCoverUrl = profile.cover_url;
        const coverPreviewText = document.getElementById("coverPreviewText");
        if (coverPreviewText) {
            coverPreviewText.textContent = "Cover image set";
            coverPreviewText.style.color = "#fff";
        }
    }
}

loadProfileData();

// ================= AVATAR SELECTION =================
document.querySelectorAll(".avatar-item").forEach(function (item) {
    item.addEventListener("click", function () {
        document.querySelectorAll(".avatar-item").forEach(a => a.classList.remove("selected"));
        item.classList.add("selected");
        selectedAvatar = item.dataset.avatar;
        uploadedAvatarUrl = null;
    });
});

// ================= ADD AVATAR (GALLERY UPLOAD) =================
const addAvatarBtn = document.getElementById("addAvatarBtn");

addAvatarBtn.addEventListener("click", function () {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*,.gif";

    input.addEventListener("change", async function () {
        const file = input.files[0];
        if (!file) return;

        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) {
            alert("लॉगिन करें");
            return;
        }

        const filePath = `avatars/${user.id}_${Date.now()}_${file.name}`;

        const { error: uploadError } = await supabaseClient
            .storage
            .from("avatars")
            .upload(filePath, file, { upsert: true });

        if (uploadError) {
            alert("Upload error: " + uploadError.message);
            return;
        }

        const { data: urlData } = supabaseClient
            .storage
            .from("avatars")
            .getPublicUrl(filePath);

        const publicUrl = urlData.publicUrl;

        const newAvatar = document.createElement("div");
        newAvatar.className = "avatar-item";
        newAvatar.dataset.avatar = publicUrl;
        newAvatar.innerHTML = `<img src="${publicUrl}" alt="avatar">`;

        document.getElementById("avatarBox").appendChild(newAvatar);

        document.querySelectorAll(".avatar-item").forEach(a => a.classList.remove("selected"));
        newAvatar.classList.add("selected");

        selectedAvatar = publicUrl;
        uploadedAvatarUrl = publicUrl;
    });

    input.click();
});

// ================= COVER IMAGE =================
const coverInputBox = document.getElementById("coverInputBox");
const coverChoices = document.getElementById("coverChoices");
const chooseCoverBtn = document.getElementById("chooseCoverBtn");
const noneCoverBtn = document.getElementById("noneCoverBtn");
const coverUploadInput = document.getElementById("coverUploadInput");
const coverPreviewText = document.getElementById("coverPreviewText");

coverInputBox.addEventListener("click", function () {
    coverChoices.style.display = coverChoices.style.display === "none" ? "flex" : "none";
});

chooseCoverBtn.addEventListener("click", function () {
    coverUploadInput.click();
});

noneCoverBtn.addEventListener("click", function () {
    selectedCoverUrl = null;
    coverPreviewText.textContent = "No cover selected";
    coverPreviewText.style.color = "#888";
    coverChoices.style.display = "none";
});

coverUploadInput.addEventListener("change", async function () {
    const file = coverUploadInput.files[0];
    if (!file) return;

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
        alert("लॉगिन करें");
        return;
    }

    const filePath = `covers/${user.id}_${Date.now()}_${file.name}`;

    const { error: uploadError } = await supabaseClient
        .storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

    if (uploadError) {
        alert("Upload error: " + uploadError.message);
        return;
    }

    const { data: urlData } = supabaseClient
        .storage
        .from("avatars")
        .getPublicUrl(filePath);

    selectedCoverUrl = urlData.publicUrl;

    coverPreviewText.textContent = file.name;
    coverPreviewText.style.color = "#fff";
    coverChoices.style.display = "none";
});

// ================= UPDATE BUTTON =================
document.getElementById("updateBtn").addEventListener("click", async function () {
    const name = document.getElementById("nameInput").value.trim();
    const username = document.getElementById("usernameInput").value.trim();
    const bio = document.getElementById("bioInput").value.trim();

    if (!name || !username) {
        alert("Name और Username ज़रूरी हैं");
        return;
    }

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
        window.location.href = "account.html";
        return;
    }

    const updateData = {
        name: name,
        username: username,
        bio: bio
    };

    if (selectedAvatar) {
        updateData.avatar_url = selectedAvatar;
    }

    if (selectedCoverUrl !== null) {
        updateData.cover_url = selectedCoverUrl;
    }

    const { error } = await supabaseClient
        .from("profiles")
        .update(updateData)
        .eq("id", user.id);

    if (error) {
        alert("Update error: " + error.message);
        return;
    }

    // Cache अपडेट करें ताकि profile.html तुरंत नया डेटा दिखाए
    localStorage.setItem("cachedProfile", JSON.stringify({
        name: name,
        username: username,
        bio: bio,
        avatar_url: selectedAvatar || null,
        cover_url: selectedCoverUrl || null
    }));

    alert("Profile अपडेट हो गई!");
    window.location.href = "profile.html";
});

// ================= CANCEL BUTTON =================
document.getElementById("cancelBtn").addEventListener("click", function () {
    window.location.href = "profile.html";
});

// ================= BOTTOM STRIP (KEYBOARD HANDLING) =================
const bottomStrip = document.querySelector(".bottom-strip");

function isKeyboardOpen() {
    if (!window.visualViewport) return false;
    return (window.innerHeight - window.visualViewport.height) > 150;
}

function updateStrip() {
    if (!bottomStrip) return;
    bottomStrip.style.display = isKeyboardOpen() ? "none" : "flex";
}

setInterval(updateStrip, 100);
updateStrip();