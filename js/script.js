// Initialize DOM elements when page loads
document.addEventListener("DOMContentLoaded", function() {
    initializeDOMElements();
    initializeCanvas();
    bestScore = getSavedBestScore();
    updateDisplay();

    // Event Listeners
    playBtn.addEventListener("click", function(e) {
        e.preventDefault();
        gameActive = true;
        gameOver = false;
        score = 0;
        resetGame();
        showGamePage();
        updateDisplay();
    });

    howPlayBtn.addEventListener("click", function(e) {
        e.preventDefault();
        showHowToPlayPage();
    });

    closeHowPlayBtn.addEventListener("click", function(e) {
        e.preventDefault();
        gameActive = false;
        showHomePage();
    });

    restartBtn.addEventListener("click", function(e) {
        e.preventDefault();
        gameActive = true;
        gameOver = false;
        score = 0;
        resetGame();
        updateDisplay();
    });

    homeBtn.addEventListener("click", function(e) {
        e.preventDefault();
        gameActive = false;
        showHomePage();
    });

    const gameCanvas = document.getElementById("gameCanvas");
    gameCanvas.addEventListener("click", function() {
        if (gameActive && !gameOver) {
            dropBlock();
        }
    });

    window.addEventListener("keydown", function(event) {
        if (gameActive && event.code === "Space") {
            event.preventDefault();
            if (gameOver) {
                // Game is over, restart with space bar
                gameActive = true;
                gameOver = false;
                score = 0;
                resetGame();
                updateDisplay();
            } else {
                // Game is running, drop block
                dropBlock();
            }
        }
    });

    // Start game loop
    showHomePage();
    updateDisplay();
    gameLoop();
});