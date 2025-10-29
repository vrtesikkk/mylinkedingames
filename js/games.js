// JavaScript file for LinkedIn Games Clone
// This file contains all the game logic and functionality

// Global variables to track game state
let currentGame = null;        // Stores the current active game type
let gameScore = 0;            // Tracks the player's score
let gameTimer = null;         // Timer for tracking game duration

// Game state objects for each game type
let sudokuState = {
    grid: [],                 // 4x4 grid for mini sudoku
    solution: [],            // The correct solution
    difficulty: 'easy'       // Game difficulty level
};

let zipZipState = {
    grid: [],                // 5x5 grid for path finding
    startPos: null,          // Starting position
    endPos: null,            // Ending position
    currentPath: [],         // Current path being built
    isComplete: false        // Whether the path is complete
};

let tangoState = {
    grid: [],                // 3x3 grid for pattern matching
    targetPattern: [],       // The pattern to match
    currentPattern: [],      // Current player's pattern
    level: 1                 // Current level
};

// Wordle game state
let wordleState = {
    targetWord: '',          // The secret target word (uppercase)
    guesses: [],             // Array of strings for submitted guesses
    currentGuess: '',        // Current row being typed
    maxGuesses: 6,           // Standard Wordle tries
    wordLength: 5,           // Standard Wordle length
    wordList: [              // Small inline list; replace/expand as desired
        'ABOUT','OTHER','WHICH','THEIR','THERE','FIRST','WOULD','THESE','CLICK','RIGHT',
        'COULD','THINK','WORLD','UNDER','SMILE','HAPPY','QUIET','BRAVE','SMART','LEARN',
        'GUESS','WORDS','PLANT','BREAD','CHAIR','MOUSE','LIGHT','SOUND','STYLE','EMAIL'
    ],
    keyboardStatus: {},      // Map letter -> 'correct' | 'present' | 'absent'
};

// Pinpoint game state
let pinpointState = {
    puzzles: [
        {
            answer: 'NETWORKING',
            clues: [
                'You do it to build your career.',
                'It often happens at conferences or meetups.',
                'LinkedIn is a popular place for this.',
                'It’s about relationships, not transactions.',
                'Informational interviews can help with it.'
            ]
        },
        {
            answer: 'RESUME',
            clues: [
                'Often one or two pages long.',
                'Tailored to the job description.',
                'Quantifies achievements with metrics.',
                'Includes experience and education.',
                'Another word is CV (in some regions).'
            ]
        },
        {
            answer: 'MENTOR',
            clues: [
                'Supports growth and development.',
                'Shares lessons from experience.',
                'May meet with you regularly.',
                'You might seek one inside your company.',
                'The counterpart is a mentee.'
            ]
        },
        {
            answer: 'ONBOARDING',
            clues: [
                'Happens after accepting an offer.',
                'Often includes IT setup and paperwork.',
                'Introduces culture and processes.',
                'Buddy programs can be part of it.',
                'Ends when you’re ramped up.'
            ]
        }
    ],
    currentIndex: 0,
    revealed: 1,
    isComplete: false,
    lastResult: null // 'win' | 'lose'
};

// DOM elements (cached for performance)
const elements = {
    homeSection: null,       // Will store reference to home section
    gamesSection: null,      // Will store reference to games section
    gameArea: null,          // Will store reference to game area
    gameContent: null,       // Will store reference to game content div
    gameTitle: null,         // Will store reference to game title
    scoreDisplay: null       // Will store reference to score display
};

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', function() {
    // This event fires when the HTML document has been completely loaded
    console.log('LinkedIn Games Clone loaded successfully!');
    
    // Cache DOM elements for better performance
    cacheElements();
    
    // Initialize view based on URL hash
    handleRoute();
    
    // Add event listeners for navigation
    setupNavigation();

    // Handle browser navigation (back/forward)
    window.addEventListener('popstate', handleRoute);
    window.addEventListener('hashchange', handleRoute);

    // Initialize theme toggle and apply saved/system preference
    toggleDarkMode();
});

// Cache frequently used DOM elements
function cacheElements() {
    // Store references to DOM elements to avoid repeated queries
    elements.homeSection = document.getElementById('home');
    elements.gamesSection = document.getElementById('games');
    elements.gameArea = document.getElementById('game-area');
    elements.gameContent = document.getElementById('game-content');
    elements.gameTitle = document.getElementById('current-game-title');
    elements.scoreDisplay = document.getElementById('score');
}

// Handle current route based on URL hash
function handleRoute() {
    const hash = window.location.hash.replace('#', '') || 'home';
    if (hash === 'games') {
        showGames();
    } else {
        showHome();
    }
}
function toggleDarkMode() {
    const THEME_KEY = 'simplegames-theme';
    const root = document.documentElement;
    const btn = document.getElementById('themeToggle');
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem(THEME_KEY);
    const initialDark = saved ? saved === 'dark' : isDark;
    const setIcon = () => {
        if (btn) btn.textContent = root.classList.contains('dark') ? '🌞' : '🌙';
    };
    // Apply initial theme state before setting icon
    root.classList.toggle('dark', initialDark);
    setIcon();

    if (btn) {
        btn.addEventListener('click', () => {
            const enabled = !root.classList.contains('dark');
            root.classList.toggle('dark', enabled);
            localStorage.setItem(THEME_KEY, enabled ? 'dark' : 'light');
            setIcon();
        });
    }
}


// Setup navigation event listeners
function setupNavigation() {
    // Add click event listeners to navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        // forEach loops through each navigation link
        link.addEventListener('click', function(e) {
            // Prevent default link behavior
            e.preventDefault();

            // Get the target section from the href attribute
            const target = this.getAttribute('href').substring(1);
            
            // Update active navigation state
            updateActiveNav(this);
            
            // Show the appropriate section
            if (target === 'home') {
                showHome();
            } else if (target === 'games') {
                showGames();
            }

            // Push new state to history with hash for proper back behavior
            if (target === 'home' || target === 'games') {
                if (window.location.hash !== `#${target}`) {
                    history.pushState({ section: target }, '', `#${target}`);
                }
            }
        });
    });
}

// Update active navigation state
function updateActiveNav(activeLink) {
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Add active class to clicked link
    activeLink.classList.add('active');
}

// Show home section
function showHome() {
    // Hide other sections
    hideAllSections();
    
    // Show home section
    if (elements.homeSection) {
        elements.homeSection.style.display = 'block';
    }
    
    // Reset game state
    resetGameState();

    // Keep URL in sync
    if (window.location.hash !== '#home') {
        history.pushState({ section: 'home' }, '', '#home');
    }
}

