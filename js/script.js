document.addEventListener('DOMContentLoaded', function() {
    const envelopeWrapper = document.getElementById('envelopeWrapper');
    const envelope = document.getElementById('envelope');
    const replayBtn = document.getElementById('replayBtn');
    let isOpen = false;

    envelopeWrapper.addEventListener('click', function() {
        if (!isOpen) {
            openEnvelope();
        }
    });

    function openEnvelope() {
        isOpen = true;
        envelope.classList.add('open');
        envelopeWrapper.style.animation = 'none';
        
        // Create confetti
        createConfetti();
        
        // Show replay button after animation
        setTimeout(() => {
            replayBtn.classList.remove('hidden');
            replayBtn.classList.add('visible');
        }, 1000);
    }

    window.resetEnvelope = function() {
        isOpen = false;
        envelope.classList.remove('open');
        envelopeWrapper.style.animation = 'float 3s ease-in-out infinite';
        replayBtn.classList.remove('visible');
        replayBtn.classList.add('hidden');
        
        // Remove confetti
        const confettiElements = document.querySelectorAll('.confetti');
        confettiElements.forEach(c => c.remove());
    };

    function createConfetti() {
        const colors = ['#ff4d6d', '#ff758c', '#ff8fa3', '#ffb3c1', '#ffc3a0', '#fff', '#ff9a9e'];
        const container = document.body;
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            
            // Random properties
            const left = Math.random() * 100;
            const animDuration = Math.random() * 3 + 2;
            const delay = Math.random() * 1;
            const size = Math.random() * 10 + 5;
            const color = colors[Math.floor(Math.random() * colors.length)];
            const shape = Math.random() > 0.5 ? '50%' : '0';
            
            confetti.style.left = left + '%';
            confetti.style.top = '-20px';
            confetti.style.width = size + 'px';
            confetti.style.height = size + 'px';
            confetti.style.backgroundColor = color;
            confetti.style.borderRadius = shape;
            confetti.style.animationDuration = animDuration + 's';
            confetti.style.animationDelay = delay + 's';
            
            container.appendChild(confetti);
            
            // Remove after animation
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.remove();
                }
            }, (animDuration + delay) * 1000);
        }
    }

    // ===== GAME SYSTEM =====
    
    window.showGameMenu = function() {
        document.getElementById('gameMenu').classList.remove('hidden');
        document.getElementById('gameMenu').classList.add('visible');
    };

    window.closeGameMenu = function() {
        document.getElementById('gameMenu').classList.remove('visible');
        document.getElementById('gameMenu').classList.add('hidden');
    };

    window.closeGame = function() {
        // Hide all game overlays
        document.querySelectorAll('.game-overlay').forEach(overlay => {
            overlay.classList.remove('visible');
            overlay.classList.add('hidden');
        });
        // Show game menu
        document.getElementById('gameMenu').classList.remove('hidden');
        document.getElementById('gameMenu').classList.add('visible');
        
        // Stop any running game intervals
        stopHeartGame();
    };

    window.startGame = function(gameType) {
        document.getElementById('gameMenu').classList.remove('visible');
        document.getElementById('gameMenu').classList.add('hidden');
        
        switch(gameType) {
            case 'scratch':
                document.getElementById('scratchGame').classList.remove('hidden');
                document.getElementById('scratchGame').classList.add('visible');
                initScratchGame();
                break;
            case 'hearts':
                document.getElementById('heartCatcherGame').classList.remove('hidden');
                document.getElementById('heartCatcherGame').classList.add('visible');
                initHeartGame();
                break;
            case 'memory':
                document.getElementById('memoryGame').classList.remove('hidden');
                document.getElementById('memoryGame').classList.add('visible');
                initMemoryGame();
                break;
            case 'quiz':
                document.getElementById('quizGame').classList.remove('hidden');
                document.getElementById('quizGame').classList.add('visible');
                initQuizGame();
                break;
            case 'findhearts':
                document.getElementById('findHeartsGame').classList.remove('hidden');
                document.getElementById('findHeartsGame').classList.add('visible');
                initFindHeartsGame();
                break;
        }
    };

    // ===== SCRATCH CARD GAME =====
    function initScratchGame() {
        const canvas = document.getElementById('scratchCanvas');
        const ctx = canvas.getContext('2d');
        let isDrawing = false;
        let scratchedPixels = 0;
        const totalPixels = canvas.width * canvas.height;
        
        // Reset canvas
        ctx.fillStyle = '#c0c0c0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add glitter texture
        for (let i = 0; i < 1000; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? '#d0d0d0' : '#a0a0a0';
            ctx.fillRect(
                Math.random() * canvas.width,
                Math.random() * canvas.height,
                2, 2
            );
        }
        
        // Add text
        ctx.fillStyle = '#888';
        ctx.font = 'bold 20px Poppins';
        ctx.textAlign = 'center';
        ctx.fillText('Scratch Here! ✨', canvas.width/2, canvas.height/2);
        
        function scratch(e) {
            if (!isDrawing) return;
            const rect = canvas.getBoundingClientRect();
            const x = (e.clientX || e.touches[0].clientX) - rect.left;
            const y = (e.clientY || e.touches[0].clientY) - rect.top;
            
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 20, 0, Math.PI * 2);
            ctx.fill();
            
            // Check progress
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            let transparentPixels = 0;
            for (let i = 3; i < imageData.data.length; i += 4) {
                if (imageData.data[i] === 0) transparentPixels++;
            }
            
            if (transparentPixels / totalPixels > 0.5) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                createConfetti();
            }
        }
        
        canvas.onmousedown = () => isDrawing = true;
        canvas.onmouseup = () => isDrawing = false;
        canvas.onmousemove = scratch;
        canvas.ontouchstart = (e) => { isDrawing = true; e.preventDefault(); };
        canvas.ontouchend = () => isDrawing = false;
        canvas.ontouchmove = (e) => { scratch(e); e.preventDefault(); };
    }

    // ===== HEART CATCHER GAME =====
    let heartGameInterval, heartSpawnerInterval;
    let heartScore = 0;
    const targetScore = 15;
    
    function initHeartGame() {
        heartScore = 0;
        document.getElementById('heartScore').textContent = heartScore;
        document.getElementById('heartGameMessage').classList.add('hidden');
        
        const gameArea = document.getElementById('heartGameArea');
        // Remove old hearts
        gameArea.querySelectorAll('.falling-heart').forEach(h => h.remove());
        
        const basket = document.getElementById('basket');
        
        // Mouse/touch tracking
        gameArea.onmousemove = (e) => {
            const rect = gameArea.getBoundingClientRect();
            let x = e.clientX - rect.left;
            x = Math.max(30, Math.min(x, rect.width - 30));
            basket.style.left = x + 'px';
        };
        gameArea.ontouchmove = (e) => {
            e.preventDefault();
            const rect = gameArea.getBoundingClientRect();
            let x = e.touches[0].clientX - rect.left;
            x = Math.max(30, Math.min(x, rect.width - 30));
            basket.style.left = x + 'px';
        };
        
        // Spawn hearts
        heartSpawnerInterval = setInterval(() => {
            if (heartScore >= targetScore) return;
            spawnHeart(gameArea, basket);
        }, 800);
    }
    
    function spawnHeart(gameArea, basket) {
        const heart = document.createElement('div');
        heart.className = 'falling-heart';
        heart.textContent = ['❤️', '💖', '💕', '💗', '💓'][Math.floor(Math.random() * 5)];
        heart.style.left = Math.random() * (gameArea.offsetWidth - 30) + 'px';
        heart.style.top = '-30px';
        const duration = Math.random() * 2 + 2;
        heart.style.animationDuration = duration + 's';
        gameArea.appendChild(heart);
        
        // Check collision
        const checkCollision = setInterval(() => {
            const heartRect = heart.getBoundingClientRect();
            const basketRect = basket.getBoundingClientRect();
            
            if (heartRect.bottom >= basketRect.top &&
                heartRect.top <= basketRect.bottom &&
                heartRect.left < basketRect.right &&
                heartRect.right > basketRect.left) {
                
                heart.remove();
                clearInterval(checkCollision);
                heartScore++;
                document.getElementById('heartScore').textContent = heartScore;
                
                if (heartScore >= targetScore) {
                    document.getElementById('heartGameMessage').classList.remove('hidden');
                    createConfetti();
                }
            }
            
            if (heartRect.top > gameArea.offsetHeight) {
                heart.remove();
                clearInterval(checkCollision);
            }
        }, 50);
        
        // Cleanup
        setTimeout(() => {
            if (heart.parentNode) {
                heart.remove();
                clearInterval(checkCollision);
            }
        }, duration * 1000 + 100);
    }
    
    function stopHeartGame() {
        clearInterval(heartSpawnerInterval);
    }

    // ===== MEMORY MATCH GAME =====
    const memoryIcons = ['❤️', '💋', '🌹', '🎁', '🧸', '🌙', '❤️', '💋', '🌹', '🎁', '🧸', '🌙'];
    let flippedCards = [];
    let matchedPairs = 0;
    
    function initMemoryGame() {
        matchedPairs = 0;
        flippedCards = [];
        document.getElementById('memoryMessage').classList.add('hidden');
        
        const grid = document.getElementById('memoryGrid');
        grid.innerHTML = '';
        
        // Shuffle icons
        const shuffled = [...memoryIcons].sort(() => Math.random() - 0.5);
        
        shuffled.forEach((icon, index) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.icon = icon;
            card.dataset.index = index;
            card.textContent = '💕';
            card.onclick = () => flipCard(card);
            grid.appendChild(card);
        });
    }
    
    function flipCard(card) {
        if (card.classList.contains('flipped') || card.classList.contains('matched') || flippedCards.length >= 2) return;
        
        card.classList.add('flipped');
        card.textContent = card.dataset.icon;
        flippedCards.push(card);
        
        if (flippedCards.length === 2) {
            setTimeout(checkMatch, 600);
        }
    }
    
    function checkMatch() {
        const [card1, card2] = flippedCards;
        
        if (card1.dataset.icon === card2.dataset.icon) {
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            
            if (matchedPairs === memoryIcons.length / 2) {
                document.getElementById('memoryMessage').classList.remove('hidden');
                createConfetti();
            }
        } else {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            card1.textContent = '💕';
            card2.textContent = '💕';
        }
        
        flippedCards = [];
    }

    // ===== QUIZ GAME =====
    const quizData = [
        {
            question: "What's my favorite thing about you?",
            options: ["Your smile", "Your kindness", "Everything about you", "Your intelligence"],
            correct: 2
        },
        {
            question: "Where would I love to take you on a date?",
            options: ["Movie theater", "Beach at sunset", "Fancy restaurant", "Amusement park"],
            correct: 1
        },
        {
            question: "What makes me happiest?",
            options: ["Video games", "Being with you", "Good food", "Sleeping"],
            correct: 1
        },
        {
            question: "What's my favorite nickname for you?",
            options: ["Mhie", "Love", "Baby", "All of the above"],
            correct: 3
        },
        {
            question: "What do I want most right now?",
            options: ["To graduate", "To see you", "To eat pizza", "To sleep"],
            correct: 1
        }
    ];
    
    let currentQuestion = 0;
    let quizScore = 0;
    
    function initQuizGame() {
        currentQuestion = 0;
        quizScore = 0;
        document.getElementById('quizScoreValue').textContent = quizScore;
        document.getElementById('quizMessage').classList.add('hidden');
        showQuestion();
    }
    
    function showQuestion() {
        if (currentQuestion >= quizData.length) {
            document.getElementById('quizContainer').classList.add('hidden');
            document.getElementById('quizMessage').classList.remove('hidden');
            createConfetti();
            return;
        }
        
        const q = quizData[currentQuestion];
        document.getElementById('quizQuestion').textContent = `Question ${currentQuestion + 1}: ${q.question}`;
        
        const optionsDiv = document.getElementById('quizOptions');
        optionsDiv.innerHTML = '';
        
        q.options.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option';
            btn.textContent = option;
            btn.onclick = () => answerQuestion(index);
            optionsDiv.appendChild(btn);
        });
    }
    
    function answerQuestion(answer) {
        const q = quizData[currentQuestion];
        const buttons = document.querySelectorAll('.quiz-option');
        
        buttons[answer].classList.add(answer === q.correct ? 'correct' : 'wrong');
        if (answer !== q.correct) {
            buttons[q.correct].classList.add('correct');
        } else {
            quizScore++;
            document.getElementById('quizScoreValue').textContent = quizScore;
        }
        
        setTimeout(() => {
            currentQuestion++;
            showQuestion();
        }, 1000);
    }

    // ===== FIND HEARTS GAME =====
    function initFindHeartsGame() {
        const gameArea = document.getElementById('findHeartsArea');
        let foundHearts = 0;
        document.getElementById('heartsFoundCount').textContent = foundHearts;
        document.getElementById('findHeartsMessage').classList.add('hidden');
        
        // Remove old hearts
        gameArea.querySelectorAll('.hidden-heart').forEach(h => h.remove());
        
        // Place 10 hidden hearts
        for (let i = 0; i < 10; i++) {
            const heart = document.createElement('div');
            heart.className = 'hidden-heart';
            heart.textContent = '❤️';
            heart.style.left = Math.random() * 85 + 5 + '%';
            heart.style.top = Math.random() * 85 + 5 + '%';
            heart.style.transform = `rotate(${Math.random() * 360}deg)`;
            
            heart.onclick = function() {
                if (!this.classList.contains('found')) {
                    this.classList.add('found');
                    foundHearts++;
                    document.getElementById('heartsFoundCount').textContent = foundHearts;
                    
                    if (foundHearts >= 10) {
                        document.getElementById('findHeartsMessage').classList.remove('hidden');
                        createConfetti();
                    }
                }
            };
            
            gameArea.appendChild(heart);
        }
    }
});
