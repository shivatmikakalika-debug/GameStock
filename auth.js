/* GAMESTOCK - ACCOUNTS & LOGIN
   Loaded in the <head> of every page so protected pages
   redirect before they are shown.

   NOTE: GitHub Pages only hosts static files (no server or
   database), so accounts are stored in this browser's
   localStorage. An account made on one device/browser will
   not exist on another. */

const USERS_KEY = "gamestockUsers";
const SESSION_KEY = "gamestockSession";

function getUsers() {
    try {
        const users = JSON.parse(localStorage.getItem(USERS_KEY));
        return Array.isArray(users) ? users : [];
    } catch (error) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Hash passwords so they are not stored as plain text
async function hashPassword(password) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
        const data = new TextEncoder().encode(password);
        const buffer = await crypto.subtle.digest("SHA-256", data);
        return Array.from(new Uint8Array(buffer))
            .map(b => b.toString(16).padStart(2, "0"))
            .join("");
    }

    // Fallback for browsers without crypto.subtle
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        hash = (hash * 31 + password.charCodeAt(i)) | 0;
    }
    return "fallback-" + hash;
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch (error) {
        return null;
    }
}

function setCurrentUser(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
        username: user.username,
        fullName: user.fullName
    }));
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
}

async function createAccount(fullName, username, password) {
    const users = getUsers();
    const taken = users.some(
        u => u.username.toLowerCase() === username.toLowerCase()
    );

    if (taken) {
        return { ok: false, error: "That username is already taken." };
    }

    const user = {
        fullName: fullName,
        username: username,
        passwordHash: await hashPassword(password),
        created: new Date().toISOString()
    };

    users.push(user);
    saveUsers(users);
    setCurrentUser(user);

    return { ok: true };
}

async function login(username, password) {
    const user = getUsers().find(
        u => u.username.toLowerCase() === username.toLowerCase()
    );

    if (!user || user.passwordHash !== await hashPassword(password)) {
        return { ok: false, error: "Incorrect username or password." };
    }

    setCurrentUser(user);
    return { ok: true };
}

/* Page protection:
   <body data-page="protected"> pages need a login.
   <body data-page="public"> pages (login / sign up) send
   logged-in users straight to the dashboard. */
(function guardPage() {
    const page = document.currentScript &&
        document.currentScript.dataset.page;
    const loggedIn = getCurrentUser() !== null;

    if (page === "protected" && !loggedIn) {
        window.location.replace("index.html");
    } else if (page === "public" && loggedIn) {
        window.location.replace("dashboard.html");
    }
})();

// Fill in the user's name and hook up Logout links
document.addEventListener("DOMContentLoaded", function() {
    const user = getCurrentUser();

    document.querySelectorAll(".current-user").forEach(function(el) {
        if (user) el.textContent = "👤 " + (user.fullName || user.username);
    });

    document.querySelectorAll(".logout-link").forEach(function(link) {
        link.addEventListener("click", function(event) {
            event.preventDefault();
            logout();
        });
    });
});