// Show games section
function showGames() {
    // Hide other sections
    hideAllSections();
    
    // Show games section
    if (elements.gamesSection) {
        elements.gamesSection.style.display = 'block';
    }

    // Keep URL in sync
    if (window.location.hash !== '#games') {
        history.pushState({ section: 'games' }, '', '#games');
    }
}

// Hide all main sections
function hideAllSections() {
    // Hide home section
    if (elements.homeSection) {
        elements.homeSection.style.display = 'none';
    }
    
    // Hide games section
    if (elements.gamesSection) {
        elements.gamesSection.style.display = 'none';
    }
    
    // Hide game area
    if (elements.gameArea) {
        elements.gameArea.style.display = 'none';
    }
}

// Start a specific game
function startGame(gameType) {
    // Set current game type
    currentGame = gameType;
    
    // Reset score
    gameScore = 0;
    updateScore();
    
    // Hide other sections and show game area
    hideAllSections();
    if (elements.gameArea) {
        elements.gameArea.style.display = 'block';
    }
    
    // Initialize the specific game
    switch(gameType) {
        case 'sudoku':
            initSudoku();
            break;
        case 'zipzip':
            initZipZip();
            break;
        case 'tango':
            initTango();
            break;
        case 'wordle':
            initWordle();
            break;
        case 'pinpoint':
            initPinpoint();
            break;
        case 'snake':
            initSnake();
            break;
        case 'numberrecall':
            initNumberRecall();
            break;
        default:
            console.error('Unknown game type:', gameType);
    }
    
    // Start game timer
    startTimer();
    
    // Show welcome notification
    showNotification('Game Started!', `Welcome to ${gameType.charAt(0).toUpperCase() + gameType.slice(1)}!`, 'info', 3000);
}

// Initialize Mini Sudoku game
function initSudoku() {
    // Set game title
    if (elements.gameTitle) {
        elements.gameTitle.textContent = 'Mini Sudoku';
    }
    
    // Create 4x4 sudoku grid
    const grid = createSudokuGrid();
    
    // Generate a solvable puzzle
    generateSudokuPuzzle(grid);
    
    // Store the solution before removing numbers
    sudokuState.solution = grid.map(row => [...row]); // Deep copy
    
    // Remove some numbers to create the puzzle
    createSudokuPuzzle(grid);
    
    // Store the puzzle
    sudokuState.grid = grid;
    
    // Render the game
    renderSudoku();
}

// Create empty 4x4 sudoku grid
function createSudokuGrid() {
    // Create a 4x4 grid filled with zeros
    const grid = [];
    for (let i = 0; i < 4; i++) {
        // Create a new row
        const row = [];
        for (let j = 0; j < 4; j++) {
            // Fill with zeros (empty cells)
            row.push(0);
        }
        grid.push(row);
    }
    return grid;
}

// Generate a valid sudoku solution
function generateSudokuPuzzle(grid) {
    // Fill the grid with a valid sudoku solution
    const numbers = [1, 2, 3, 4];
    
    // Fill first row with shuffled numbers
    const shuffled = [...numbers].sort(() => Math.random() - 0.5);
    for (let i = 0; i < 4; i++) {
        grid[0][i] = shuffled[i];
    }
    
    // Fill remaining cells using backtracking
    solveSudoku(grid);
}

// Solve sudoku using backtracking algorithm
function solveSudoku(grid) {
    // Find empty cell
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            if (grid[row][col] === 0) {
                // Try numbers 1-4
                for (let num = 1; num <= 4; num++) {
                    if (isValidSudokuMove(grid, row, col, num)) {
                        // Place number
                        grid[row][col] = num;
                        
                        // Recursively solve
                        if (solveSudoku(grid)) {
                            return true;
                        }
                        
                        // Backtrack if solution not found
                        grid[row][col] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true; // Grid is complete
}

// Check if a number can be placed in a sudoku cell
function isValidSudokuMove(grid, row, col, num) {
    // Check row
    for (let x = 0; x < 4; x++) {
        if (grid[row][x] === num) {
            return false;
        }
    }
    
    // Check column
    for (let x = 0; x < 4; x++) {
        if (grid[x][col] === num) {
            return false;
        }
    }
    
    // Check 2x2 box
    const startRow = Math.floor(row / 2) * 2;
    const startCol = Math.floor(col / 2) * 2;
    
    for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
            if (grid[startRow + i][startCol + j] === num) {
                return false;
            }
        }
    }
    
    return true;
}

// Create puzzle by removing some numbers
function createSudokuPuzzle(grid) {
    // Remove numbers to create puzzle (keep about 8-10 numbers)
    const cellsToRemove = 6; // Remove 6 cells from 16 total
    let removed = 0;
    
    while (removed < cellsToRemove) {
        const row = Math.floor(Math.random() * 4);
        const col = Math.floor(Math.random() * 4);
        
        if (grid[row][col] !== 0) {
            grid[row][col] = 0;
            removed++;
        }
    }
}

// Render sudoku game interface
function renderSudoku() {
    if (!elements.gameContent) return;
    
    // Create sudoku grid HTML
    let html = '<div class="sudoku-grid">';
    
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const value = sudokuState.grid[row][col];
            const isGiven = value !== 0; // Numbers that are pre-filled
            
            html += `<input type="number" 
                           class="sudoku-cell" 
                           data-row="${row}" 
                           data-col="${col}"
                           value="${value || ''}"
                           min="1" 
                           max="4"
                           ${isGiven ? 'readonly' : ''}
                           onchange="updateSudokuCell(${row}, ${col}, this.value)">`;
        }
    }
    
    html += '</div>';
    
    // Add game instructions
    html += '<div class="game-instructions">';
    html += '<h3>How to Play:</h3>';
    html += '<p>Fill in the empty cells so that each row, column, and 2x2 box contains the numbers 1-4 exactly once.</p>';
    html += '</div>';
    
    elements.gameContent.innerHTML = html;
}

// Update sudoku cell value
function updateSudokuCell(row, col, value) {
    // Convert value to number
    const num = parseInt(value);
    
    // Validate input
    if (isNaN(num) || num < 1 || num > 4) {
        // Clear invalid input
        sudokuState.grid[row][col] = 0;
        return;
    }
    
    // Update grid
    sudokuState.grid[row][col] = num;
    
    // Check if move is valid
    if (!isValidSudokuMove(sudokuState.grid, row, col, num)) {
        // Highlight invalid cell
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        if (cell) {
            cell.style.backgroundColor = '#ffebee';
            cell.style.border = '2px solid #dc3545';
            setTimeout(() => {
                cell.style.backgroundColor = '';
                cell.style.border = '';
            }, 1500);
        }
        // Show error notification
        showNotification('Invalid Number', 'This number conflicts with existing numbers in the row, column, or box!', 'error');
        return;
    }
    
    // Check if puzzle is complete
    if (isSudokuComplete()) {
        gameScore += 100;
        updateScore();
        showNotification('Great Job!', 'You completed the Sudoku puzzle!', 'success');
        setTimeout(() => {
            showGameComplete('Sudoku');
        }, 1000);
    } else {
        // Show success notification for valid move
        showNotification('Good Move!', 'That number fits perfectly!', 'success', 2000);
    }
}

