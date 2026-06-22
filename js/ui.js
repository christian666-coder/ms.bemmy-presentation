// DOM Elements
let homePage = null;
let gamePage = null;
let howToPlayPage = null;
let playBtn = null;
let restartBtn = null;
let homeBtn = null;
let howPlayBtn = null;
let closeHowPlayBtn = null;

// Initialize DOM elements
function initializeDOMElements() {
    homePage = document.getElementById("homePage");
    gamePage = document.getElementById("gamePage");
    howToPlayPage = document.getElementById("howToPlayPage");
    playBtn = document.getElementById("playBtn");
    restartBtn = document.getElementById("restartBtn");
    homeBtn = document.getElementById("homeBtn");
    howPlayBtn = document.getElementById("howPlayBtn");
    closeHowPlayBtn = document.getElementById("closeHowPlayBtn");
}

// Show home page
function showHomePage() {
    homePage.classList.remove("hidden");
    gamePage.classList.add("hidden");
    howToPlayPage.classList.add("hidden");
}

// Show game page
function showGamePage() {
    homePage.classList.add("hidden");
    gamePage.classList.remove("hidden");
    howToPlayPage.classList.add("hidden");
}

// Show how to play page
function showHowToPlayPage() {
    homePage.classList.add("hidden");
    gamePage.classList.add("hidden");
    howToPlayPage.classList.remove("hidden");
}

// Update display
function updateDisplay() {
    document.getElementById("score").textContent = score;
    document.getElementById("bestScore").textContent = bestScore;
    
    // Update best score date
    const timestamp = localStorage.getItem("bestScoreTimestamp");
    const dateElement = document.getElementById("bestScoreDate");
    if (timestamp && dateElement) {
        const date = new Date(parseInt(timestamp));
        const formattedDate = date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        dateElement.textContent = formattedDate;
    }
}
