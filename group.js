// ================= SUPABASE CONNECTION =================
const supabaseUrl = "https://dwoucbjweioeqmbuuwib.supabase.co";
const supabaseKey = "sb_publishable_wfx6PGi0GpAEMwA7dGvdqw_O38uYJZ9";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// ================= NAVIGATION =================
document.getElementById("homeBtn").addEventListener("click", function () {
    window.location.href = "home.html";
});

document.getElementById("searchBtn").addEventListener("click", function () {
    window.location.href = "search.html";
});

document.getElementById("profileBtn").addEventListener("click", function () {
    window.location.href = "profile.html";
});

// ================= NOTE BUBBLE & DP =================
const noteDpBox = document.getElementById("noteDpBox");
const noteDpInput = document.getElementById("noteDpInput");
const noteDpImg = document.getElementById("noteDpImg") || document.querySelector(".note-dp-img");
const noteBubble = document.getElementById("noteBubble");
const noteBubbleText = document.getElementById("noteBubbleText");
const noteUserName = document.getElementById("noteUserName");
const notePlusBtn = document.getElementById("notePlusBtn");
const noteDeleteBtn = document.getElementById("noteDeleteBtn");
const noteAudio = document.getElementById("noteAudio");

const noteFullOverlay = document.getElementById("noteFullOverlay");
const noteFullText = document.getElementById("noteFullText");
const noteFullClose = document.getElementById("noteFullClose");

let currentNote = null;

// ================= DP CHANGE =================
if (noteDpBox) {
    noteDpBox.addEventListener("click", function () {
        noteDpInput.click();
    });
}

if (noteDpInput) {
    noteDpInput.addEventListener("change", function () {
        const file = noteDpInput.files[0];
        if (!file) return;
        noteDpImg.src = URL.createObjectURL(file);
    });
}

// ================= + BUTTON (NOTE) =================
if (notePlusBtn) {
    notePlusBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        window.location.href = "note.html";
    });
}

// ================= NOTE BUBBLE TAP =================
if (noteBubble) {
    noteBubble.addEventListener("click", function (e) {
        if (noteDeleteBtn && (e.target === noteDeleteBtn || noteDeleteBtn.contains(e.target))) return;

        const textToShow = (currentNote && currentNote.text) ? currentNote.text : (noteBubbleText ? noteBubbleText.textContent : "");
        if (textToShow && noteFullText) {
            noteFullText.textContent = textToShow;
            if (noteFullOverlay) noteFullOverlay.style.display = "flex";
        }

        if (currentNote && currentNote.music_url) {
            if (noteAudio) {
                noteAudio.src = currentNote.music_url;
                noteAudio.currentTime = currentNote.music_start || 0;
                noteAudio.play();

                const stopAt = currentNote.music_end || 30;
                const checkStop = setInterval(function () {
                    if (noteAudio.currentTime >= stopAt) {
                        noteAudio.pause();
                        noteAudio.currentTime = 0;
                        clearInterval(checkStop);
                    }
                }, 200);
            }
        }
    });
}

if (noteFullClose) {
    noteFullClose.addEventListener("click", function () {
        noteFullOverlay.style.display = "none";
        if (noteAudio) noteAudio.pause();
    });
}

if (noteFullOverlay) {
    noteFullOverlay.addEventListener("click", function (e) {
        if (e.target === noteFullOverlay) {
            noteFullOverlay.style.display = "none";
            if (noteAudio) noteAudio.pause();
        }
    });
}

// ================= DELETE NOTE =================
if (noteDeleteBtn) {
    noteDeleteBtn.addEventListener("click", async function (e) {
        e.stopPropagation();

        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) return;

        await supabaseClient
            .from("profiles")
            .update({ note_data: null })
            .eq("id", user.id);

        currentNote = null;
        if (noteBubbleText) noteBubbleText.textContent = "Just curious...";
        if (noteDeleteBtn) noteDeleteBtn.style.display = "none";
    });
}

// ================= SIDE PANEL =================
const menuIconBox = document.getElementById("menuIconBox");
const sidePanel = document.getElementById("sidePanel");
const panelOverlay = document.getElementById("panelOverlay");
const panelCloseBtn = document.getElementById("panelCloseBtn");

menuIconBox.addEventListener("click", function () {
    sidePanel.classList.add("open");
    panelOverlay.classList.add("open");
});

panelCloseBtn.addEventListener("click", function () {
    sidePanel.classList.remove("open");
    panelOverlay.classList.remove("open");
});