// Check if sudoku is complete and correct
function isSudokuComplete() {
    // Check if all cells are filled
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            if (sudokuState.grid[row][col] === 0) {
                return false;
            }
        }
    }
    
    // Check if solution matches
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            if (sudokuState.grid[row][col] !== sudokuState.solution[row][col]) {
                return false;
            }
        }
    }
    
    return true;
}

// Initialize Zip Zip game
function initZipZip() {
    // Set game title
    if (elements.gameTitle) {
        elements.gameTitle.textContent = 'Zip Zip';
    }
    
    // Create 5x5 grid
    const grid = createZipZipGrid();
    
    // Set start position (always top-left)
    zipZipState.startPos = { row: 0, col: 0 };
    
    // Generate random end position (not the same as start)
    let endPos;
    do {
        endPos = {
            row: Math.floor(Math.random() * 5), // Random row 0-4
            col: Math.floor(Math.random() * 5)  // Random column 0-4
        };
    } while (endPos.row === zipZipState.startPos.row && endPos.col === zipZipState.startPos.col);
    
    zipZipState.endPos = endPos;
    zipZipState.currentPath = [zipZipState.startPos];
    zipZipState.isComplete = false;
    
    // Store grid
    zipZipState.grid = grid;
    
    // Render the game
    renderZipZip();
}

// Create Zip Zip grid
function createZipZipGrid() {
    // Create a 5x5 grid
    const grid = [];
    for (let i = 0; i < 5; i++) {
        const row = [];
        for (let j = 0; j < 5; j++) {
            row.push({ visited: false, isPath: false });
        }
        grid.push(row);
    }
    return grid;
}

// Render Zip Zip game interface
function renderZipZip() {
    if (!elements.gameContent) return;
    
    // Create grid HTML
    let html = '<div class="zipzip-grid">';
    
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            const cell = zipZipState.grid[row][col];
            let className = 'zipzip-cell';
            
            // Add appropriate classes
            if (row === zipZipState.startPos.row && col === zipZipState.startPos.col) {
                className += ' start';
            } else if (row === zipZipState.endPos.row && col === zipZipState.endPos.col) {
                className += ' end';
            } else if (cell.isPath) {
                className += ' connected';
            }
            
            html += `<div class="${className}" 
                          data-row="${row}" 
                          data-col="${col}"
                          onclick="handleZipZipClick(${row}, ${col})">
                     </div>`;
        }
    }
    
    html += '</div>';
    
    // Add instructions
    html += '<div class="game-instructions">';
    html += '<h3>How to Play:</h3>';
    html += '<p>Create a path from the green start to the red end by clicking adjacent cells.</p>';
    html += '</div>';
    
    elements.gameContent.innerHTML = html;
}

// Handle Zip Zip cell click
function handleZipZipClick(row, col) {
    // Don't allow clicking start position
    if (row === zipZipState.startPos.row && col === zipZipState.startPos.col) {
        return;
    }
    
    // Check if cell is adjacent to current path
    const lastPos = zipZipState.currentPath[zipZipState.currentPath.length - 1];
    const isAdjacent = Math.abs(row - lastPos.row) + Math.abs(col - lastPos.col) === 1;
    
    if (!isAdjacent) {
        // Show error notification
        showNotification('Invalid Move', 'Click an adjacent cell to continue the path!', 'error');
        return;
    }
    
    // Add to path
    zipZipState.currentPath.push({ row, col });
    zipZipState.grid[row][col].isPath = true;
    
    // Check if reached end
    if (row === zipZipState.endPos.row && col === zipZipState.endPos.col) {
        zipZipState.isComplete = true;
        gameScore += 50;
        updateScore();
        
        setTimeout(() => {
            showGameComplete('Zip Zip');
        }, 1000);
    } else {
        // Update score for each step
        gameScore += 5;
        updateScore();
    }
    
    // Re-render the game
    renderZipZip();
}

// Initialize Tango Tango game
function initTango() {
    // Set game title
    if (elements.gameTitle) {
        elements.gameTitle.textContent = 'Tango Tango';
    }
    
    // Create 3x3 grid
    const grid = createTangoGrid();
    
    // Generate target pattern
    const targetPattern = generateTangoPattern();
    
    // Initialize state
    tangoState.grid = grid;
    tangoState.targetPattern = targetPattern;
    tangoState.currentPattern = [];
    tangoState.level = 1;
    
    // Render the game
    renderTango();
}

// Create Tango grid
function createTangoGrid() {
    const grid = [];
    for (let i = 0; i < 3; i++) {
        const row = [];
        for (let j = 0; j < 3; j++) {
            row.push({ active: false, symbol: '🎵' });
        }
        grid.push(row);
    }
    return grid;
}

// Generate target pattern for Tango
function generateTangoPattern() {
    // Create a simple pattern (3-4 cells)
    const pattern = [];
    const numCells = 3 + Math.floor(Math.random() * 2); // 3 or 4 cells
    
    for (let i = 0; i < numCells; i++) {
        const row = Math.floor(Math.random() * 3);
        const col = Math.floor(Math.random() * 3);
        
        // Avoid duplicates
        if (!pattern.some(p => p.row === row && p.col === col)) {
            pattern.push({ row, col });
        } else {
            i--; // Try again
        }
    }
    
    return pattern;
}

// Render Tango game interface
function renderTango() {
    if (!elements.gameContent) return;
    
    // Create grid HTML
    let html = '<div class="tango-grid">';
    
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            const cell = tangoState.grid[row][col];
            let className = 'tango-cell';
            
            if (cell.active) {
                className += ' active';
            }
            
            html += `<div class="${className}" 
                          data-row="${row}" 
                          data-col="${col}"
                          onclick="handleTangoClick(${row}, ${col})">
                     ${cell.symbol}
                     </div>`;
        }
    }
    
    html += '</div>';
    
    // Add pattern display
    html += '<div class="pattern-display">';
    html += '<h3>Target Pattern:</h3>';
    html += '<div class="pattern-preview">';
    
    // Show target pattern
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            const isTarget = tangoState.targetPattern.some(p => p.row === i && p.col === j);
            const className = isTarget ? 'pattern-cell active' : 'pattern-cell';
            html += `<div class="${className}">${isTarget ? '🎵' : ''}</div>`;
        }
    }
    
    html += '</div></div>';
    
    // Add instructions
    html += '<div class="game-instructions">';
    html += '<h3>How to Play:</h3>';
    html += '<p>Click cells to match the target pattern shown above.</p>';
    html += '</div>';
    
    elements.gameContent.innerHTML = html;
}

