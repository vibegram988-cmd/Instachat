
const supabaseUrl = "https://dwoucbjweioeqmbuuwib.supabase.co";
const supabaseKey = "sb_publishable_wfx6PGi0GpAEMwA7dGvdqw_O38uYJZ9";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// ELEMENTS
const noteInput = document.getElementById("noteInput");
const charCount = document.getElementById("charCount");
const colorDots = document.querySelectorAll(".color-dot");

const updateBtn = document.getElementById("updateBtn");
const cancelBtn = document.getElementById("cancelBtn");

const musicSelectBox = document.getElementById("musicSelectBox");
const musicSelectText = document.getElementById("musicSelectText");
const changeMusicBtn = document.getElementById("changeMusicBtn");

const previewSongName = document.getElementById("previewSongName");
const waveTrack = document.getElementById("waveTrack");
const waveHighlight = document.getElementById("waveHighlight");
const waveSelected = document.getElementById("waveSelected");
const waveDuration = document.getElementById("waveDuration");
const waveLimit = document.getElementById("waveLimit");

const previewPlayBtn = document.getElementById("previewPlayBtn");
const previewPlayIcon = previewPlayBtn.querySelector(".preview-play-icon");
const previewStopIcon = previewPlayBtn.querySelector(".preview-stop-icon");

const leftHandle = waveHighlight.querySelector(".wave-handle.left");
const rightHandle = waveHighlight.querySelector(".wave-handle.right");

const MAX_CLIP = 30;
const MIN_CLIP = 1;

// STATE
let selectedColor = "#E91E63";
let selectedStart = 0;
let selectedEnd = 30;

let totalDuration = 30;
let pixelsPerSecond = 8;

let previewAudio = null;
let isPreviewPlaying = false;
let currentMusic = null;

let dragMode = null;
let dragPointerId = null;
let dragX = 0;
let dragStart = 0;
let dragEnd = 0;

// ---------------- HELPERS ----------------

function getMusic() {
    try {
        return JSON.parse(localStorage.getItem("selectedMusic") || "null");
    } catch {
        return null;
    }
}