panelOverlay.addEventListener("click", function () {
    sidePanel.classList.remove("open");
    panelOverlay.classList.remove("open");
});

// ================= PANEL OPTIONS =================
document.getElementById("panelProfile").addEventListener("click", function () {
    window.location.href = "profile.html";
});

document.getElementById("panelSettings").addEventListener("click", function () {
    window.location.href = "settings.html";
});

document.getElementById("panelLogout").addEventListener("click", async function () {
    await supabaseClient.auth.signOut();
    window.location.href = "account.html";
});

// ================= LOAD NOTE FROM SUPABASE =================
async function loadNote() {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return;

    const { data: profile, error } = await supabaseClient
        .from("profiles")
        .select("name, note_data, avatar_url")
        .eq("id", user.id)
        .single();

    if (error || !profile) return;

    if (profile.name && noteUserName) {
        noteUserName.textContent = profile.name;
    }

    if (profile.avatar_url && noteDpImg) {
        noteDpImg.src = profile.avatar_url;
    }

    let note = null;
    if (profile.note_data) {
        try {
            note = JSON.parse(profile.note_data);
        } catch (e) {}
    }

    if (!note || !note.text) {
        currentNote = null;
        if (noteBubbleText) noteBubbleText.textContent = "Just curious...";
        if (noteDeleteBtn) noteDeleteBtn.style.display = "none";
        return;
    }

    const created = note.created_at ? new Date(note.created_at).getTime() : Date.now();
    const ageHours = (Date.now() - created) / (1000 * 60 * 60);

    if (ageHours >= 24) {
        await supabaseClient
            .from("profiles")
            .update({ note_data: null })
            .eq("id", user.id);

        currentNote = null;
        if (noteBubbleText) noteBubbleText.textContent = "Just curious...";
        if (noteDeleteBtn) noteDeleteBtn.style.display = "none";
        return;
    }

    currentNote = note;
    if (noteBubbleText) noteBubbleText.textContent = note.text;
    if (noteBubble) noteBubble.style.color = note.color || "#fff";
    if (noteDeleteBtn) noteDeleteBtn.style.display = "flex";
}

loadNote();

// ================= CREATE GROUP POPUP =================
const plusGroupBtn = document.getElementById("plusGroupBtn");
const groupPopupOverlay = document.getElementById("groupPopupOverlay");
const groupPopupClose = document.getElementById("groupPopupClose");
const privateBtn = document.getElementById("privateBtn");
const publicBtn = document.getElementById("publicBtn");
const privacyNote = document.getElementById("privacyNote");
const createGroupBtn = document.getElementById("createGroupBtn");
const groupNameInput = document.getElementById("groupNameInput");

let isPrivate = true;

if (plusGroupBtn) {
    plusGroupBtn.addEventListener("click", function () {
        groupPopupOverlay.style.display = "flex";
    });
}

if (groupPopupClose) {
    groupPopupClose.addEventListener("click", function () {
        groupPopupOverlay.style.display = "none";
    });
}

if (privateBtn) {
    privateBtn.addEventListener("click", function () {
        isPrivate = true;
        privateBtn.classList.add("active");
        publicBtn.classList.remove("active");
        privacyNote.textContent = "Only admin can send messages";
    });
}

if (publicBtn) {
    publicBtn.addEventListener("click", function () {
        isPrivate = false;
        publicBtn.classList.add("active");
        privateBtn.classList.remove("active");
        privacyNote.textContent = "Everyone can send messages";
    });
}

if (createGroupBtn) {
    createGroupBtn.addEventListener("click", async function () {
        const name = groupNameInput.value.trim();
        if (!name) {
            alert("Group name likhein");
            return;
        }

        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) return;

        const { data: group, error } = await supabaseClient
            .from("groups")
            .insert({
                name: name,
                created_by: user.id,
                is_private: isPrivate
            })
            .select()
            .single();

        if (error || !group) {
            alert("Group create error: " + error.message);
            return;
        }

        await supabaseClient.from("group_members").insert({
            group_id: group.id,
            user_id: user.id,
            role: "admin"
        });

        groupPopupOverlay.style.display = "none";
        groupNameInput.value = "";
        loadGroups();
    });
}

// ================= LOAD GROUPS =================
const groupList = document.getElementById("groupList");

