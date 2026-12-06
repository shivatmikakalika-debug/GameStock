
/* GAMESTOCK - COMPLETE PROTOTYPE JAVASCRIPT */

// Sample games for the prototype
const sampleGames = [
    {
        sku: "1001",
        title: "Minecraft",
        platform: "PS5",
        genre: "Adventure",
        price: 29.99,
        quantity: 12,
        shelf: "A-1"
    },
    {
        sku: "1002",
        title: "Call of Duty",
        platform: "Xbox",
        genre: "Action",
        price: 59.99,
        quantity: 5,
        shelf: "B-2"
    },
    {
        sku: "1003",
        title: "Mario Kart 8",
        platform: "Nintendo Switch",
        genre: "Racing",
        price: 49.99,
        quantity: 8,
        shelf: "C-3"
    },
    {
        sku: "1004",
        title: "Zelda: Tears of the Kingdom",
        platform: "Nintendo Switch",
        genre: "Adventure",
        price: 69.99,
        quantity: 3,
        shelf: "C-1"
    }
];

// Get saved games
function getGames() {
    const saved = localStorage.getItem("gamestockGames");

    if (saved !== null) {
        try {
            const games = JSON.parse(saved);
            if (Array.isArray(games)) return games;
        } catch (error) {
            console.error("Unable to read saved games:", error);
        }
    }

    return sampleGames.map(game => ({ ...game }));
}

// Save games
function saveGames(games) {
    localStorage.setItem(
        "gamestockGames",
        JSON.stringify(games)
    );
}

// LOGIN PAGE
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username =
            document.getElementById("username").value.trim();

        const password =
            document.getElementById("password").value;

        const message = document.getElementById("message");

        if (!username || !password) {
            message.style.color = "red";
            message.textContent = "Please enter username and password.";
            return;
        }

        login(username, password).then(function(result) {
            if (result.ok) {
                message.style.color = "green";
                message.textContent = "Login successful! Loading dashboard...";
                window.location.href = "dashboard.html";
            } else {
                message.style.color = "red";
                message.textContent = result.error;
            }
        });
    });
}

// SIGN UP PAGE
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const username = document.getElementById("newUsername").value.trim();
        const password = document.getElementById("newPassword").value;
        const confirm = document.getElementById("confirmPassword").value;
        const message = document.getElementById("message");

        message.style.color = "red";

        if (!fullName || !username || !password) {
            message.textContent = "Please fill in every field.";
            return;
        }

        if (!/^[A-Za-z0-9_.-]{3,20}$/.test(username)) {
            message.textContent =
                "Username must be 3-20 letters, numbers, _ . or -";
            return;
        }

        if (password.length < 6) {
            message.textContent = "Password must be at least 6 characters.";
            return;
        }

        if (password !== confirm) {
            message.textContent = "Passwords do not match.";
            return;
        }

        createAccount(fullName, username, password).then(function(result) {
            if (result.ok) {
                message.style.color = "green";
                message.textContent = "Account created! Loading dashboard...";
                window.location.href = "dashboard.html";
            } else {
                message.textContent = result.error;
            }
        });
    });
}

// ADD / EDIT GAME PAGE
const gameForm = document.getElementById("gameForm");