// Handle Tango cell click
function handleTangoClick(row, col) {
    const cell = tangoState.grid[row][col];
    
    // Toggle cell state
    cell.active = !cell.active;
    
    // Update current pattern
    if (cell.active) {
        tangoState.currentPattern.push({ row, col });
    } else {
        tangoState.currentPattern = tangoState.currentPattern.filter(
            p => !(p.row === row && p.col === col)
        );
    }
    
    // Check if pattern matches
    if (isTangoPatternComplete()) {
        gameScore += 75;
        updateScore();
        showNotification('Pattern Matched!', 'You successfully recreated the target pattern!', 'success');
        setTimeout(() => {
            showGameComplete('Tango Tango');
        }, 1000);
    } else {
        // Show feedback for pattern progress
        const progress = tangoState.currentPattern.length;
        const target = tangoState.targetPattern.length;
        if (progress < target) {
            showNotification('Keep Going!', `${progress}/${target} cells selected`, 'info', 2000);
        } else if (progress > target) {
            showNotification('Too Many!', 'You have selected too many cells', 'warning');
        }
    }
    
    // Re-render the game
    renderTango();
}

// Check if Tango pattern is complete
function isTangoPatternComplete() {
    if (tangoState.currentPattern.length !== tangoState.targetPattern.length) {
        return false;
    }
    
    // Check if all target positions are active
    return tangoState.targetPattern.every(target => 
        tangoState.currentPattern.some(current => 
            current.row === target.row && current.col === target.col
        )
    );
}

// Update score display
function updateScore() {
    if (elements.scoreDisplay) {
        elements.scoreDisplay.textContent = gameScore;
    }
}

// Start game timer
function startTimer() {
    // Clear existing timer
    if (gameTimer) {
        clearInterval(gameTimer);
    }
    
    // Start new timer (updates every second)
    gameTimer = setInterval(() => {
        // Timer logic could be added here
        // For now, we'll just track that the timer is running
    }, 1000);
}

// Stop game timer
function stopTimer() {
    if (gameTimer) {
        clearInterval(gameTimer);
        gameTimer = null;
    }
}

// Show game complete message
function showGameComplete(gameName) {
    // Stop timer
    stopTimer();
    
    // Add bonus points for completion
    gameScore += 25;
    updateScore();
    
    // Show completion modal
    showModal({
        title: '🎉 Congratulations!',
        message: `You completed ${gameName}!`,
        details: `Final Score: ${gameScore} points`,
        type: 'success',
        buttons: [
            {
                text: 'Play Again',
                action: () => {
                    closeModal();
                    resetGame();
                },
                primary: true
            },
            {
                text: 'Back to Games',
                action: () => {
                    closeModal();
                    backToGames();
                }
            }
        ]
    });
}

