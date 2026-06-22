// Save best score to localStorage
function saveBestScore(value) {
    localStorage.setItem("bestScore", String(value));
    localStorage.setItem("bestScoreTimestamp", String(new Date().getTime()));
}

// Get best score from localStorage
function getSavedBestScore() {
    const saved = localStorage.getItem("bestScore");
    return saved ? Number(saved) : 0;
}

// Track game statistics
function trackGameEnd(finalScore) {
    // Increment games played
    const gamesPlayed = parseInt(localStorage.getItem("gamesPlayed") || "0") + 1;
    localStorage.setItem("gamesPlayed", String(gamesPlayed));
    
    // Add to total score
    const totalScore = parseInt(localStorage.getItem("totalScore") || "0") + finalScore;
    localStorage.setItem("totalScore", String(totalScore));
}
