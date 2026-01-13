export const ReactionTest = (onComplete) => {
    let startTime;
    let timeout;

    const start = () => {
        const container = document.getElementById('assessment-area');
        container.innerHTML = `
      <div id="reaction-box" style="width: 100%; height: 200px; display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 15px; background: #333; transition: background 0.1s;">
        <p id="reaction-text">Wait for Green...</p>
      </div>
    `;

        const box = document.getElementById('reaction-box');
        const text = document.getElementById('reaction-text');

        const delay = Math.random() * 3000 + 2000;
        timeout = setTimeout(() => {
            box.style.background = 'var(--accent-secondary)';
            text.innerText = 'TAP NOW!';
            startTime = Date.now();
        }, delay);

        const handleTrig = () => {
            if (!startTime) {
                clearTimeout(timeout);
                text.innerText = 'Too early! Try again.';
                cleanup();
                setTimeout(start, 1000);
            } else {
                const endTime = Date.now();
                const reactionTime = endTime - startTime;
                box.style.background = 'var(--accent-primary)';
                text.innerText = `${reactionTime}ms`;
                cleanup();
                setTimeout(() => onComplete(reactionTime), 1000);
            }
        };

        const cleanup = () => {
            box.removeEventListener('click', handleTrig);
            window.removeEventListener('keydown', handleTrig);
        };

        box.addEventListener('click', handleTrig);
        window.addEventListener('keydown', handleTrig);
    };

    return { start };
};

export const MemoryMatch = (onComplete) => {
    const symbols = ['🧠', '⚡', '🌌', '🌠', '🚀', '🧠', '⚡', '🌌', '🌠', '🚀'];
    let flipped = [];
    let matched = 0;
    let mismatches = 0;
    const seenIndices = new Set();

    const start = () => {
        const container = document.getElementById('assessment-area');
        const shuffled = symbols.sort(() => Math.random() - 0.5);

        container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem;">
        ${shuffled.map((s, i) => `
          <div class="memory-card" data-index="${i}" data-symbol="${s}" style="height: 80px; background: var(--glass-bg); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; cursor: pointer; border-radius: 10px;">
            ?
          </div>
        `).join('')}
      </div>
      <div id="mismatch-counter" style="margin-top: 1rem; font-size: 0.8rem; color: var(--text-muted); text-align: center;">Mismatches: 0/1</div>
    `;

        const cards = document.querySelectorAll('.memory-card');
        const counter = document.getElementById('mismatch-counter');

        cards.forEach(card => {
            card.addEventListener('click', () => {
                if (flipped.length < 2 && !card.classList.contains('flipped')) {
                    const index = card.dataset.index;
                    card.innerText = card.dataset.symbol;
                    card.classList.add('flipped');
                    flipped.push(card);

                    if (flipped.length === 2) {
                        const i1 = flipped[0].dataset.index;
                        const i2 = flipped[1].dataset.index;

                        if (flipped[0].dataset.symbol === flipped[1].dataset.symbol) {
                            matched++;
                            seenIndices.add(i1);
                            seenIndices.add(i2);
                            flipped = [];
                            if (matched === symbols.length / 2) {
                                setTimeout(() => onComplete(true), 500);
                            }
                        } else {
                            // Was either of these cards seen BEFORE this flip?
                            const wereKnown = seenIndices.has(i1) || seenIndices.has(i2);

                            // Mark both as seen now
                            seenIndices.add(i1);
                            seenIndices.add(i2);

                            if (wereKnown) {
                                mismatches++;
                                if (mismatches > 1) {
                                    // SECOND mismatch of known cards = FAIL
                                    setTimeout(() => {
                                        flipped.forEach(c => c.style.background = 'rgba(255, 0, 0, 0.4)');
                                        counter.innerText = 'FAILED - MEMORY ERROR';
                                        counter.style.color = '#ff4d4d';
                                        setTimeout(() => onComplete(false), 800);
                                    }, 1000);
                                } else {
                                    // FIRST mismatch of known cards = ALLOWANCE
                                    counter.innerText = 'Mismatched a seen card! (1/1)';
                                    counter.style.color = '#ffb74d';
                                    setTimeout(() => {
                                        flipped.forEach(c => {
                                            c.innerText = '?';
                                            c.classList.remove('flipped');
                                        });
                                        flipped = [];
                                    }, 1000);
                                }
                            } else {
                                // Pure exploration mismatch - no penalty
                                // Keep counter color normal but maybe update text briefly
                                counter.innerText = 'Exploring...';
                                setTimeout(() => {
                                    flipped.forEach(c => {
                                        c.innerText = '?';
                                        c.classList.remove('flipped');
                                    });
                                    flipped = [];
                                    counter.innerText = `Mismatches: ${mismatches}/1`;
                                }, 1000);
                            }
                        }
                    }
                }
            });
        });
    };

    return { start };
};