// Show notification message
function showNotification(title, message, type = 'info', duration = 4000) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Get appropriate icon for type
    const icons = {
        success: '✅',
        warning: '⚠️',
        error: '❌',
        info: 'ℹ️'
    };
    
    // Create notification HTML
    notification.innerHTML = `
        <div class="notification-icon">${icons[type] || icons.info}</div>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
        <button class="notification-close" onclick="closeNotification(this)">×</button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Auto-remove after duration
    setTimeout(() => {
        closeNotification(notification.querySelector('.notification-close'));
    }, duration);
}

// Close notification
function closeNotification(closeButton) {
    const notification = closeButton.closest('.notification');
    if (notification) {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
}

// Show modal dialog
function showModal(options) {
    // Create modal overlay
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    modalOverlay.id = 'game-modal';
    
    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.className = 'modal-content';
    
    // Create modal HTML
    let buttonsHtml = '';
    if (options.buttons && options.buttons.length > 0) {
        buttonsHtml = '<div class="modal-footer">';
        options.buttons.forEach(button => {
            const buttonClass = button.primary ? 'control-btn' : 'control-btn';
            const buttonStyle = button.primary ? 'background: var(--gradient-primary);' : 'background: var(--secondary-color); color: var(--text-color);';
            buttonsHtml += `<button class="${buttonClass}" onclick="handleModalButton(this)" style="${buttonStyle}">${button.text}</button>`;
        });
        buttonsHtml += '</div>';
    }
    
    modalContent.innerHTML = `
        <div class="modal-header">
            <h2 class="modal-title">${options.title || 'Notification'}</h2>
            <button class="modal-close" onclick="closeModal()">×</button>
        </div>
        <div class="modal-body">
            <p style="font-size: 1.1rem; margin-bottom: 1rem;">${options.message || ''}</p>
            ${options.details ? `<p style="color: var(--text-light); font-size: 0.9rem;">${options.details}</p>` : ''}
        </div>
        ${buttonsHtml}
    `;
    
    modalOverlay.appendChild(modalContent);
    
    // Add to page
    document.body.appendChild(modalOverlay);
    
    // Store button actions
    if (options.buttons) {
        options.buttons.forEach((button, index) => {
            const buttonElement = modalContent.querySelectorAll('.control-btn')[index];
            if (buttonElement) {
                buttonElement.dataset.action = index;
                window.modalActions = window.modalActions || [];
                window.modalActions[index] = button.action;
            }
        });
    }
    
    // Show modal with animation
    setTimeout(() => {
        modalOverlay.classList.add('active');
    }, 100);
    
    // Close on overlay click
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            closeModal();
        }
    });
    
    // Close on Escape key
    const handleEscape = (e) => {
        if (e.key === 'Escape') {
            closeModal();
            document.removeEventListener('keydown', handleEscape);
        }
    };
    document.addEventListener('keydown', handleEscape);
}

// Handle modal button clicks
function handleModalButton(button) {
    const actionIndex = parseInt(button.dataset.action);
    if (window.modalActions && window.modalActions[actionIndex]) {
        window.modalActions[actionIndex]();
    }
    closeModal();
}

// Close modal
function closeModal() {
    const modal = document.getElementById('game-modal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    }
    // Clear modal actions
    window.modalActions = [];
}

// Reset current game
function resetGame() {
    if (currentGame) {
        // Reset game state
        switch(currentGame) {
            case 'sudoku':
                initSudoku();
                break;
            case 'zipzip':
                initZipZip();
                break;
            case 'tango':
                initTango();
                break;
            case 'wordle':
                initWordle();
                break;
            case 'pinpoint':
                initPinpoint();
                break;
            case 'snake':
                initSnake();
                break;
            case 'numberrecall':
                initNumberRecall();
                break;
        }
        
        // Reset score
        gameScore = 0;
        updateScore();
        
        // Restart timer
        startTimer();
    }
}

// Go back to games selection
function backToGames() {
    // Stop timer
    stopTimer();
    
    // Reset game state
    resetGameState();
    
    // Show games section
    showGames();
}

// Reset all game state
function resetGameState() {
    currentGame = null;
    gameScore = 0;
    updateScore();
    stopTimer();
    
    // Reset individual game states
    sudokuState = { grid: [], solution: [], difficulty: 'easy' };
    zipZipState = { grid: [], startPos: null, endPos: null, currentPath: [], isComplete: false };
    tangoState = { grid: [], targetPattern: [], currentPattern: [], level: 1 };
    wordleState = { 
        targetWord: '', guesses: [], currentGuess: '', maxGuesses: 6, wordLength: 5,
        wordList: [
            'ABOUT','OTHER','WHICH','THEIR','THERE','FIRST','WOULD','THESE','CLICK','RIGHT',
            'COULD','THINK','WORLD','UNDER','SMILE','HAPPY','QUIET','BRAVE','SMART','LEARN',
            'GUESS','WORDS','PLANT','BREAD','CHAIR','MOUSE','LIGHT','SOUND','STYLE','EMAIL'
        ],
        keyboardStatus: {}
    };
    pinpointState = {
        puzzles: pinpointState.puzzles,
        currentIndex: 0,
        revealed: 1,
        isComplete: false,
        lastResult: null
    };
}

// =============================
// Wordle: Initialization & UI
// =============================
function initWordle() {
    if (elements.gameTitle) {
        elements.gameTitle.textContent = 'Wordle';
    }

    // Choose a random target word
    const index = Math.floor(Math.random() * wordleState.wordList.length);
    wordleState.targetWord = wordleState.wordList[index].toUpperCase();
    wordleState.guesses = [];
    wordleState.currentGuess = '';
    wordleState.keyboardStatus = {};

    renderWordle();

    // Attach key handler once per initialization; removed implicitly when not current game
    if (!window._wordleKeyHandler) {
        window._wordleKeyHandler = (e) => {
            if (currentGame !== 'wordle') return;
            const key = e.key;
            if (key === 'Enter') {
                handleWordleKey('ENTER');
            } else if (key === 'Backspace') {
                handleWordleKey('BACK');
            } else if (/^[a-zA-Z]$/.test(key)) {
                handleWordleKey(key.toUpperCase());
            }
        };
        document.addEventListener('keydown', window._wordleKeyHandler);
    }
}

function renderWordle() {
    if (!elements.gameContent) return;

    let html = '';
    // Grid
    html += '<div class="wordle-grid">';
    for (let r = 0; r < wordleState.maxGuesses; r++) {
        html += '<div class="wordle-row">';
        const rowText = r < wordleState.guesses.length
            ? wordleState.guesses[r]
            : (r === wordleState.guesses.length ? wordleState.currentGuess : '');
        for (let c = 0; c < wordleState.wordLength; c++) {
            const ch = rowText[c] || '';
            let statusClass = '';
            if (r < wordleState.guesses.length) {
                statusClass = getWordleCellClass(wordleState.guesses[r], c);
            }
            html += `<div class="wordle-cell ${statusClass}">${ch}</div>`;
        }
        html += '</div>';
    }
    html += '</div>';

    // Keyboard
    const rows = [
        'QWERTYUIOP',
        'ASDFGHJKL',
        'ZXCVBNM'
    ];
    html += '<div class="wordle-keyboard">';
    rows.forEach((row, idx) => {
        html += '<div class="wordle-key-row">';
        if (idx === 2) {
            html += `<button class="wordle-key wide" onclick="handleWordleKey('ENTER')">Enter</button>`;
        }
        for (const ch of row) {
            const st = wordleState.keyboardStatus[ch] || '';
            html += `<button class="wordle-key ${st}" onclick="handleWordleKey('${ch}')">${ch}</button>`;
        }
        if (idx === 2) {
            html += `<button class="wordle-key wide" onclick="handleWordleKey('BACK')">⌫</button>`;
        }
        html += '</div>';
    });
    html += '</div>';

    // Instructions
    html += '<div class="game-instructions">';
    html += '<h3>How to Play:</h3>';
    html += '<p>Guess the 5-letter word in 6 tries. Colors show letter accuracy.</p>';
    html += '</div>';

    elements.gameContent.innerHTML = html;
}

// Determine cell class for a submitted guess at index
function getWordleCellClass(guess, index) {
    const target = wordleState.targetWord;
    const gChar = guess[index];
    if (gChar === target[index]) return 'correct';

    // Count occurrences for present logic to avoid overmarking
    const targetCounts = {};
    for (const ch of target) targetCounts[ch] = (targetCounts[ch] || 0) + 1;
    // Subtract exact matches first
    for (let i = 0; i < guess.length; i++) {
        if (guess[i] === target[i]) {
            targetCounts[guess[i]] -= 1;
        }
    }
    // If this position is not exact, check remaining availability
    let used = 0;
    for (let i = 0; i < index; i++) {
        if (guess[i] === gChar && guess[i] !== target[i]) {
            // This same letter previously marked present uses one slot
            const earlierClass = (guess[i] === target[i]) ? 'correct' : (target.includes(guess[i]) ? 'present' : 'absent');
            if (earlierClass !== 'correct' && target.includes(gChar)) used++;
        }
    }
    if (target.includes(gChar) && targetCounts[gChar] - used > 0) return 'present';
    return 'absent';
}

// Handle virtual/physical keyboard input
function handleWordleKey(key) {
    if (currentGame !== 'wordle') return;

    // If round already over
    if (wordleState.guesses.length >= wordleState.maxGuesses) return;

    if (key === 'ENTER') {
        if (wordleState.currentGuess.length !== wordleState.wordLength) {
            showNotification('Not enough letters', 'Type a 5-letter word.', 'warning', 1500);
            return;
        }
        submitWordleGuess();
        return;
    }

    if (key === 'BACK') {
        if (wordleState.currentGuess.length > 0) {
            wordleState.currentGuess = wordleState.currentGuess.slice(0, -1);
            renderWordle();
        }
        return;
    }

    if (/^[A-Z]$/.test(key)) {
        if (wordleState.currentGuess.length < wordleState.wordLength) {
            wordleState.currentGuess += key;
            renderWordle();
        }
    }
}

function submitWordleGuess() {
    const guess = wordleState.currentGuess.toUpperCase();
    // Optionally validate against dictionary
    if (!wordleState.wordList.includes(guess)) {
        showNotification('Not in list', 'For now, guesses must be common words.', 'error', 1500);
        return;
    }

    wordleState.guesses.push(guess);
    wordleState.currentGuess = '';

    // Update keyboard statuses
    updateWordleKeyboardStatuses(guess);

    renderWordle();

    if (guess === wordleState.targetWord) {
        // Award points: more for fewer guesses
        const bonus = (wordleState.maxGuesses - wordleState.guesses.length + 1) * 20;
        gameScore += 100 + bonus;
        updateScore();
        showNotification('You got it!', 'Great job!', 'success', 1200);
        setTimeout(() => showGameComplete('Wordle'), 800);
        return;
    }

    if (wordleState.guesses.length >= wordleState.maxGuesses) {
        showModal({
            title: 'Out of tries',
            message: `The word was ${wordleState.targetWord}.`,
            type: 'warning',
            buttons: [
                { text: 'Play Again', primary: true, action: () => { closeModal(); resetGame(); } },
                { text: 'Back to Games', action: () => { closeModal(); backToGames(); } }
            ]
        });
    }
}

function updateWordleKeyboardStatuses(guess) {
    const target = wordleState.targetWord;
    for (let i = 0; i < guess.length; i++) {
        const ch = guess[i];
        let status = 'absent';
        if (ch === target[i]) status = 'correct';
        else if (target.includes(ch)) status = 'present';

        const prev = wordleState.keyboardStatus[ch];
        // Upgrade precedence: correct > present > absent
        if (!prev || (prev === 'absent' && status !== 'absent') || (prev === 'present' && status === 'correct')) {
            wordleState.keyboardStatus[ch] = status;
        }
    }
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .game-instructions {
        margin-top: 2rem;
        padding: 1rem;
        background: #f5f5f5;
        border-radius: 8px;
    }
    
    .game-instructions h3 {
        margin-bottom: 0.5rem;
        color: #333;
    }
    
    .pattern-display {
        margin-top: 2rem;
        text-align: center;
    }
    
    .pattern-preview {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 5px;
        max-width: 150px;
        margin: 1rem auto;
    }
    
    .pattern-cell {
        width: 40px;
        height: 40px;
        border: 1px solid #ddd;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: white;
    }
    
    .pattern-cell.active {
        background: #0077b5;
        color: white;
    }
`;
document.head.appendChild(style);

