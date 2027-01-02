// ================= NAVIGATION =================
document.getElementById("homeBtn").addEventListener("click", function () {
    window.location.href = "home.html";
});

document.getElementById("groupBtn").addEventListener("click", function () {
    window.location.href = "group.html";
});

document.getElementById("profileBtn").addEventListener("click", function () {
    window.location.href = "profile.html";
});

// ================= PLUS BUTTON =================
const navPlusBtn = document.getElementById("navPlusBtn");
if (navPlusBtn) {
    navPlusBtn.addEventListener("click", function () {
        window.location.href = "plus.html";
    });
}

// ================= SEARCH INPUT & KEYBOARD HANDLING =================
const searchInput = document.getElementById("searchInput");
const bottomNav = document.querySelector(".bottom-nav");
const bottomStrip = document.querySelector(".bottom-strip");

function hideBars() {
    if (bottomNav) bottomNav.style.display = "none";
    if (bottomStrip) bottomStrip.style.display = "none";
}

function showBars() {
    if (bottomNav) bottomNav.style.display = "flex";
    if (bottomStrip) bottomStrip.style.display = "flex";
}

if (searchInput) {
    searchInput.addEventListener("focus", hideBars);

    searchInput.addEventListener("blur", function () {
        setTimeout(showBars, 400);
    });
}

window.addEventListener("resize", function () {
    if (document.activeElement !== searchInput) {
        setTimeout(showBars, 400);
    }
});

showBars();