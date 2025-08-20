// Klub milovníků sýrů PWA - JavaScript
class CheeseClubGame {
    constructor() {
        this.levels = [
            {
                id: 1,
                title: "Český sýr z Loštice",
                question: "Který český sýr má výrazný zápach a vyrábí se v Lošticích?",
                options: ["Hermelín", "Olomoucké tvarůžky", "Niva"],
                correct: 1,
                locked: false
            },
            {
                id: 2,
                title: "Holandský sýr",
                question: "Který holandský sýr má kulatý tvar a červený voskový obal?",
                options: ["Gouda", "Edam", "Maasdam"],
                correct: 1,
                locked: true
            },
            {
                id: 3,
                title: "Sýr na pizzu",
                question: "Jaký sýr se nejčastěji používá na pizzu pro svoji tažnost?",
                options: ["Mozzarella", "Brie", "Ricotta"],
                correct: 0,
                locked: true
            },
            {
                id: 4,
                title: "Řecký sýr",
                question: "Jaký řecký sýr se skladuje v solném nálevu a je v řeckém salátu?",
                options: ["Halloumi", "Feta", "Kefalotyri"],
                correct: 1,
                locked: true
            },
            {
                id: 5,
                title: "Švýcarský sýr",
                question: "Který švýcarský sýr je známý svými velkými oky?",
                options: ["Emmental", "Raclette", "Appenzeller"],
                correct: 0,
                locked: true,
                final: true
            }
        ];

        this.currentLevel = null;
        this.selectedAnswer = null;
        this.completedLevels = [];
        this.gameState = 'start'; // start, playing, completed

        this.init();
    }

    init() {
        console.log('Initializing Cheese Club Game...');
        this.loadGameState();
        this.bindEvents();
        this.registerServiceWorker();
        this.updateDisplay();
        console.log('Game initialized successfully');
    }

