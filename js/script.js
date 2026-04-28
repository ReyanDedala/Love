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
});