// =============================
// Pinpoint: guess the concept by clues
// =============================
function initPinpoint() {
    if (elements.gameTitle) {
        elements.gameTitle.textContent = 'Pinpoint';
    }
    // Choose a random puzzle
    pinpointState.currentIndex = Math.floor(Math.random() * pinpointState.puzzles.length);
    pinpointState.revealed = 1;
    pinpointState.isComplete = false;
    pinpointState.lastResult = null;
    renderPinpoint();
}

function renderPinpoint() {
    if (!elements.gameContent) return;
    const puzzle = pinpointState.puzzles[pinpointState.currentIndex];

    let html = '';
    html += '<div class="pinpoint">';
    html += '<ul class="pinpoint-clues">';
    puzzle.clues.forEach((clue, idx) => {
        const revealed = idx < pinpointState.revealed;
        const cls = revealed ? 'revealed' : 'hidden';
        html += `<li class="pinpoint-clue ${cls}">${revealed ? clue : '—'}</li>`;
    });
    html += '</ul>';

    if (!pinpointState.isComplete) {
        html += `
            <div class="pinpoint-guess">
                <input type="text" id="pinpointInput" class="pinpoint-input" placeholder="Type your guess" onkeydown="if(event.key==='Enter'){submitPinpointGuess();}" />
                <button class="control-btn" onclick="submitPinpointGuess()">Submit</button>
                <button class="control-btn" style="background: var(--secondary-color); color: var(--text-color);" onclick="revealNextClue()">Reveal clue</button>
            </div>
        `;
    } else {
        const result = pinpointState.lastResult === 'win' ? 'success' : 'warning';
        const msg = pinpointState.lastResult === 'win' ? 'Correct!' : `Out of clues. Answer: ${puzzle.answer}`;
        html += `<div class="pinpoint-result ${result}">${msg}</div>`;
        html += `
            <div class="pinpoint-actions">
                <button class="control-btn" onclick="initPinpoint()">Play Again</button>
                <button class="control-btn" style="background: var(--secondary-color); color: var(--text-color);" onclick="backToGames()">Back</button>
            </div>
        `;
    }

    // Instructions
    html += '<div class="game-instructions">';
    html += '<h3>How to Play:</h3>';
    html += '<p>Guess the hidden concept. Fewer revealed clues means more points.</p>';
    html += '</div>';

    html += '</div>';

    elements.gameContent.innerHTML = html;

    const input = document.getElementById('pinpointInput');
    if (input) {
        input.focus();
    }
}

function submitPinpointGuess() {
    if (pinpointState.isComplete) return;
    const input = document.getElementById('pinpointInput');
    if (!input) return;
    const guess = (input.value || '').trim().toUpperCase();
    if (!guess) return;

    const puzzle = pinpointState.puzzles[pinpointState.currentIndex];
    if (guess === puzzle.answer.toUpperCase()) {
        // Scoring: start 120, minus 20 per extra revealed beyond first
        const penalty = (pinpointState.revealed - 1) * 20;
        const gained = Math.max(40, 120 - penalty);
        gameScore += gained;
        updateScore();
        pinpointState.isComplete = true;
        pinpointState.lastResult = 'win';
        showNotification('Pinpoint', 'Correct!', 'success', 1500);
        setTimeout(() => showGameComplete('Pinpoint'), 600);
    } else {
        showNotification('Try again', 'Not quite. Here’s another clue...', 'info', 1200);
        input.value = '';
        // Auto-reveal next clue after a wrong guess
        revealNextClue();
    }
}

function revealNextClue() {
    if (pinpointState.isComplete) return;
    const puzzle = pinpointState.puzzles[pinpointState.currentIndex];
    if (pinpointState.revealed < puzzle.clues.length) {
        pinpointState.revealed += 1;
        renderPinpoint();
    } else {
        // Out of clues -> end round
        pinpointState.isComplete = true;
        pinpointState.lastResult = 'lose';
        renderPinpoint();
        showModal({
            title: 'No more clues',
            message: `The answer was ${puzzle.answer}.`,
            buttons: [
                { text: 'Play Again', primary: true, action: () => { closeModal(); initPinpoint(); } },
                { text: 'Back to Games', action: () => { closeModal(); backToGames(); } }
            ]
        });
    }
}

// =============================
// Snake Game Implementation
// =============================

// Snake game state
let snakeState = {
    canvas: null,
    ctx: null,
    snake: [],
    food: null,
    direction: 'right',
    nextDirection: 'right',
    gameRunning: false,
    gameSpeed: 150,
    score: 0,
    highScore: 0,
    gameLoop: null
};

