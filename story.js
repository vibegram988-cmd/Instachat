const storyBox = document.getElementById("storyBox");
const storyInput = document.getElementById("storyInput");

let scale = 1;
let startX = 0;
let startY = 0;
let translateX = 0;
let translateY = 0;
let isDragging = false;

storyBox.addEventListener("click", function (e) {
    if (e.target !== storyInput && !e.target.classList.contains("preview-media")) {
        storyInput.click();
    }
});

storyInput.addEventListener("change", function () {
    const file = storyInput.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);

    const oldPreview = storyBox.querySelector(".preview-media");
    if (oldPreview) oldPreview.remove();

    scale = 1;
    translateX = 0;
    translateY = 0;

    let el;

    if (file.type.startsWith("image/")) {
        el = document.createElement("img");
        el.src = url;
    } else if (file.type.startsWith("video/")) {
        el = document.createElement("video");
        el.src = url;
        el.controls = true;
        el.autoplay = true;
        el.muted = true;
        el.loop = true;
    } else {
        return;
    }

    el.className = "preview-media";
    storyBox.appendChild(el);

    // ZOOM & DRAG SETUP
    function applyTransform() {
        el.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    }

    // Pinch Zoom (2 fingers)
    let initialDistance = 0;
    let initialScale = 1;

    storyBox.addEventListener("touchstart", function (e) {
        if (e.target !== el) return;

        if (e.touches.length === 2) {
            initialDistance = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            initialScale = scale;
        } else if (e.touches.length === 1) {
            isDragging = true;
            startX = e.touches[0].clientX - translateX;
            startY = e.touches[0].clientY - translateY;
        }
    }, { passive: false });

    storyBox.addEventListener("touchmove", function (e) {
        if (e.target !== el) return;
        e.preventDefault();

        if (e.touches.length === 2) {
            const distance = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            scale = Math.min(Math.max(initialScale * (distance / initialDistance), 1), 5);
            applyTransform();
        } else if (e.touches.length === 1 && isDragging) {
            translateX = e.touches[0].clientX - startX;
            translateY = e.touches[0].clientY - startY;
            applyTransform();
        }
    }, { passive: false });

    storyBox.addEventListener("touchend", function () {
        isDragging = false;
    });

    // Desktop Mouse drag (optional)
    el.addEventListener("mousedown", function (e) {
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
    });

    window.addEventListener("mousemove", function (e) {
        if (!isDragging) return;
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        applyTransform();
    });

    window.addEventListener("mouseup", function () {
        isDragging = false;
    });
});