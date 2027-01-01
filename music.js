const songs = [
    {
        name: "Hidden Pain Mashup 2026",
        artist: "AZEEB",
        cover: "music-image/song1.jpg",
        url: "https://dwoucbjweioeqmbuuwib.supabase.co/storage/v1/object/public/music/Hidden%20Pain%20Mashup%202026%20_%20Dard%20Dilo%20Ke%20x%20Mere%20Humsafar%20_%20Heartbreak%20Chillout%20Mashup%20_%20AZEEB(MP3_160K).mp3"
    },
    {
        name: "Lost In Love Mashup",
        artist: "AB Ambients",
        cover: "music-image/song2.jpg",
        url: "https://dwoucbjweioeqmbuuwib.supabase.co/storage/v1/object/public/music/Lost%20In%20Love%20Mashup%20_%20AB%20Ambients%20Chillout%20_%20Incomplete%20love%20-%20Emotional%20Mashup(MP3_160K).mp3"
    }
];

const songList = document.getElementById("songList");
const searchInput = document.getElementById("musicSearchInput");

// MINI PLAYER
const miniPlayer = document.getElementById("miniPlayer");
const miniName = document.getElementById("miniName");
const miniCurrent = document.getElementById("miniCurrent");
const miniTotal = document.getElementById("miniTotal");
const miniPrevBtn = document.getElementById("miniPrevBtn");
const miniPlayBtn = document.getElementById("miniPlayBtn");
const miniNextBtn = document.getElementById("miniNextBtn");
const miniProgress = document.getElementById("miniProgress");
const miniProgressFill = document.getElementById("miniProgressFill");

const miniPlaySvg = miniPlayBtn ? miniPlayBtn.querySelector(".play-svg") : null;
const miniPauseSvg = miniPlayBtn ? miniPlayBtn.querySelector(".pause-svg") : null;

let currentAudio = null;
let currentIndex = -1;

function formatTime(sec) {
    if (isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
}

function setMiniPlayState(isPlaying) {
    if (!miniPlaySvg || !miniPauseSvg) return;
    miniPlaySvg.style.display = isPlaying ? "none" : "block";
    miniPauseSvg.style.display = isPlaying ? "block" : "none";
}

function renderSongs(list) {
    if (!songList) return;
    songList.innerHTML = "";

    list.forEach(function (song) {
        const item = document.createElement("div");
        item.className = "song-item";
        item.innerHTML = `
            <div class="song-thumb">
                <img src="${song.cover || ''}" alt="song">
            </div>
            <div class="song-info">
                <span class="song-name">${song.name}</span>
                <span class="song-artist">${song.artist}</span>
            </div>
            <button class="song-play-btn">
                <svg viewBox="0 0 24 24" class="play-icon"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                <svg viewBox="0 0 24 24" class="stop-icon" style="display:none;"><rect x="6" y="6" width="12" height="12"/></svg>
            </button>
        `;

        const btn = item.querySelector(".song-play-btn");
        const playIcon = btn.querySelector(".play-icon");
        const stopIcon = btn.querySelector(".stop-icon");

        // Play button par tap -> play/pause (जैसा पहले था)
        btn.addEventListener("click", function (e) {
            e.stopPropagation(); // item ke click ko roke
            const index = songs.indexOf(song);
            if (currentIndex === index && currentAudio && !currentAudio.paused) {
                currentAudio.pause();
                playIcon.style.display = "block";
                stopIcon.style.display = "none";
                setMiniPlayState(false);
                return;
            }
            playSong(index);
        });

        // बाकी song-item पर कहीं भी tap -> नोट पेज पर भेजें
        item.addEventListener("click", function () {
            localStorage.setItem("selectedMusic", JSON.stringify({
                name: song.name,
                artist: song.artist,
                cover: song.cover,
                url: song.url,
                start: 1,
                end: 30
            }));
            window.location.href = "note.html";
        });

        songList.appendChild(item);
    });
}

function playSong(index) {
    if (index < 0 || index >= songs.length) return;

    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }

    currentIndex = index;
    const song = songs[index];

    currentAudio = new Audio(song.url);
    currentAudio.play();

    miniPlayer.style.display = "flex";
    miniName.textContent = song.name;
    setMiniPlayState(true);
    miniCurrent.textContent = "0:00";
    miniTotal.textContent = "0:00";
    if (miniProgressFill) miniProgressFill.style.width = "0%";

    document.querySelectorAll(".song-item").forEach(function (item, i) {
        const playIcon = item.querySelector(".play-icon");
        const stopIcon = item.querySelector(".stop-icon");
        if (i === index) {
            playIcon.style.display = "none";
            stopIcon.style.display = "block";
        } else {
            playIcon.style.display = "block";
            stopIcon.style.display = "none";
        }
    });

    currentAudio.addEventListener("loadedmetadata", function () {
        miniTotal.textContent = formatTime(currentAudio.duration);
    });

    currentAudio.addEventListener("timeupdate", function () {
        miniCurrent.textContent = formatTime(currentAudio.currentTime);

        if (miniProgressFill && currentAudio.duration) {
            const percent = (currentAudio.currentTime / currentAudio.duration) * 100;
            miniProgressFill.style.width = percent + "%";
        }
    });

    currentAudio.addEventListener("ended", function () {
        setMiniPlayState(false);
        if (miniProgressFill) miniProgressFill.style.width = "100%";
        document.querySelectorAll(".song-item").forEach(function (item) {
            item.querySelector(".play-icon").style.display = "block";
            item.querySelector(".stop-icon").style.display = "none";
        });
    });
}

