const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

// Supabase client
const supabaseUrl = "https://dwoucbjweioeqmbuuwib.supabase.co";
const supabaseKey = "sb_publishable_wfx6PGi0GpAEMwA7dGvdqw_O38uYJZ9";
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// Tab switching
loginTab.addEventListener("click", function () {
    loginTab.classList.add("active");
    signupTab.classList.remove("active");
    loginForm.classList.add("active");
    signupForm.classList.remove("active");
});

signupTab.addEventListener("click", function () {
    signupTab.classList.add("active");
    loginTab.classList.remove("active");
    signupForm.classList.add("active");
    loginForm.classList.remove("active");
});

// SIGN UP (Supabase)
document.getElementById("signupBtn").addEventListener("click", async function () {
    const gmail = document.getElementById("signupGmail").value.trim();
    const name = document.getElementById("signupName").value.trim();
    const username = document.getElementById("signupUsername").value.trim();
    const password = document.getElementById("signupPassword").value.trim();

    if (!gmail || !name || !username || !password) {
        alert("कृपया सभी फ़ील्ड भरें");
        return;
    }

    try {
        // 1. Supabase Auth में अकाउंट बनाएँ
        const { data, error } = await supabaseClient.auth.signUp({
            email: gmail,
            password: password
        });

        if (error) {
            alert("Sign Up error: " + error.message);
            return;
        }

        const userId = data.user.id;

        // 2. profiles टेबल में name और username सेव करें
        const { error: profileError } = await supabaseClient
            .from("profiles")
            .insert({
                id: userId,
                name: name,
                username: username,
                email: gmail
            });

        if (profileError) {
            alert("Profile save error: " + profileError.message);
            return;
        }

        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("user", JSON.stringify({ name, username, gmail }));
        window.location.href = "home.html";

    } catch (err) {
        alert("कुछ गलत हो गया: " + err.message);
    }
});

// LOGIN (Supabase — username से email ढूंढकर लॉगिन)
document.getElementById("loginBtn").addEventListener("click", async function () {
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    if (!username || !password) {
        alert("कृपया सभी फ़ील्ड भरें");
        return;
    }

    try {
        // 1. username से profile ढूंढें
        const { data: profile, error: profileError } = await supabaseClient
            .from("profiles")
            .select("*")
            .eq("username", username)
            .single();

        if (profileError || !profile) {
            alert("यह username मौजूद नहीं है");
            return;
        }

        // 2. उस profile के email + password से लॉगिन करें
        const { error } = await supabaseClient.auth.signInWithPassword({
            email: profile.email,
            password: password
        });

        if (error) {
            alert("गलत password");
            return;
        }

        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("user", JSON.stringify({ name: profile.name, username: profile.username, gmail: profile.email }));
        window.location.href = "home.html";

    } catch (err) {
        alert("कुछ गलत हो गया: " + err.message);
    }
});