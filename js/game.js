// Game Constants
const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const BLOCK_HEIGHT = 24;
const START_WIDTH = 140;
const START_SPEED = 2.3;
const MAX_SPEED = 7;

// Game State
let gameActive = false;
let gameOver = false;
let score = 0;
let bestScore = 0;
let blocks = [];
let currentBlock = null;
let direction = 1;
let gameCanvas = null;
let ctx = null;

// Initialize canvas
function initializeCanvas() {
    gameCanvas = document.getElementById("gameCanvas");
    ctx = gameCanvas ? gameCanvas.getContext("2d") : null;
}

// Color generator for blocks
function getBlockColor(index) {
    const hue = 180 + (index * 8) % 180;
    return `hsl(${hue}, 75%, 52%)`;
}

// Calculate tower tilt angle
function getTowerTilt() {
    if (blocks.length <= 1) return 0;
    let totalMoment = 0;
    let totalMass = 0;
    blocks.forEach((block) => {
        const blockCenter = block.x + block.width / 2;
        const centerOfGame = GAME_WIDTH / 2;
        const deviation = blockCenter - centerOfGame;
        totalMoment += deviation * block.width;
        totalMass += block.width;
    });
    const centerOfGravity = totalMass > 0 ? totalMoment / totalMass : 0;
    const tiltAngle = (centerOfGravity / GAME_WIDTH) * 0.1;
    return tiltAngle;
}

// Check if tower is in danger zone
function isDangerZone() {
    if (blocks.length <= 1) return false;
    const tilt = Math.abs(getTowerTilt());
    return tilt > 0.06;
}

// Reset game state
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

// Draw background
function drawBackground() {
    if (!ctx) return;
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

// Draw single block
function drawBlock(block) {
    if (!ctx) return;
    ctx.fillStyle = block.color || "#ff9800";
    ctx.fillRect(block.x, block.y, block.width, block.height);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.strokeRect(block.x, block.y, block.width, block.height);
}

// Draw tower with tilt
function drawTower() {
    if (!ctx) return;
    const tiltAngle = getTowerTilt();
    const isDanger = isDangerZone();

    ctx.save();
    const baseY = GAME_HEIGHT - BLOCK_HEIGHT - 20;
    const rotationCenterX = GAME_WIDTH / 2;
    const rotationCenterY = baseY + BLOCK_HEIGHT / 2;

    ctx.translate(rotationCenterX, rotationCenterY);
    ctx.rotate(tiltAngle);
    ctx.translate(-rotationCenterX, -rotationCenterY);

    if (isDanger) {
        ctx.globalAlpha = 0.15;
        ctx.fillStyle = "#ff5c57";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        ctx.globalAlpha = 1;

        ctx.fillStyle = "#ff5c57";
        ctx.font = "bold 16px Arial";
        ctx.textAlign = "center";
        ctx.fillText("⚠️ DANGER ZONE - UNSTABLE TOWER!", GAME_WIDTH / 2, 50);
        ctx.textAlign = "start";
    }

    blocks.forEach((block, index) => {
        drawBlock({ ...block, color: block.color || getBlockColor(index) });
    });

    ctx.restore();
}

// Update game state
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

// Draw frame
function draw() {
    if (!ctx) return;
    drawBackground();
    drawTower();
    if (currentBlock) {
        drawBlock(currentBlock);
    }

    ctx.fillStyle = "#f4f4f4";
    ctx.font = "18px Arial";
    ctx.fillText(`Score: ${score}`, 14, 14);
    ctx.fillText(`Best: ${bestScore}`, 14, 38);

    if (blocks.length > 3) {
        const tilt = Math.abs(getTowerTilt());
        const stability = Math.max(0, Math.min(1, 1 - (tilt / 0.08)));
        const barWidth = 100;
        const barHeight = 8;
        const barX = GAME_WIDTH - barWidth - 14;
        const barY = 14;

        ctx.strokeStyle = "rgba(255,255,255,0.3)";
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        const healthColor = stability > 0.6 ? "#4caf50" : stability > 0.3 ? "#ff9800" : "#ff5c57";
        ctx.fillStyle = healthColor;
        ctx.fillRect(barX, barY, barWidth * stability, barHeight);
    }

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

// Play brick sound
function playBrickSound() {
    const brickSound = document.getElementById("brickSound");
    if (brickSound) {
        brickSound.currentTime = 0;
        brickSound.play().catch(() => {});
    }
}

// Drop block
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
        trackGameEnd(score);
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
    score += 1;
    playBrickSound();
    updateDisplay();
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
        trackGameEnd(score);
    }
}

// Game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}