miniPlayBtn.addEventListener("click", function () {
    if (!currentAudio) return;
    if (currentAudio.paused) {
        currentAudio.play();
        setMiniPlayState(true);
    } else {
        currentAudio.pause();
        setMiniPlayState(false);
    }
});

miniPrevBtn.addEventListener("click", function () {
    if (currentIndex > 0) playSong(currentIndex - 1);
});

miniNextBtn.addEventListener("click", function () {
    if (currentIndex < songs.length - 1) playSong(currentIndex + 1);
});

// PROGRESS BAR SEEK (tap on line -> song skip)
if (miniProgress) {
    miniProgress.addEventListener("click", function (e) {
        if (!currentAudio || !currentAudio.duration) return;

        const rect = miniProgress.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percent = clickX / rect.width;

        currentAudio.currentTime = percent * currentAudio.duration;
    });
}

renderSongs(songs);

if (searchInput) {
    searchInput.addEventListener("input", function () {
        const query = searchInput.value.toLowerCase().trim();
        const filtered = songs.filter(function (s) {
            return s.name.toLowerCase().includes(query) || s.artist.toLowerCase().includes(query);
        });
        renderSongs(filtered);
    });
}

// ================= LEAF ANIMATION (SLOW MOTION) =================
const leafCanvas = document.getElementById("leafCanvas");

if (leafCanvas) {
    const ctx = leafCanvas.getContext("2d");
    let W, H;

    function resizeCanvas() {
        W = leafCanvas.width = window.innerWidth;
        H = leafCanvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let leaves = [];

    function createLeaf() {
        const colors = ["#E91E63", "#FF6B9D", "#4CAF50", "#8BC34A", "#FF9800", "#FFEB3B"];
        return {
            x: -20,
            y: Math.random() * H * 0.7 + H * 0.15,
            size: Math.random() * 8 + 6,
            speedX: Math.random() * 0.7 + 0.5,   // धीमी रफ़्तार
            speedY: Math.random() * 0.4 - 0.2,    // धीमा ऊपर-नीचे
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.03, // धीमा घूमना
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 0,
            maxLife: 400 + Math.random() * 200      // लंबा जीवनकाल
        };
    }

    function drawLeaf(leaf) {
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);
        ctx.beginPath();
        ctx.ellipse(0, 0, leaf.size, leaf.size / 2.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = leaf.color;
        ctx.globalAlpha = Math.max(0, 1 - leaf.life / leaf.maxLife);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-leaf.size, 0);
        ctx.lineTo(leaf.size, 0);
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
    }

    function animateLeaves() {
        ctx.clearRect(0, 0, W, H);

        for (let i = leaves.length - 1; i >= 0; i--) {
            const leaf = leaves[i];

            // धीमी गति से आगे बढ़ना + हवा में लहराना
            leaf.x += leaf.speedX * 0.6;
            leaf.y += leaf.speedY * 0.6 + Math.sin(leaf.life * 0.015) * 0.25;
            leaf.rotation += leaf.rotSpeed * 0.6;
            leaf.life++;

            drawLeaf(leaf);

            if (leaf.x > W + 20 || leaf.life > leaf.maxLife) {
                leaves.splice(i, 1);
            }
        }

        requestAnimationFrame(animateLeaves);
    }

    animateLeaves();

    function spawnLeafBurst() {
        const count = 8 + Math.floor(Math.random() * 6);
        for (let i = 0; i < count; i++) {
            setTimeout(function () {
                leaves.push(createLeaf());
            }, i * 140); // पत्ते भी थोड़े अंतराल पर निकलें
        }
    }

    spawnLeafBurst();
    setInterval(spawnLeafBurst, 10000);
}