document.getElementById("homeBtn").addEventListener("click", function () {
    window.location.href = "home.html";
});

document.getElementById("groupBtn").addEventListener("click", function () {
    window.location.href = "group.html";
});

document.getElementById("profileBtn").addEventListener("click", function () {
    window.location.href = "profile.html";
});

const searchInput = document.getElementById("searchInput");
const bottomNav = document.querySelector(".bottom-nav");
const bottomStrip = document.querySelector(".bottom-strip");

function hideBars() {
    bottomNav.style.display = "none";
    bottomStrip.style.display = "none";
}

function showBars() {
    bottomNav.style.display = "flex";
    bottomStrip.style.display = "flex";
}

// जब input पर tap हो (keyboard खुले)
searchInput.addEventListener("focus", hideBars);

// keyboard बंद होने पर
searchInput.addEventListener("blur", function () {
    setTimeout(showBars, 400);
});

// स्क्रीन resize / back button दबाने पर भी वापस दिखाएं
window.addEventListener("resize", function () {
    if (document.activeElement !== searchInput) {
        setTimeout(showBars, 400);
    }
});

// शुरुआत में दिखाएं
showBars();