async function loadGroups() {
    if (!groupList) return;

    const { data: groups, error } = await supabaseClient
        .from("groups")
        .select("*")
        .order("created_at", { ascending: false });

    if (error || !groups) return;

    groupList.innerHTML = "";

    groups.forEach(function (group) {
        const item = document.createElement("div");
        item.className = "group-item";

        const icon = document.createElement("div");
        icon.className = "group-icon";

        if (group.dp_url) {
            const img = document.createElement("img");
            img.src = group.dp_url;
            img.alt = "group";
            img.className = "group-icon-img";
            icon.appendChild(img);
        } else {
            icon.textContent = group.name ? group.name.charAt(0).toUpperCase() : "G";
        }

        const name = document.createElement("div");
        name.className = "group-name";
        name.textContent = group.name;

        const more = document.createElement("button");
        more.className = "group-more-btn";
        more.innerHTML = "⋮";

        more.addEventListener("click", function (e) {
            e.stopPropagation();
            openEditGroup(group);
        });

        item.appendChild(icon);
        item.appendChild(name);
        item.appendChild(more);

        item.addEventListener("click", function () {
            window.location.href = "edit-group.html?group=" + group.id + "&name=" + encodeURIComponent(group.name);
        });

        groupList.appendChild(item);
    });
}

loadGroups();

