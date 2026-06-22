// Storage functions
function getSavedBestScore() {
    const saved = localStorage.getItem("towerBestScore");
    return saved ? Number(saved) : 0;
}

function saveBestScore(value) {
    localStorage.setItem("towerBestScore", String(value));
}

function saveLastPage(page) {
    localStorage.setItem("towerLastPage", page);
}

function getLastPage() {
    const lastPage = localStorage.getItem("towerLastPage");
    if (lastPage === "game") return "game";
    if (lastPage === "how-to-play") return "how-to-play";
    return "home";
}

// UI elements
const homePage = document.getElementById("homePage");
const gamePage = document.getElementById("gamePage");
const howToPlayPage = document.getElementById("howToPlayPage");
const playBtn = document.getElementById("playBtn");
const restartBtn = document.getElementById("restartBtn");
const homeBtn = document.getElementById("homeBtn");
const howPlayBtn = document.getElementById("howPlayBtn");
const closeHowPlayBtn = document.getElementById("closeHowPlayBtn");
const statusText = document.getElementById("statusText");
const scoreText = document.getElementById("score");
const bestScoreText = document.getElementById("bestScore");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Audio element
const brickSound = document.getElementById("brickSound");

function playBrickSound() {
    if (!brickSound) return;
    brickSound.currentTime = 0;
    brickSound.play().catch(e => console.log("Audio play failed:", e));
}

let lastGameOverState = false;

function updateUI({ gameActive, gameOver, score, bestScore }) {
    scoreText.textContent = `Score: ${score}`;
    bestScoreText.textContent = `Best: ${bestScore}`;

    if (gameOver) {
        statusText.textContent = "Game over. Click Restart or press R.";
    } else if (!gameActive) {
        statusText.textContent = "Press Play to enter the game.";
    } else {
        statusText.textContent = "Click or press Space to drop the block.";
    }
}

function showHomePage() {
    homePage.classList.remove("hidden");
    gamePage.classList.add("hidden");
    howToPlayPage.classList.add("hidden");
    saveLastPage("home");
}

function showHowToPlayPage() {
    howToPlayPage.classList.remove("hidden");
    homePage.classList.add("hidden");
    gamePage.classList.add("hidden");
    saveLastPage("how-to-play");
}

function showGamePage() {
    gamePage.classList.remove("hidden");
    homePage.classList.add("hidden");
    saveLastPage("game");
}

// Game constants and variables
const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const BLOCK_HEIGHT = 24;
const START_WIDTH = 140;
const START_SPEED = 2.3;
const MAX_SPEED = 7;

let gameActive = false;
let blocks = [];
let currentBlock = null;
let direction = 1;
let score = 0;
let gameOver = false;
let bestScore = 0;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;
ctx.textBaseline = "top";
ctx.font = "18px Arial";

function setGameActive(value) {
    gameActive = value;
}

function setBestScore(value) {
    bestScore = value;
}

function getGameState() {
    return {
        gameActive,
        gameOver,
        score,
        bestScore
    };
}

function resetGame() {
    blocks = [];
    score = 0;
    gameOver = false;
    direction = 1;

    const startY = GAME_HEIGHT - BLOCK_HEIGHT - 20;
    blocks.push({
        x: (GAME_WIDTH - START_WIDTH) / 2,
        y: startY,
        width: START_WIDTH,
        height: BLOCK_HEIGHT,
        color: "#4caf50"
    });

    currentBlock = {
        x: 0,
        y: startY - BLOCK_HEIGHT,
        width: START_WIDTH,
        height: BLOCK_HEIGHT,
        speed: START_SPEED,
        color: "#ff9800"
    };
}

function getBlockColor(index) {
    const hue = 180 + (index * 8) % 180;
    return `hsl(${hue}, 75%, 52%)`;
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, "#1b2430");
    gradient.addColorStop(1, "#090b11");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let y = 0; y <= GAME_HEIGHT; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(GAME_WIDTH, y);
        ctx.stroke();
    }
}

function drawBlock(block) {
    ctx.fillStyle = block.color || "#ff9800";
    ctx.fillRect(block.x, block.y, block.width, block.height);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.strokeRect(block.x, block.y, block.width, block.height);
}