    bindEvents() {
        console.log('Binding events...');
        
        // Start screen events
        const startBtn = document.getElementById('startGameBtn');
        if (startBtn) {
            startBtn.addEventListener('click', (e) => {
                console.log('Start game button clicked');
                e.preventDefault();
                this.startGame();
            });
        }

        // Game screen events
        const resetBtn = document.getElementById('resetGameBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetGame();
            });
        }

        // Modal events
        const closePuzzleBtn = document.getElementById('closePuzzleModal');
        if (closePuzzleBtn) {
            closePuzzleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.closePuzzleModal();
            });
        }

        const checkAnswerBtn = document.getElementById('checkAnswerBtn');
        if (checkAnswerBtn) {
            checkAnswerBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.checkAnswer();
            });
        }

        const closeFinalBtn = document.getElementById('closeFinalModal');
        if (closeFinalBtn) {
            closeFinalBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetGame();
            });
        }

        // Close modal on backdrop click
        const puzzleModal = document.getElementById('puzzleModal');
        if (puzzleModal) {
            puzzleModal.addEventListener('click', (e) => {
                if (e.target === e.currentTarget) {
                    this.closePuzzleModal();
                }
            });
        }

        console.log('Events bound successfully');
    }

    loadGameState() {
        try {
            const savedState = localStorage.getItem('cheeseClubGameState');
            if (savedState) {
                const state = JSON.parse(savedState);
                this.completedLevels = state.completedLevels || [];
                this.gameState = state.gameState || 'start';
                
                // Update levels based on completed levels
                this.levels.forEach(level => {
                    if (this.completedLevels.includes(level.id)) {
                        level.completed = true;
                        if (level.id < this.levels.length) {
                            const nextLevel = this.levels.find(l => l.id === level.id + 1);
                            if (nextLevel) {
                                nextLevel.locked = false;
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.log('No saved game state found');
        }
    }

    saveGameState() {
        const state = {
            completedLevels: this.completedLevels,
            gameState: this.gameState
        };
        localStorage.setItem('cheeseClubGameState', JSON.stringify(state));
    }

    startGame() {
        console.log('Starting game...');
        this.gameState = 'playing';
        
        const startScreen = document.getElementById('startScreen');
        const gameScreen = document.getElementById('gameScreen');
        
        if (startScreen && gameScreen) {
            startScreen.classList.remove('active');
            gameScreen.classList.add('active');
            console.log('Switched to game screen');
        } else {
            console.error('Could not find start or game screen elements');
        }
        
        this.renderLevels();
        this.updateProgress();
        this.saveGameState();
    }

    resetGame() {
        if (confirm('Opravdu chcete resetovat hru? Ztratíte veškerý postup.')) {
            this.completedLevels = [];
            this.gameState = 'start';
            this.currentLevel = null;
            this.selectedAnswer = null;
            
            // Reset all levels
            this.levels.forEach((level, index) => {
                level.completed = false;
                level.locked = index > 0; // Only first level unlocked
            });
            
            this.saveGameState();
            
            // Return to start screen
            const startScreen = document.getElementById('startScreen');
            const gameScreen = document.getElementById('gameScreen');
            
            if (startScreen && gameScreen) {
                gameScreen.classList.remove('active');
                startScreen.classList.add('active');
            }
            
            // Close any open modals
            this.closePuzzleModal();
            this.closeFinalModal();
            
            this.updateDisplay();
        }
    }

    renderLevels() {
        const levelsGrid = document.getElementById('levelsGrid');
        if (!levelsGrid) {
            console.error('Could not find levels grid element');
            return;
        }
        
        levelsGrid.innerHTML = '';

        this.levels.forEach(level => {
            const levelCard = document.createElement('div');
            levelCard.className = `level-card ${level.locked ? 'locked' : ''} ${level.completed ? 'completed' : ''}`;
            
            let statusText, statusIcon, iconContent;
            
            if (level.completed) {
                statusText = '✅ Dokončeno';
                statusIcon = '✅';
                iconContent = '🏆';
            } else if (level.locked) {
                statusText = '🔒 Zamčeno';
                statusIcon = '🔒';
                iconContent = '';
            } else {
                statusText = '🎯 K dispozici';
                statusIcon = '🎯';
                iconContent = '🧀';
            }

            levelCard.innerHTML = `
                <div class="level-icon">${iconContent}</div>
                <h4 class="level-title">${level.title}</h4>
                <div class="level-status">
                    <span>${statusIcon}</span>
                    <span>${statusText}</span>
                </div>
            `;

            if (!level.locked) {
                levelCard.style.cursor = 'pointer';
                levelCard.addEventListener('click', () => {
                    if (!level.completed) {
                        this.openPuzzle(level);
                    }
                });
            }

            levelsGrid.appendChild(levelCard);
        });
    }

    openPuzzle(level) {
        this.currentLevel = level;
        this.selectedAnswer = null;
        
        // Update modal content
        const puzzleTitle = document.getElementById('puzzleTitle');
        const puzzleQuestion = document.getElementById('puzzleQuestion');
        
        if (puzzleTitle) puzzleTitle.textContent = level.title;
        if (puzzleQuestion) puzzleQuestion.textContent = level.question;
        
        // Create answer options
        const answerOptions = document.getElementById('answerOptions');
        if (!answerOptions) {
            console.error('Could not find answer options element');
            return;
        }
        
        answerOptions.innerHTML = '';
        
        level.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'answer-option';
            button.textContent = `${String.fromCharCode(97 + index)}) ${option}`;
            button.addEventListener('click', () => {
                this.selectAnswer(index);
            });
            answerOptions.appendChild(button);
        });
        
        // Reset modal state
        const feedbackContainer = document.getElementById('feedbackContainer');
        if (feedbackContainer) {
            feedbackContainer.classList.add('hidden');
        }
        
        // Show modal
        const puzzleModal = document.getElementById('puzzleModal');
        if (puzzleModal) {
            puzzleModal.classList.remove('hidden');
        }
        
        // Add pulse effect to current level card
        const levelCards = document.querySelectorAll('.level-card');
        levelCards.forEach(card => card.classList.remove('pulse'));
        if (levelCards[level.id - 1]) {
            levelCards[level.id - 1].classList.add('pulse');
        }
    }

    selectAnswer(answerIndex) {
        this.selectedAnswer = answerIndex;
        
        // Update visual selection
        const options = document.querySelectorAll('.answer-option');
        options.forEach((option, index) => {
            option.classList.remove('selected');
            if (index === answerIndex) {
                option.classList.add('selected');
            }
        });
    }

    closePuzzleModal() {
        const puzzleModal = document.getElementById('puzzleModal');
        if (puzzleModal) {
            puzzleModal.classList.add('hidden');
        }
        
        this.currentLevel = null;
        this.selectedAnswer = null;
        
        // Remove pulse effects
        document.querySelectorAll('.level-card').forEach(card => {
            card.classList.remove('pulse');
        });
    }

    checkAnswer() {
        if (!this.currentLevel || this.selectedAnswer === null) {
            alert('Prosím vyberte odpověď.');
            return;
        }
        
        const feedbackContainer = document.getElementById('feedbackContainer');
        const feedbackText = document.getElementById('feedbackText');
        const options = document.querySelectorAll('.answer-option');
        
        if (!feedbackContainer || !feedbackText) {
            console.error('Could not find feedback elements');
            return;
        }
        
        feedbackContainer.classList.remove('hidden', 'success', 'error');
        
        // Show correct/incorrect answers
        options.forEach((option, index) => {
            option.classList.remove('correct', 'incorrect');
            if (index === this.currentLevel.correct) {
                option.classList.add('correct');
            } else if (index === this.selectedAnswer && this.selectedAnswer !== this.currentLevel.correct) {
                option.classList.add('incorrect');
            }
        });
        
        if (this.selectedAnswer === this.currentLevel.correct) {
            // Correct answer
            feedbackContainer.classList.add('success');
            feedbackText.textContent = '🎉 Správně! Level dokončen!';
            
            // Mark level as completed
            this.currentLevel.completed = true;
            this.completedLevels.push(this.currentLevel.id);
            
            // Unlock next level
            const nextLevel = this.levels.find(l => l.id === this.currentLevel.id + 1);
            if (nextLevel) {
                nextLevel.locked = false;
            }
            
            // Save progress
            this.saveGameState();
            
            // Check if this is the final level
            if (this.currentLevel.final) {
                setTimeout(() => {
                    this.closePuzzleModal();
                    this.showFinalReveal();
                }, 1500);
            } else {
                setTimeout(() => {
                    this.closePuzzleModal();
                    this.renderLevels();
                    this.updateProgress();
                    
                    // Add unlock animation to next level
                    if (nextLevel) {
                        setTimeout(() => {
                            const nextCard = document.querySelectorAll('.level-card')[nextLevel.id - 1];
                            if (nextCard) {
                                nextCard.classList.add('level-unlock');
                            }
                        }, 100);
                    }
                }, 1500);
            }
            
        } else {
            // Wrong answer
            feedbackContainer.classList.add('error');
            feedbackText.textContent = '❌ Nesprávná odpověď. Zkuste to znovu!';
            
            // Shake animation for modal
            const modalContent = document.querySelector('.modal-content');
            if (modalContent) {
                modalContent.style.animation = 'shake 0.5s ease-in-out';
                setTimeout(() => {
                    modalContent.style.animation = '';
                }, 500);
            }
        }
    }

    showFinalReveal() {
        const finalModal = document.getElementById('finalModal');
        if (finalModal) {
            finalModal.classList.remove('hidden');
        }
        this.gameState = 'completed';
        this.saveGameState();
    }

    closeFinalModal() {
        const finalModal = document.getElementById('finalModal');
        if (finalModal) {
            finalModal.classList.add('hidden');
        }
    }

    updateProgress() {
        const completedCount = this.completedLevels.length;
        const totalLevels = this.levels.length;
        const percentage = (completedCount / totalLevels) * 100;
        
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        
        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
        }
        if (progressText) {
            progressText.textContent = `${completedCount} / ${totalLevels} dokončeno`;
        }
    }

    updateDisplay() {
        this.renderLevels();
        this.updateProgress();
    }

    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                // Simple service worker for basic caching
                const swCode = `
                const CACHE_NAME = 'cheese-club-v2';
                const urlsToCache = [
                    './',
                    './index.html',
                    './style.css',
                    './app.js',
                    'https://user-gen-media-assets.s3.amazonaws.com/gpt4o_images/4f924dd5-4762-45e9-a50d-7b869ce001b4.png',
                    'https://user-gen-media-assets.s3.amazonaws.com/gpt4o_images/59233d52-ef71-493a-a5ff-dc6fc5d8c923.png'
                ];

                self.addEventListener('install', event => {
                    event.waitUntil(
                        caches.open(CACHE_NAME)
                        .then(cache => cache.addAll(urlsToCache))
                    );
                });

                self.addEventListener('fetch', event => {
                    event.respondWith(
                        caches.match(event.request)
                        .then(response => {
                            return response || fetch(event.request);
                        })
                    );
                });
                `;
                
                const swBlob = new Blob([swCode], { type: 'application/javascript' });
                const swUrl = URL.createObjectURL(swBlob);
                
                const registration = await navigator.serviceWorker.register(swUrl);
                console.log('ServiceWorker registration successful');
            } catch (error) {
                console.log('ServiceWorker registration failed');
            }
        }
    }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded, initializing game...');
    window.cheeseClubGame = new CheeseClubGame();
});