// ================= HELPER: SANITIZE FILENAME =================
function sanitizeFilename(name) {
    return name
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\x00-\x7F]/g, "")
        .replace(/[!*'();:@&=+$,/?%#[\]]/g, "_")
        .replace(/\s+/g, "_")
        .replace(/_+/g, "_")
        .replace(/^_+|_+$/g, "")
        .substring(0, 100) || "file";
}

// ================= HELPER: UPLOAD TO STORAGE =================
async function uploadToStorage(file, folder) {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return null;

    const safeName = sanitizeFilename(file.name);
    const path = `${folder}/${user.id}_${Date.now()}_${safeName}`;

    const { error } = await supabaseClient
        .storage
        .from("group-media")
        .upload(path, file, { upsert: true });

    if (error) {
        alert("Upload error: " + error.message);
        return null;
    }

    const { data: urlData } = supabaseClient
        .storage
        .from("group-media")
        .getPublicUrl(path);

    return urlData.publicUrl;
}

// ================= EDIT GROUP POPUP =================
const editGroupOverlay = document.getElementById("editGroupOverlay");
const editGroupClose = document.getElementById("editGroupClose");
const editGroupName = document.getElementById("editGroupName");
const editGroupDpBtn = document.getElementById("editGroupDpBtn");
const editGroupDpInput = document.getElementById("editGroupDpInput");
const editGroupBgBtn = document.getElementById("editGroupBgBtn");
const editGroupBgInput = document.getElementById("editGroupBgInput");
const editPreviewDp = document.getElementById("editPreviewDp");
const editPreviewBg = document.getElementById("editPreviewBg");
const editGroupCancel = document.getElementById("editGroupCancel");
const editGroupUpdate = document.getElementById("editGroupUpdate");

let editingGroup = null;
let editDpFile = null;
let editBgFile = null;
let editDpUrl = null;
let editBgUrl = null;
let editBgType = null;

function openEditGroup(group) {
    editingGroup = group;
    editDpFile = null;
    editBgFile = null;
    editDpUrl = group.dp_url || null;
    editBgUrl = group.bg_url || null;
    editBgType = group.bg_type || null;

    if (editGroupName) editGroupName.value = group.name || "";
    if (editPreviewDp) {
        editPreviewDp.style.backgroundImage = group.dp_url ? `url(${group.dp_url})` : "none";
    }
    if (editPreviewBg) {
        editPreviewBg.style.backgroundImage = group.bg_url ? `url(${group.bg_url})` : "none";
    }
    if (editGroupOverlay) editGroupOverlay.style.display = "flex";
}

if (editGroupClose) {
    editGroupClose.addEventListener("click", function () {
        editGroupOverlay.style.display = "none";
    });
}

if (editGroupCancel) {
    editGroupCancel.addEventListener("click", function () {
        editGroupOverlay.style.display = "none";
    });
}

if (editGroupDpBtn && editGroupDpInput) {
    editGroupDpBtn.addEventListener("click", function () {
        editGroupDpInput.click();
    });

    editGroupDpInput.addEventListener("change", function () {
        const file = editGroupDpInput.files[0];
        if (!file) return;
        editDpFile = file;
        const url = URL.createObjectURL(file);
        if (editPreviewDp) editPreviewDp.style.backgroundImage = `url(${url})`;
    });
}

if (editGroupBgBtn && editGroupBgInput) {
    editGroupBgBtn.addEventListener("click", function () {
        editGroupBgInput.click();
    });

    editGroupBgInput.addEventListener("change", function () {
        const file = editGroupBgInput.files[0];
        if (!file) return;

        editBgFile = file;

        if (file.type.startsWith("video/")) {
            editBgType = "video";
        } else if (file.type.startsWith("image/")) {
            editBgType = "image";
        } else {
            alert("सिर्फ इमेज, GIF या वीडियो चुनें");
            editGroupBgInput.value = "";
            return;
        }

        const url = URL.createObjectURL(file);
        if (editPreviewBg) editPreviewBg.style.backgroundImage = `url(${url})`;
    });
}

if (editGroupUpdate) {
    editGroupUpdate.addEventListener("click", async function () {
        if (!editingGroup) {
            alert("Group select nahi hua");
            return;
        }

        const newName = editGroupName ? editGroupName.value.trim() : "";
        if (!newName) {
            alert("Group name likhein");
            return;
        }

        if (editDpFile) {
            const dpUrl = await uploadToStorage(editDpFile, "group-dp");
            if (dpUrl) editDpUrl = dpUrl;
        }

        if (editBgFile) {
            const bgUrl = await uploadToStorage(editBgFile, "group-bg");
            if (bgUrl) editBgUrl = bgUrl;
        }

        const updateData = { name: newName };
        if (editDpUrl) updateData.dp_url = editDpUrl;
        if (editBgUrl) updateData.bg_url = editBgUrl;
        if (editBgType) updateData.bg_type = editBgType;

        const { error } = await supabaseClient
            .from("groups")
            .update(updateData)
            .eq("id", editingGroup.id);

        if (error) {
            alert("Update error: " + error.message);
            return;
        }

        editGroupOverlay.style.display = "none";
        loadGroups();
    });
}

const navPlusBtn = document.getElementById("navPlusBtn");
if (navPlusBtn) {
    navPlusBtn.addEventListener("click", function () {
        window.location.href = "plus.html";
    });
}

// ================= LEAF ANIMATION (LEFT TO RIGHT, SLOW, HAR 5 SEC) =================
(function () {
    const canvas = document.getElementById("leafCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let W, H;

    function resizeCanvas() {
    W = canvas.width = canvas.clientWidth;
    H = canvas.height = canvas.clientHeight;
}

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const LEAF_COLORS = [
        "#e67e22", "#d35400", "#c0392b",
        "#f39c12", "#27ae60", "#8e44ad",
        "#e74c3c", "#f1c40f"
    ];

    let leaves = [];

    function createLeaf() {
        return {
            x: -40 - Math.random() * 100,
            y: Math.random() * H,
            size: 8 + Math.random() * 12,
            speedX: 0.6 + Math.random() * 0.9,
            speedY: -0.4 + Math.random() * 0.8,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.03,
            sway: Math.random() * Math.PI * 2,
            swaySpeed: 0.02 + Math.random() * 0.03,
            color: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
            alpha: 0.7 + Math.random() * 0.3
        };
    }

    function drawLeaf(leaf) {
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);
        ctx.globalAlpha = leaf.alpha;

        ctx.beginPath();
        ctx.moveTo(0, -leaf.size);
        ctx.bezierCurveTo(
            leaf.size * 0.8, -leaf.size * 0.3,
            leaf.size * 0.5, leaf.size * 0.8,
            0, leaf.size
        );
        ctx.bezierCurveTo(
            -leaf.size * 0.5, leaf.size * 0.8,
            -leaf.size * 0.8, -leaf.size * 0.3,
            0, -leaf.size
        );
        ctx.fillStyle = leaf.color;
        ctx.fill();

        // vein
        ctx.beginPath();
        ctx.moveTo(0, -leaf.size * 0.8);
        ctx.lineTo(0, leaf.size * 0.8);
        ctx.strokeStyle = "rgba(0,0,0,0.25)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    function animateLeaves() {
        ctx.clearRect(0, 0, W, H);

        for (let i = leaves.length - 1; i >= 0; i--) {
            const leaf = leaves[i];

            leaf.sway += leaf.swaySpeed;
            leaf.x += leaf.speedX;
            leaf.y += leaf.speedY + Math.sin(leaf.sway) * 0.5;
            leaf.rotation += leaf.rotSpeed;

            drawLeaf(leaf);

            if (leaf.x > W + 60) {
                leaves.splice(i, 1);
            }
        }

        requestAnimationFrame(animateLeaves);
    }

    animateLeaves();

    function burst() {
        const count = 4 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
            setTimeout(function () {
                leaves.push(createLeaf());
            }, i * 180);
        }
    }

    burst();
    setInterval(burst, 5000);
})();