// Initialize Snake game
function initSnake() {
    if (elements.gameTitle) {
        elements.gameTitle.textContent = 'Snake';
    }
    
    // Load high score from localStorage
    snakeState.highScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
    
    // Reset game state
    snakeState.score = 0;
    snakeState.direction = 'right';
    snakeState.nextDirection = 'right';
    snakeState.gameRunning = false;
    snakeState.snake = [{ x: 10, y: 10 }];
    snakeState.food = null;
    
    renderSnake();
    
    // Add keyboard event listener
    if (!window._snakeKeyHandler) {
        window._snakeKeyHandler = (e) => {
            if (currentGame !== 'snake') return;
            handleSnakeKey(e);
        };
        document.addEventListener('keydown', window._snakeKeyHandler);
    }
}

// =============================
// Number Recall Game
// =============================

let numberRecallState = {
    level: 1,
    lives: 3,
    sequence: '',
    revealMs: 800,
    inputEnabled: false,
    revealTimeout: null
};

function initNumberRecall() {
    if (elements.gameTitle) {
        elements.gameTitle.textContent = 'Number Recall';
    }
    numberRecallState.level = 1;
    numberRecallState.lives = 3;
    numberRecallState.sequence = '';
    numberRecallState.revealMs = 800;
    numberRecallState.inputEnabled = false;
    clearTimeout(numberRecallState.revealTimeout);
    renderNumberRecall();
    startNumberRecallRound();
}

function renderNumberRecall() {
    if (!elements.gameContent) return;
    const html = [
        '<div class="nr-container">',
        '  <div class="nr-status">',
        `    <span>Level: <strong id="nr-level">${numberRecallState.level}</strong></span>`,
        `    <span style="margin-left: 1rem;">Lives: <strong id="nr-lives">${numberRecallState.lives}</strong></span>`,
        '  </div>',
        '  <div id="nr-sequence" class="nr-sequence" style="font-size:2rem; letter-spacing:0.2rem; margin: 1rem 0; min-height: 2.5rem;"></div>',
        '  <div class="nr-input-row" style="display:flex; gap:0.5rem; align-items:center;">',
        '    <input id="nr-input" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="Enter the sequence"',
        '      style="flex:1; padding:0.6rem 0.8rem; border:1px solid var(--border-color); border-radius: var(--border-radius);">',
        '    <button id="nr-submit" class="control-btn">Submit</button>',
        '  </div>',
        '</div>'
    ].join('');
    elements.gameContent.innerHTML = html;

    const input = document.getElementById('nr-input');
    const submit = document.getElementById('nr-submit');
    if (submit) {
        submit.addEventListener('click', submitNumberRecallAnswer);
    }
    if (input) {
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                submitNumberRecallAnswer();
            }
        });
    }
}

function startNumberRecallRound() {
    // Generate sequence of current level length
    numberRecallState.sequence = generateNumberSequence(numberRecallState.level);
    numberRecallState.inputEnabled = false;

    // Show sequence
    const seqEl = document.getElementById('nr-sequence');
    const input = document.getElementById('nr-input');
    if (seqEl) seqEl.textContent = numberRecallState.sequence;
    if (input) {
        input.value = '';
        input.disabled = true;
    }

    clearTimeout(numberRecallState.revealTimeout);
    numberRecallState.revealTimeout = setTimeout(() => {
        // Hide sequence, enable input
        if (seqEl) seqEl.textContent = '•'.repeat(numberRecallState.sequence.length);
        numberRecallState.inputEnabled = true;
        if (input) {
            input.disabled = false;
            input.focus();
        }
    }, Math.max(600, numberRecallState.level * numberRecallState.revealMs));
}

function generateNumberSequence(len) {
    let out = '';
    for (let i = 0; i < len; i++) {
        out += Math.floor(Math.random() * 10).toString();
    }
    return out;
}

function submitNumberRecallAnswer() {
    if (!numberRecallState.inputEnabled) return;
    const input = document.getElementById('nr-input');
    const val = (input && input.value ? input.value.trim() : '');

    if (val === numberRecallState.sequence) {
        // Correct
        const gain = 10 * numberRecallState.level;
        gameScore += gain;
        updateScore();
        showNotification('Correct!', `+${gain} points`, 'success', 1000);
        numberRecallState.level += 1;
        updateNumberRecallHud();
        startNumberRecallRound();
    } else {
        // Incorrect
        numberRecallState.lives -= 1;
        updateNumberRecallHud();
        showModal({
            title: 'Incorrect',
            message: `You entered ${val || '(empty)'} but the sequence was ${numberRecallState.sequence}.`,
            type: 'warning',
            buttons: [
                { text: 'Try Again', primary: true, action: () => { closeModal(); startNumberRecallRound(); } },
                { text: 'Back to Games', action: () => { closeModal(); backToGames(); } }
            ]
        });
        if (numberRecallState.lives <= 0) {
            setTimeout(() => showGameComplete('Number Recall'), 200);
        }
    }
}

function updateNumberRecallHud() {
    const lvl = document.getElementById('nr-level');
    const lives = document.getElementById('nr-lives');
    if (lvl) lvl.textContent = String(numberRecallState.level);
    if (lives) lives.textContent = String(numberRecallState.lives);
}

// Render Snake game interface
function renderSnake() {
    if (!elements.gameContent) return;
    
    let html = '<div class="snake-game">';
    
    // Game canvas
    html += '<canvas id="snakeCanvas" class="snake-canvas" width="400" height="400"></canvas>';
    
    // Game info
    html += '<div class="snake-info">';
    html += `<div class="snake-score">Score: <span id="snakeScore">0</span></div>`;
    html += `<div class="snake-high-score">High Score: ${snakeState.highScore}</div>`;
    html += `<div class="snake-speed">Speed: ${Math.round(1000 / snakeState.gameSpeed)}</div>`;
    html += '</div>';
    
    // Control buttons
    html += '<div class="snake-buttons">';
    html += '<button class="snake-btn" onclick="startSnakeGame()">Start Game</button>';
    html += '<button class="snake-btn secondary" onclick="pauseSnakeGame()">Pause</button>';
    html += '<button class="snake-btn secondary" onclick="resetSnakeGame()">Reset</button>';
    html += '</div>';
    
    // Virtual keyboard for mobile
    html += '<div class="snake-keyboard">';
    html += '<div class="snake-key up" onclick="changeSnakeDirection(\'up\')">↑</div>';
    html += '<div class="snake-key left" onclick="changeSnakeDirection(\'left\')">←</div>';
    html += '<div class="snake-key down" onclick="changeSnakeDirection(\'down\')">↓</div>';
    html += '<div class="snake-key right" onclick="changeSnakeDirection(\'right\')">→</div>';
    html += '</div>';
    
    // Instructions
    html += '<div class="snake-instructions">';
    html += '<h3>How to Play:</h3>';
    html += '<p>Use arrow keys or the virtual keyboard to control the snake.</p>';
    html += '<ul>';
    html += '<li>Eat the red food to grow and increase your score</li>';
    html += '<li>Avoid hitting the walls or your own tail</li>';
    html += '<li>The game gets faster as you progress</li>';
    html += '<li>Press Space to pause/resume the game</li>';
    html += '</ul>';
    html += '</div>';
    
    html += '</div>';
    
    elements.gameContent.innerHTML = html;
    
    // Initialize canvas
    snakeState.canvas = document.getElementById('snakeCanvas');
    if (snakeState.canvas) {
        snakeState.ctx = snakeState.canvas.getContext('2d');
        drawSnakeGame();
    }
}