function formatTime(seconds) {
    seconds = Math.max(0, Math.floor(seconds));

    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function updateCounter() {
    charCount.textContent = noteInput.value.length;
}

function saveMusicTime() {
    const music = getMusic();

    if (!music) return;

    music.start = selectedStart;
    music.end = selectedEnd;

    localStorage.setItem("selectedMusic", JSON.stringify(music));
}

function clipLength() {
    return selectedEnd - selectedStart;
}

// ---------------- COLOUR PICKER ----------------

function selectColor(dot) {
    colorDots.forEach(item => item.classList.remove("selected"));

    dot.classList.add("selected");

    selectedColor = dot.dataset.color;

    noteInput.style.color = selectedColor;
    noteInput.style.borderColor = selectedColor;
}

colorDots.forEach(dot => {
    dot.style.background = dot.dataset.color;

    dot.addEventListener("click", () => selectColor(dot));
});

const defaultDot = [...colorDots].find(
    dot => dot.dataset.color === selectedColor
);

if (defaultDot) selectColor(defaultDot);

noteInput.addEventListener("input", updateCounter);

// ---------------- WAVEFORM ----------------

function getWrapperWidth() {
    return document.querySelector(".wave-cut-wrapper").clientWidth;
}

function buildWaveTrack() {
    waveTrack.innerHTML = "";

    const wrapperWidth = getWrapperWidth();

    // 30-second selection always fits in the visible waveform.
    pixelsPerSecond = Math.max(
        1,
        (wrapperWidth - 24) / MAX_CLIP
    );

    const contentWidth = Math.max(
        wrapperWidth,
        totalDuration * pixelsPerSecond
    );

    // Empty space on both sides allows the beginning/end
    // of the song to reach the centre selection area.
    const sidePadding = wrapperWidth / 2;

    waveTrack.style.paddingLeft = sidePadding + "px";
    waveTrack.style.paddingRight = sidePadding + "px";

    const barCount = Math.max(
        1,
        Math.ceil(contentWidth / 8)
    );

    for (let i = 0; i < barCount; i++) {
        const bar = document.createElement("div");

        bar.className = "wave-bar";

        const height = 8 + Math.floor(Math.random() * 43);

        bar.style.height = height + "px";

        waveTrack.appendChild(bar);
    }

    waveTrack.scrollLeft = Math.max(
        0,
        selectedStart * pixelsPerSecond
    );

    updateWaveform(false);
}

function updateWaveform(save = true) {
    const length = clipLength();

    waveHighlight.style.width =
        Math.max(1, length * pixelsPerSecond) + "px";

    waveSelected.textContent =
        `${selectedStart}s – ${selectedEnd}s`;

    waveLimit.textContent = `${length}s`;

    if (save) saveMusicTime();
}

function updateSelectionFromScroll() {
    const centerTime =
        (waveTrack.scrollLeft + getWrapperWidth() / 2) /
        pixelsPerSecond;

    const length = clipLength();

    let start = centerTime - length / 2;

    start = Math.max(
        0,
        Math.min(start, Math.max(0, totalDuration - length))
    );

    selectedStart = Math.round(start);
    selectedEnd = Math.min(
        totalDuration,
        selectedStart + length
    );

    updateWaveform();
}

function setClip(start, end) {
    const max = totalDuration;

    start = Math.max(0, Math.min(start, max));
    end = Math.max(0, Math.min(end, max));

    if (end - start < MIN_CLIP) {
        end = start + MIN_CLIP;
    }

    if (end - start > MAX_CLIP) {
        end = start + MAX_CLIP;
    }

    if (end > max) {
        end = max;
        start = Math.max(0, end - MAX_CLIP);
    }

    selectedStart = Math.round(start);
    selectedEnd = Math.round(end);

    // Keep selection centre in the waveform viewport.
    waveTrack.scrollLeft = Math.max(
        0,
        selectedStart * pixelsPerSecond -
        (getWrapperWidth() - clipLength() * pixelsPerSecond) / 2
    );

    updateWaveform();
}

// ---------------- HORIZONTAL SCROLL ----------------

waveTrack.addEventListener("scroll", () => {
    if (dragMode) return;

    updateSelectionFromScroll();
});

// ---------------- DRAG HANDLES ----------------

function startHandleDrag(event, mode) {
    event.preventDefault();
    event.stopPropagation();

    dragMode = mode;
    dragPointerId = event.pointerId;

    dragX = event.clientX;
    dragStart = selectedStart;
    dragEnd = selectedEnd;

    event.currentTarget.setPointerCapture(event.pointerId);
}

function moveHandleDrag(event) {
    if (!dragMode || event.pointerId !== dragPointerId) return;

    const difference =
        (event.clientX - dragX) / pixelsPerSecond;

    if (dragMode === "left") {
        const newStart = Math.round(
            Math.max(
                0,
                Math.min(
                    dragStart + difference,
                    dragEnd - MIN_CLIP
                )
            )
        );

        selectedStart = newStart;
        selectedEnd = dragEnd;
    }

    if (dragMode === "right") {
        const newEnd = Math.round(
            Math.max(
                dragStart + MIN_CLIP,
                Math.min(
                    dragEnd + difference,
                    dragStart + MAX_CLIP,
                    totalDuration
                )
            )
        );

        selectedStart = dragStart;
        selectedEnd = newEnd;
    }

    updateWaveform();
}

function stopHandleDrag(event) {
    if (!dragMode) return;

    if (
        event &&
        dragPointerId !== null &&
        event.pointerId !== dragPointerId
    ) return;

    dragMode = null;
    dragPointerId = null;
    updateWaveform();
}

leftHandle.addEventListener("pointerdown", event => {
    startHandleDrag(event, "left");
});

rightHandle.addEventListener("pointerdown", event => {
    startHandleDrag(event, "right");
});

leftHandle.addEventListener("pointermove", moveHandleDrag);
rightHandle.addEventListener("pointermove", moveHandleDrag);

leftHandle.addEventListener("pointerup", stopHandleDrag);
rightHandle.addEventListener("pointerup", stopHandleDrag);

leftHandle.addEventListener("pointercancel", stopHandleDrag);
rightHandle.addEventListener("pointercancel", stopHandleDrag);

// ---------------- AUDIO ----------------

function stopPreview() {
    if (previewAudio) {
        previewAudio.pause();
    }

    isPreviewPlaying = false;

    previewPlayIcon.style.display = "block";
    previewStopIcon.style.display = "none";
}

function createPreviewAudio(music) {
    stopPreview();

    if (previewAudio) {
        previewAudio.removeAttribute("src");
        previewAudio.load();
    }

    previewAudio = new Audio(music.url);

    previewAudio.addEventListener("ended", stopPreview);

    previewAudio.addEventListener("error", () => {
        stopPreview();
    });
}

async function playPreview() {
    const music = getMusic();

    if (!music || !music.url) {
        alert("पहले गाना चुनें");
        return;
    }

    if (!previewAudio || currentMusic?.url !== music.url) {
        currentMusic = music;
        createPreviewAudio(music);
    }

    try {
        previewAudio.currentTime = selectedStart;

        await previewAudio.play();

        isPreviewPlaying = true;

        previewPlayIcon.style.display = "none";
        previewStopIcon.style.display = "block";

        previewAudio.ontimeupdate = () => {
            if (previewAudio.currentTime >= selectedEnd) {
                stopPreview();
                previewAudio.currentTime = selectedStart;
            }
        };

    } catch (error) {
        console.error("Music playback error:", error);

        stopPreview();

        alert("Song play nahi ho paya. Dobara try karein.");
    }
}

previewPlayBtn.addEventListener("click", () => {
    if (isPreviewPlaying) {
        stopPreview();
    } else {
        playPreview();
    }
});

// ---------------- LOAD MUSIC ----------------

function loadSelectedMusic() {
    const music = getMusic();

    currentMusic = music;

    if (!music || !music.url) {
        previewSongName.textContent = "No song selected";
        musicSelectText.textContent = "Choose a song...";
        return;
    }

    previewSongName.textContent = music.name || "Selected song";
    musicSelectText.textContent = music.name || "Selected song";
    musicSelectText.style.color = "#fff";

    selectedStart = Math.max(0, Number(music.start) || 0);

    selectedEnd = Number(music.end) || Math.min(30, totalDuration);

    if (selectedEnd <= selectedStart) {
        selectedEnd = Math.min(
            totalDuration,
            selectedStart + MAX_CLIP
        );
    }

    const audio = new Audio();

    audio.preload = "metadata";
    audio.src = music.url;

    audio.addEventListener("loadedmetadata", () => {
        if (!Number.isFinite(audio.duration)) return;

        totalDuration = Math.max(1, Math.floor(audio.duration));

        selectedStart = Math.min(
            selectedStart,
            Math.max(0, totalDuration - MIN_CLIP)
        );

        selectedEnd = Math.min(
            totalDuration,
            selectedEnd,
            selectedStart + MAX_CLIP
        );

        if (selectedEnd - selectedStart < MIN_CLIP) {
            selectedEnd = Math.min(
                totalDuration,
                selectedStart + MIN_CLIP
            );
        }

        waveDuration.textContent = formatTime(totalDuration);

        buildWaveTrack();
        saveMusicTime();

        audio.removeAttribute("src");
        audio.load();
    });

    audio.addEventListener("error", () => {
        console.error("Song metadata could not be loaded");
    });
}

// ---------------- MUSIC PAGE ----------------

function openMusicPage() {
    stopPreview();
    window.location.href = "music.html";
}

musicSelectBox.addEventListener("click", openMusicPage);
changeMusicBtn.addEventListener("click", openMusicPage);

// ---------------- LOAD OLD NOTE ----------------

async function loadOldNote() {
    try {
        const {
            data: { user },
            error: authError
        } = await supabaseClient.auth.getUser();

        if (authError || !user) return;

        const { data, error } = await supabaseClient
            .from("profiles")
            .select("note_data")
            .eq("id", user.id)
            .maybeSingle();

        if (error) throw error;

        if (!data || !data.note_data) return;

        let noteData = data.note_data;

        if (typeof noteData === "string") {
            noteData = JSON.parse(noteData);
        }

        noteInput.value = noteData.text || "";
        updateCounter();

        if (noteData.color) {
            const dot = [...colorDots].find(
                item => item.dataset.color === noteData.color
            );

            if (dot) selectColor(dot);
        }

        // Restore previously saved song if available.
        if (
            noteData.music_url &&
            !getMusic()
        ) {
            localStorage.setItem(
                "selectedMusic",
                JSON.stringify({
                    name: noteData.music_name || "Saved song",
                    url: noteData.music_url,
                    start: Number(noteData.music_start) || 0,
                    end: Number(noteData.music_end) || 30
                })
            );

            loadSelectedMusic();
        } else if (noteData.music_start !== undefined) {
            selectedStart = Number(noteData.music_start) || 0;
            selectedEnd = Number(noteData.music_end) || 30;

            updateWaveform();
        }

    } catch (error) {
        console.error("Note loading error:", error);
    }
}

// ---------------- SAVE NOTE ----------------

updateBtn.addEventListener("click", async () => {
    const noteText = noteInput.value.trim();

    if (!noteText) {
        alert("पहले नोट लिखें");
        return;
    }

    if (noteText.length > 30) {
        alert("नोट में अधिकतम 30 अक्षर लिख सकते हैं");
        return;
    }

    updateBtn.disabled = true;
    updateBtn.textContent = "Saving...";

    try {
        const {
            data: { user },
            error: authError
        } = await supabaseClient.auth.getUser();

        if (authError || !user) {
            window.location.href = "account.html";
            return;
        }

        const music = getMusic();

        const noteData = {
            text: noteText,
            color: selectedColor,
            music_name: music?.name || "",
            music_url: music?.url || "",
            music_start: selectedStart,
            music_end: selectedEnd
        };

        const { error } = await supabaseClient
            .from("profiles")
            .update({
                note_data: JSON.stringify(noteData)
            })
            .eq("id", user.id);

        if (error) throw error;

        localStorage.setItem(
            "myNote",
            JSON.stringify(noteData)
        );

        stopPreview();

        alert("Note अपडेट हो गया!");

        window.location.href = "group.html";

    } catch (error) {
        console.error("Note save error:", error);
        alert("Note save error: " + error.message);

    } finally {
        updateBtn.disabled = false;
        updateBtn.textContent = "Update";
    }
});

// ---------------- CANCEL ----------------

cancelBtn.addEventListener("click", () => {
    stopPreview();
    window.location.href = "group.html";
});

// ---------------- START ----------------

loadSelectedMusic();
loadOldNote();

// Recalculate waveform after screen size changes.
window.addEventListener("resize", () => {
    if (currentMusic) {
        buildWaveTrack();
    }
});