function drawTower() {
    blocks.forEach((block, index) => drawBlock({ ...block, color: block.color || getBlockColor(index) }));
}

function update() {
    if (!gameActive || gameOver || !currentBlock) return;

    currentBlock.x += currentBlock.speed * direction;
    if (currentBlock.x <= 0) {
        currentBlock.x = 0;
        direction = 1;
    } else if (currentBlock.x + currentBlock.width >= GAME_WIDTH) {
        currentBlock.x = GAME_WIDTH - currentBlock.width;
        direction = -1;
    }
}

function draw() {
    drawBackground();
    drawTower();
    if (currentBlock) {
        drawBlock(currentBlock);
    }

    ctx.fillStyle = "#f4f4f4";
    ctx.font = "18px Arial";
    ctx.fillText(`Score: ${score}`, 14, 14);
    ctx.fillText(`Best: ${bestScore}`, 14, 38);

    if (gameOver) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.fillRect(0, GAME_HEIGHT / 2 - 60, GAME_WIDTH, 120);

        ctx.fillStyle = "#ff5c57";
        ctx.font = "bold 32px Arial";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20);
        ctx.font = "18px Arial";
        ctx.fillStyle = "#fff";
        ctx.fillText("Press Restart or R to try again.", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20);
        ctx.textAlign = "start";
    }
}

function dropBlock() {
    if (gameOver || !currentBlock) return;

    const last = blocks[blocks.length - 1];
    const overlapLeft = Math.max(currentBlock.x, last.x);
    const overlapRight = Math.min(currentBlock.x + currentBlock.width, last.x + last.width);
    const overlap = overlapRight - overlapLeft;

    if (overlap <= 0) {
        gameOver = true;
        bestScore = Math.max(bestScore, score);
        saveBestScore(bestScore);
        return;
    }

    const nextBlock = {
        x: overlapLeft,
        y: last.y - BLOCK_HEIGHT,
        width: overlap,
        height: BLOCK_HEIGHT,
        color: getBlockColor(blocks.length)
    };

    blocks.push(nextBlock);
    playBrickSound();
    score += 1;
    
    currentBlock = {
        x: 0,
        y: nextBlock.y - BLOCK_HEIGHT,
        width: nextBlock.width,
        height: BLOCK_HEIGHT,
        speed: Math.min(MAX_SPEED, currentBlock.speed + 0.18),
        color: "#ff9800"
    };

    if (currentBlock.y < 40) {
        gameOver = true;
        bestScore = Math.max(bestScore, score);
        saveBestScore(bestScore);
    }
}

function restartGame() {
    bestScore = Math.max(bestScore, score, getSavedBestScore());
    saveBestScore(bestScore);
    resetGame();
}

// Main script logic
function refreshUI() {
    updateUI(getGameState());
}

function openGame() {
    setGameActive(true);
    showGamePage();
    resetGame();
    refreshUI();
}

function goHome() {
    setGameActive(false);
    showHomePage();
    refreshUI();
}

playBtn.addEventListener("click", openGame);
restartBtn.addEventListener("click", () => {
    restartGame();
    refreshUI();
});
howPlayBtn.addEventListener("click", showHowToPlayPage);
closeHowPlayBtn.addEventListener("click", showHomePage);
homeBtn.addEventListener("click", goHome);

// Canvas click for dropping blocks
canvas.addEventListener("click", () => {
    if (!getGameState().gameActive && !getGameState().gameOver) {
        openGame();
        return;
    }

    if (getGameState().gameActive && !getGameState().gameOver) {
        dropBlock();
        refreshUI();
    } else if (getGameState().gameOver) {
        restartGame();
        refreshUI();
    }
});

window.addEventListener("keydown", (event) => {
    if (!getGameState().gameActive && (event.code === "Space" || event.code === "Enter")) {
        event.preventDefault();
        openGame();
        return;
    }

    if (getGameState().gameActive && (event.code === "Space" || event.code === "Enter")) {
        event.preventDefault();
        if (getGameState().gameOver) {
            restartGame();
            refreshUI();
        } else {
            dropBlock();
            refreshUI();
        }
    }

    if (event.key.toLowerCase() === "r") {
        restartGame();
        refreshUI();
    }
});

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

setBestScore(getSavedBestScore());

// Always start on home page
goHome();

gameLoop();