// Handle keyboard input for Snake
function handleSnakeKey(e) {
    if (!snakeState.gameRunning) return;
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            changeSnakeDirection('up');
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            changeSnakeDirection('down');
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            changeSnakeDirection('left');
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            changeSnakeDirection('right');
            break;
        case ' ':
            e.preventDefault();
            pauseSnakeGame();
            break;
    }
}

// Change snake direction
function changeSnakeDirection(newDirection) {
    if (!snakeState.gameRunning) return;
    
    // Prevent snake from going backwards
    const opposites = {
        'up': 'down',
        'down': 'up',
        'left': 'right',
        'right': 'left'
    };
    
    if (opposites[newDirection] !== snakeState.direction) {
        snakeState.nextDirection = newDirection;
    }
}

// Start Snake game
function startSnakeGame() {
    if (snakeState.gameRunning) return;
    
    snakeState.gameRunning = true;
    snakeState.direction = 'right';
    snakeState.nextDirection = 'right';
    
    // Generate initial food
    generateSnakeFood();
    
    // Start game loop
    snakeState.gameLoop = setInterval(gameLoop, snakeState.gameSpeed);
    
    showNotification('Game Started!', 'Use arrow keys to control the snake!', 'info', 2000);
}

// Pause Snake game
function pauseSnakeGame() {
    if (!snakeState.gameRunning) return;
    
    snakeState.gameRunning = false;
    clearInterval(snakeState.gameLoop);
    showNotification('Game Paused', 'Press Start to resume', 'warning', 2000);
}

// Reset Snake game
function resetSnakeGame() {
    snakeState.gameRunning = false;
    clearInterval(snakeState.gameLoop);
    
    snakeState.snake = [{ x: 10, y: 10 }];
    snakeState.direction = 'right';
    snakeState.nextDirection = 'right';
    snakeState.score = 0;
    snakeState.gameSpeed = 150;
    
    updateSnakeScore();
    generateSnakeFood();
    drawSnakeGame();
    
    showNotification('Game Reset', 'Ready to start a new game!', 'info', 2000);
}

// Main game loop
function gameLoop() {
    if (!snakeState.gameRunning) return;
    
    // Update direction
    snakeState.direction = snakeState.nextDirection;
    
    // Move snake
    const head = { ...snakeState.snake[0] };
    
    switch(snakeState.direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // Check wall collision
    if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20) {
        gameOver();
        return;
    }
    
    // Check self collision
    if (snakeState.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    snakeState.snake.unshift(head);
    
    // Check food collision
    if (snakeState.food && head.x === snakeState.food.x && head.y === snakeState.food.y) {
        snakeState.score += 10;
        updateSnakeScore();
        generateSnakeFood();
        
        // Increase speed slightly
        if (snakeState.gameSpeed > 80) {
            snakeState.gameSpeed -= 2;
            clearInterval(snakeState.gameLoop);
            snakeState.gameLoop = setInterval(gameLoop, snakeState.gameSpeed);
        }
        
        showNotification('Food Eaten!', `+10 points! Score: ${snakeState.score}`, 'success', 1000);
    } else {
        snakeState.snake.pop();
    }
    
    drawSnakeGame();
}

// Generate food at random position
function generateSnakeFood() {
    let food;
    do {
        food = {
            x: Math.floor(Math.random() * 20),
            y: Math.floor(Math.random() * 20)
        };
    } while (snakeState.snake.some(segment => segment.x === food.x && segment.y === food.y));
    
    snakeState.food = food;
}

// Draw the game
function drawSnakeGame() {
    if (!snakeState.ctx || !snakeState.canvas) return;
    
    const ctx = snakeState.ctx;
    const canvas = snakeState.canvas;
    
    // Clear canvas
    ctx.fillStyle = '#f0f8ff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 20; i++) {
        const pos = i * 20;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, canvas.height);
        ctx.moveTo(0, pos);
        ctx.lineTo(canvas.width, pos);
        ctx.stroke();
    }
    
    // Draw snake
    snakeState.snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#2e7d32' : '#4caf50'; // Head is darker
        ctx.fillRect(segment.x * 20 + 1, segment.y * 20 + 1, 18, 18);
        
        // Add border to snake segments
        ctx.strokeStyle = '#1b5e20';
        ctx.lineWidth = 1;
        ctx.strokeRect(segment.x * 20 + 1, segment.y * 20 + 1, 18, 18);
    });
    
    // Draw food
    if (snakeState.food) {
        ctx.fillStyle = '#f44336';
        ctx.fillRect(snakeState.food.x * 20 + 1, snakeState.food.y * 20 + 1, 18, 18);
        
        // Add border to food
        ctx.strokeStyle = '#d32f2f';
        ctx.lineWidth = 1;
        ctx.strokeRect(snakeState.food.x * 20 + 1, snakeState.food.y * 20 + 1, 18, 18);
    }
}

// Update score display
function updateSnakeScore() {
    const scoreElement = document.getElementById('snakeScore');
    if (scoreElement) {
        scoreElement.textContent = snakeState.score;
    }
    
    // Update global score
    gameScore = snakeState.score;
    updateScore();
}

// Game over
function gameOver() {
    snakeState.gameRunning = false;
    clearInterval(snakeState.gameLoop);
    
    // Update high score
    if (snakeState.score > snakeState.highScore) {
        snakeState.highScore = snakeState.score;
        localStorage.setItem('snakeHighScore', snakeState.highScore.toString());
        showNotification('New High Score!', `Congratulations! New high score: ${snakeState.highScore}`, 'success', 3000);
    }
    
    // Show game over modal
    showModal({
        title: '🐍 Game Over!',
        message: `Final Score: ${snakeState.score}`,
        details: `High Score: ${snakeState.highScore}`,
        type: 'warning',
        buttons: [
            {
                text: 'Play Again',
                primary: true,
                action: () => {
                    closeModal();
                    resetSnakeGame();
                }
            },
            {
                text: 'Back to Games',
                action: () => {
                    closeModal();
                    backToGames();
                }
            }
        ]
    });
}