if (gameForm) {

    const params = new URLSearchParams(window.location.search);
    const editSku = params.get("edit");

    if (editSku) {
        const existingGame = getGames().find(
            game => game.sku === editSku
        );

        if (existingGame) {
            document.getElementById("formTitle").textContent =
                "Edit Game";

            document.getElementById("gameTitle").value =
                existingGame.title;

            document.getElementById("sku").value =
                existingGame.sku;

            document.getElementById("platform").value =
                existingGame.platform;

            document.getElementById("genre").value =
                existingGame.genre;

            document.getElementById("price").value =
                existingGame.price;

            document.getElementById("quantity").value =
                existingGame.quantity;

            document.getElementById("shelf").value =
                existingGame.shelf;

            document.getElementById("developer").value =
                existingGame.developer || "";

            document.getElementById("releaseDate").value =
                existingGame.releaseDate || "";

            document.getElementById("rating").value =
                existingGame.rating || "";

            document.getElementById("description").value =
                existingGame.description || "";
        }
    }

    gameForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const games = getGames();

        const newGame = {
            title: document.getElementById("gameTitle").value.trim(),
            sku: document.getElementById("sku").value.trim(),
            platform: document.getElementById("platform").value,
            genre: document.getElementById("genre").value,
            price: Number(document.getElementById("price").value),
            quantity: Number(document.getElementById("quantity").value),
            shelf: document.getElementById("shelf").value.trim(),
            developer: document.getElementById("developer").value.trim(),
            releaseDate: document.getElementById("releaseDate").value,
            rating: document.getElementById("rating").value,
            description: document.getElementById("description").value.trim()
        };

        const message = document.getElementById("gameMessage");

        if (!newGame.title || !newGame.sku ||
            !newGame.platform || !newGame.genre ||
            !newGame.shelf ||
            !Number.isFinite(newGame.price) ||
            newGame.price < 0 ||
            !Number.isInteger(newGame.quantity) ||
            newGame.quantity < 0) {

            message.style.color = "red";
            message.textContent = "Please enter valid game details.";
            return;
        }

        const duplicate = games.some(game =>
            game.sku === newGame.sku &&
            game.sku !== editSku
        );

        if (duplicate) {
            message.style.color = "red";
            message.textContent = "This SKU already exists!";
            return;
        }

        if (editSku) {
            const index = games.findIndex(
                game => game.sku === editSku
            );

            if (index === -1) {
                message.style.color = "red";
                message.textContent = "Game not found.";
                return;
            }

            newGame.dateAdded = games[index].dateAdded;
            games[index] = newGame;
        } else {
            newGame.dateAdded = new Date().toISOString();
            games.push(newGame);
        }

        try {
            saveGames(games);

            message.style.color = "green";
            message.textContent = editSku
                ? "Game updated successfully!"
                : "Game saved successfully!";

            if (!editSku) {
                gameForm.reset();
            }
        } catch (error) {
            message.style.color = "red";
            message.textContent = "Unable to save game.";
        }
    });
}

// INVENTORY PAGE
const gameTable = document.getElementById("gameTable");

function displayGames(games) {
    if (!gameTable) return;

    const tbody = gameTable.querySelector("tbody");
    tbody.innerHTML = "";

    games.forEach(function(game) {
        const row = document.createElement("tr");

        const values = [
            game.sku,
            game.title,
            game.platform,
            game.genre,
            "$" + Number(game.price).toFixed(2),
            game.quantity,
            game.shelf
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", function() {
            window.location.href =
                "add-game.html?edit=" +
                encodeURIComponent(game.sku);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            if (confirm("Delete " + game.title + "?")) {
                const updatedGames = getGames().filter(
                    item => item.sku !== game.sku
                );

                try {
                    saveGames(updatedGames);
                    filterGames();
                } catch (error) {
                    alert("Unable to delete game.");
                }
            }
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        row.appendChild(actions);

        tbody.appendChild(row);
    });

    const count = document.getElementById("resultCount");

    if (count) {
        count.textContent = games.length + " game(s) displayed";
    }
}

// SEARCH AND FILTER
function filterGames() {
    const search = document.getElementById("searchInput");
    const platform = document.getElementById("platformFilter");
    const stock = document.getElementById("stockFilter");

    if (!search || !platform || !stock) return;

    const searchValue = search.value.trim().toLowerCase();
    const platformValue = platform.value;
    const stockValue = stock.value;

    const filtered = getGames().filter(function(game) {
        const matchesSearch =
            String(game.title).toLowerCase().includes(searchValue) ||
            String(game.sku).toLowerCase().includes(searchValue);

        const matchesPlatform =
            !platformValue || game.platform === platformValue;

        const quantity = Number(game.quantity);

        const matchesStock =
            !stockValue ||
            (stockValue === "in" && quantity > 5) ||
            (stockValue === "low" && quantity >= 1 && quantity <= 5) ||
            (stockValue === "out" && quantity === 0);

        return matchesSearch && matchesPlatform && matchesStock;
    });

    displayGames(filtered);
}

// RESET SEARCH
function resetFilters() {
    document.getElementById("searchInput").value = "";
    document.getElementById("platformFilter").value = "";
    document.getElementById("stockFilter").value = "";

    displayGames(getGames());
}

// Load inventory automatically
if (gameTable) {
    displayGames(getGames());
}
