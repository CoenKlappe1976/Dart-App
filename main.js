// Game State
const state = {
    screen: 'START', // START, SETUP, GAME, WINNER
    teams: [],
    currentTeamIndex: 0,
    isGameOver: false,
    winner: null,
    currentInput: '', // For numpad
    log: []
};

// Constants
const START_SCORE = 501;

// --- CORE LOGIC ---

function addTeam(name, p1, p2) {
    if (!name || !p1 || !p2) return false;
    state.teams.push({
        name: name,
        players: [p1, p2],
        score: START_SCORE,
        currentPlayerIndex: 0,
        history: []
    });
    render();
    return true;
}

function goToSetup() {
    state.screen = 'SETUP';
    render();
}

function startGame() {
    if (state.teams.length < 1) return; // Need at least 1 team
    state.screen = 'GAME';
    state.currentTeamIndex = 0;
    state.isGameOver = false;
    state.currentInput = '';
    render();
}

function handleInput(value) {
    if (value === 'DEL') {
        state.currentInput = state.currentInput.slice(0, -1);
    } else if (value === 'ENTER') {
        if (state.currentInput === '') return;
        const score = parseInt(state.currentInput, 10);
        submitScore(score);
        state.currentInput = '';
    } else {
        if (state.currentInput.length < 3) { // Max 3 digits (180)
            state.currentInput += value;
        }
    }
    render();
}

function submitScore(score, isDoubleOut = false) {
    const team = state.teams[state.currentTeamIndex];
    const newScore = team.score - score;

    // Validation
    if (score < 0 || score > 180) {
        alert("Ongeldige score (0-180)");
        return;
    }

    // Win Condition (Double Out Check)
    if (newScore === 0) {
        if (!isDoubleOut) {
            // Ask for confirmation
            if (confirm(`Heeft ${team.players[team.currentPlayerIndex]} uitgegooid met een dubbel?`)) {
                submitScore(score, true); // Recursive call with confirmation
            }
            return;
        }
        // Confirmed Win
        team.score = 0;
        state.isGameOver = true;
        state.winner = team.name;
        state.screen = 'WINNER';
        render();
        return;
    }

    // Bust Condition
    if (newScore < 0 || newScore === 1) {
        alert(`BUST! Score ${score} is te hoog.`);
        nextTurn();
        return;
    }

    // Valid Score
    team.score = newScore;
    team.history.push(score);
    nextTurn();
}

function nextTurn() {
    const team = state.teams[state.currentTeamIndex];
    team.currentPlayerIndex = (team.currentPlayerIndex + 1) % 2;
    state.currentTeamIndex = (state.currentTeamIndex + 1) % state.teams.length;
    render();
}

function resetGame() {
    state.teams = [];
    state.screen = 'START';
    state.currentTeamIndex = 0;
    state.isGameOver = false;
    state.winner = null;
    state.currentInput = '';
    render();
}

// --- UI RENDERING ---

function render() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = '';

    if (state.screen === 'START') {
        renderStart(app);
    } else if (state.screen === 'SETUP') {
        renderSetup(app);
    } else if (state.screen === 'GAME') {
        renderGame(app);
    } else if (state.screen === 'WINNER') {
        renderWinner(app);
    }
}

function renderStart(app) {
    app.innerHTML = `
        <div class="start-screen" style="text-align: center; padding: 40px;">
            <h1 style="font-size: 3rem; margin-bottom: 40px;">Dart Score App</h1>
            <p style="font-size: 1.2rem; margin-bottom: 40px; color: #aaa;">Koppel 501 - Double Out</p>
            <button class="btn-primary" style="font-size: 1.5rem; padding: 20px 40px;" onclick="window.handlers.goToSetup()">START</button>
        </div>
    `;
}

function renderSetup(app) {
    app.innerHTML = `
        <h1>Teams Instellen</h1>
        <div class="setup-form">
            <h3>Nieuw Team</h3>
            <input type="text" id="teamName" placeholder="Team Naam (bijv. The Bulls)">
            <input type="text" id="p1Name" placeholder="Speler 1">
            <input type="text" id="p2Name" placeholder="Speler 2">
            <button class="btn-secondary" onclick="window.handlers.addTeam()">Team Toevoegen</button>
        </div>
        
        <div class="team-list">
            <h3>Teams (${state.teams.length})</h3>
            ${state.teams.map(t => `
                <div class="team-item">
                    <span><strong>${t.name}</strong> (${t.players[0]} & ${t.players[1]})</span>
                </div>
            `).join('')}
        </div>

        ${state.teams.length > 0 ? `<button class="btn-primary" style="margin-top: 20px;" onclick="window.handlers.startGame()">Start Wedstrijd</button>` : ''}
    `;
}

function renderGame(app) {
    const activeTeam = state.teams[state.currentTeamIndex];
    const activePlayer = activeTeam.players[activeTeam.currentPlayerIndex];

    app.innerHTML = `
        <div class="game-header">
            <h2>${activeTeam.name}</h2>
            <div class="player-info">Aan de beurt: <strong>${activePlayer}</strong></div>
            <div class="current-score">${activeTeam.score}</div>
            <div class="input-preview" style="font-size: 2rem; color: #888; min-height: 40px;">
                ${state.currentInput || '-'}
            </div>
        </div>

        <div class="numpad">
            <button onclick="window.handlers.input('1')">1</button>
            <button onclick="window.handlers.input('2')">2</button>
            <button onclick="window.handlers.input('3')">3</button>
            <button onclick="window.handlers.input('4')">4</button>
            <button onclick="window.handlers.input('5')">5</button>
            <button onclick="window.handlers.input('6')">6</button>
            <button onclick="window.handlers.input('7')">7</button>
            <button onclick="window.handlers.input('8')">8</button>
            <button onclick="window.handlers.input('9')">9</button>
            <button class="action-btn" onclick="window.handlers.input('DEL')">⌫</button>
            <button onclick="window.handlers.input('0')">0</button>
            <button class="confirm-btn" onclick="window.handlers.input('ENTER')">ENTER</button>
        </div>
        
        <div style="margin-top: 20px; text-align: center; color: #666;">
            Volgend Team: ${state.teams[(state.currentTeamIndex + 1) % state.teams.length].name}
        </div>
    `;
}

function renderWinner(app) {
    app.innerHTML = `
        <div class="winner-screen">
            <h1>WINNAAR!</h1>
            <div class="winner-name">${state.winner}</div>
            <p>Gefeliciteerd!</p>
            <button class="btn-primary" onclick="window.handlers.resetGame()">Nieuwe Wedstrijd</button>
        </div>
    `;
}

// --- EVENT HANDLERS ---
// Attached to window for inline onclicks (simple vanilla approach)
window.handlers = {
    goToSetup: () => goToSetup(),
    addTeam: () => {
        const name = document.getElementById('teamName').value;
        const p1 = document.getElementById('p1Name').value;
        const p2 = document.getElementById('p2Name').value;
        if (addTeam(name, p1, p2)) {
            // Clear inputs handled by re-render or manual clear if we didn't re-render everything
            // Re-render happens in addTeam
        } else {
            alert("Vul alle velden in!");
        }
    },
    startGame: () => startGame(),
    input: (val) => handleInput(val),
    resetGame: () => resetGame()
};

// Initial Render
render();