// PWA install prompt handling
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Show install button if desired
    const installBtn = document.createElement('button');
    installBtn.className = 'btn btn--outline btn--sm';
    installBtn.innerHTML = '📱 Nainstalovat aplikaci';
    installBtn.style.position = 'fixed';
    installBtn.style.bottom = '20px';
    installBtn.style.right = '20px';
    installBtn.style.zIndex = '1001';
    
    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            deferredPrompt = null;
            installBtn.remove();
        }
    });
    
    document.body.appendChild(installBtn);
    
    // Auto-hide after 10 seconds
    setTimeout(() => {
        if (installBtn.parentNode) {
            installBtn.remove();
        }
    }, 10000);
});

// Handle app installation
window.addEventListener('appinstalled', (evt) => {
    console.log('PWA was installed');
});

// Prevent zoom on double tap for better mobile experience
let lastTouchEnd = 0;
document.addEventListener('touchend', (event) => {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Handle network status for offline functionality
window.addEventListener('online', () => {
    console.log('Back online');
});

window.addEventListener('offline', () => {
    console.log('Gone offline');
});

// Performance optimization: Preload critical images
const criticalImages = [
    'https://user-gen-media-assets.s3.amazonaws.com/gpt4o_images/4f924dd5-4762-45e9-a50d-7b869ce001b4.png',
    'https://user-gen-media-assets.s3.amazonaws.com/gpt4o_images/59233d52-ef71-493a-a5ff-dc6fc5d8c923.png'
];

criticalImages.forEach(src => {
    const img = new Image();
    img.src = src;
});