setTimeout(function () {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

    if (isLoggedIn) {
        window.location.href = "home.html";
    } else {
        window.location.href = "account.html";
    }
}, 2000);