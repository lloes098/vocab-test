// Word Memorizer Application
class WordMemorizer {
    constructor() {
        this.currentChapter = null;
        this.currentWords = [];
        this.currentIndex = 0;
        this.score = 0;
        this.totalAnswered = 0;
        this.correctAnswers = 0;
        this.selectedOption = null;
        this.isAnswered = false;
        this.incorrectWords = [];
        this.isReviewMode = false;
        this.reviewWords = [];
        this.originalIncorrectWords = [];

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Chapter selection buttons
        document.querySelectorAll('.chapter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const chapter = e.target.dataset.chapter;
                this.loadChapter(chapter);
            });
        });

        // Next button
        document.getElementById('nextBtn').addEventListener('click', () => {
            this.nextWord();
        });

        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetProgress();
        });
    }

    loadChapter(chapter) {
        // Update active button
        document.querySelectorAll('.chapter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-chapter="${chapter}"]`).classList.add('active');

        // Load words for this chapter
        this.currentChapter = chapter;
        const chapterData = wordData[chapter];
        
        if (!chapterData || chapterData.length === 0) {
            this.showMessage('No words available for this chapter. Please add words to data.js');
            return;
        }

        // Shuffle words for variety
        this.currentWords = this.shuffleArray([...chapterData]);
        this.currentIndex = 0;
        this.score = 0;
        this.totalAnswered = 0;
        this.correctAnswers = 0;
        this.incorrectWords = [];
        this.isReviewMode = false;
        this.reviewWords = [];

        this.updateStats();
        this.displayWord();
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    displayWord() {
        if (this.currentIndex >= this.currentWords.length) {
            if (this.isReviewMode) {
                this.showReviewCompletion();
            } else {
                this.showCompletion();
            }
            return;
        }

        const wordObj = this.currentWords[this.currentIndex];
        const word = wordObj.word;
        const correctDefinition = wordObj.definition;
        const synonyms = wordObj.synonyms || [];

        // Display the word
        const modeIndicator = this.isReviewMode ? '<p style="color: #667eea; font-weight: 600; margin-bottom: 10px;">📖 Review Mode</p>' : '';
        document.getElementById('wordDisplay').innerHTML = `
            ${modeIndicator}
            <h2>${word}</h2>
            <p>Select the correct definition</p>
        `;

        // Create options (correct definition + synonyms as distractors)
        let options = [correctDefinition, ...synonyms];
        
        // If we don't have enough options (need at least 3), add distractors from other words
        if (options.length < 3) {
            const otherWords = this.currentWords.filter((w, idx) => idx !== this.currentIndex);
            const shuffledOthers = this.shuffleArray([...otherWords]);
            const needed = 3 - options.length;
            for (let i = 0; i < needed && i < shuffledOthers.length; i++) {
                options.push(shuffledOthers[i].definition);
            }
        }
        
        const shuffledOptions = this.shuffleArray([...options]);

        // Display options
        const optionsContainer = document.getElementById('optionsContainer');
        optionsContainer.innerHTML = '';

        shuffledOptions.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = option;
            btn.dataset.option = option;
            btn.addEventListener('click', () => this.selectOption(btn, option, correctDefinition));
            optionsContainer.appendChild(btn);
        });

        // Reset state
        this.isAnswered = false;
        this.selectedOption = null;
        document.getElementById('nextBtn').disabled = true;
        document.getElementById('feedback').textContent = '';
        document.getElementById('feedback').className = 'feedback';
        
        // Update reset button text based on mode
        const resetBtn = document.getElementById('resetBtn');
        if (this.isReviewMode) {
            resetBtn.textContent = 'Exit Review';
        } else {
            resetBtn.textContent = 'Reset Progress';
        }
    }

    selectOption(button, selectedOption, correctDefinition) {
        if (this.isAnswered) return;

        this.isAnswered = true;
        this.selectedOption = selectedOption;
        this.totalAnswered++;

        // Disable all buttons
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.classList.add('disabled');
        });

        // Check if correct
        const isCorrect = selectedOption === correctDefinition;
        const currentWordObj = this.currentWords[this.currentIndex];
        
        if (isCorrect) {
            button.classList.add('correct');
            this.correctAnswers++;
            this.score++;
            document.getElementById('feedback').textContent = '✓ Correct!';
            document.getElementById('feedback').className = 'feedback correct';
        } else {
            button.classList.add('incorrect');
            // Highlight the correct answer
            document.querySelectorAll('.option-btn').forEach(btn => {
                if (btn.dataset.option === correctDefinition) {
                    btn.classList.add('correct');
                }
            });
            document.getElementById('feedback').textContent = '✗ Incorrect';
            document.getElementById('feedback').className = 'feedback incorrect';
            
            // Track incorrect word for review
            this.incorrectWords.push({
                word: currentWordObj.word,
                definition: currentWordObj.definition,
                selectedAnswer: selectedOption
            });
        }

        this.updateStats();
        document.getElementById('nextBtn').disabled = false;
    }

    nextWord() {
        this.currentIndex++;
        this.displayWord();
    }

    updateStats() {
        const progress = `${this.currentIndex + (this.isAnswered ? 1 : 0)}/${this.currentWords.length}`;
        document.getElementById('progress').textContent = progress;
        document.getElementById('score').textContent = this.score;
        
        const accuracy = this.totalAnswered > 0 
            ? Math.round((this.correctAnswers / this.totalAnswered) * 100) 
            : 0;
        document.getElementById('accuracy').textContent = `${accuracy}%`;
    }

    resetProgress() {
        if (this.isReviewMode) {
            this.exitReviewMode();
        } else if (this.currentChapter) {
            this.loadChapter(this.currentChapter);
        }
    }

    showReviewCompletion() {
        const accuracy = this.totalAnswered > 0 
            ? Math.round((this.correctAnswers / this.totalAnswered) * 100) 
            : 0;

        let completionHTML = `
            <h2>📖 Review Complete!</h2>
            <p>Final Score: ${this.score}/${this.totalAnswered}</p>
            <p>Accuracy: ${accuracy}%</p>
        `;

        if (this.incorrectWords.length > 0) {
            completionHTML += `
                <div class="review-section">
                    <h3>📚 Still Need Review (${this.incorrectWords.length})</h3>
                    <div class="review-list">
            `;
            
            this.incorrectWords.forEach((item, index) => {
                completionHTML += `
                    <div class="review-item">
                        <div class="review-word">
                            <strong>${item.word}</strong>
                        </div>
                        <div class="review-correct">
                            <span class="review-label">✓ Correct:</span> ${item.definition}
                        </div>
                        <div class="review-wrong">
                            <span class="review-label">✗ You selected:</span> ${item.selectedAnswer}
                        </div>
                    </div>
                `;
            });
            
            completionHTML += `
                    </div>
                    <button class="btn btn-primary" id="reviewAgainBtn" style="margin-top: 20px; width: 100%;">
                        🔄 Review Again
                    </button>
                </div>
            `;
        } else {
            completionHTML += `
                <div class="review-section">
                    <p class="perfect-score">🎯 Perfect! You got all review words correct!</p>
                </div>
            `;
        }

        completionHTML += `
            <button class="btn btn-secondary" id="exitReviewBtn" style="margin-top: 15px; width: 100%;">
                ← Back to Chapter Selection
            </button>
        `;

        document.getElementById('wordDisplay').innerHTML = completionHTML;
        document.getElementById('optionsContainer').innerHTML = '';
        document.getElementById('feedback').textContent = '';
        document.getElementById('nextBtn').disabled = true;

        // Add event listeners
        const reviewAgainBtn = document.getElementById('reviewAgainBtn');
        if (reviewAgainBtn) {
            reviewAgainBtn.addEventListener('click', () => {
                this.startReviewMode();
            });
        }

        const exitReviewBtn = document.getElementById('exitReviewBtn');
        if (exitReviewBtn) {
            exitReviewBtn.addEventListener('click', () => {
                this.exitReviewMode();
            });
        }
    }

    showCompletion() {
        const accuracy = this.totalAnswered > 0 
            ? Math.round((this.correctAnswers / this.totalAnswered) * 100) 
            : 0;

        let completionHTML = `
            <h2>🎉 Chapter Complete!</h2>
            <p>Final Score: ${this.score}/${this.totalAnswered}</p>
            <p>Accuracy: ${accuracy}%</p>
        `;

        // Show review section if there are incorrect words
        if (this.incorrectWords.length > 0) {
            completionHTML += `
                <div class="review-section">
                    <h3>📚 Words to Review (${this.incorrectWords.length})</h3>
                    <div class="review-list">
            `;
            
            this.incorrectWords.forEach((item, index) => {
                completionHTML += `
                    <div class="review-item">
                        <div class="review-word">
                            <strong>${item.word}</strong>
                        </div>
                        <div class="review-correct">
                            <span class="review-label">✓ Correct:</span> ${item.definition}
                        </div>
                        <div class="review-wrong">
                            <span class="review-label">✗ You selected:</span> ${item.selectedAnswer}
                        </div>
                    </div>
                `;
            });
            
            completionHTML += `
                    </div>
                    <button class="btn btn-primary" id="reviewBtn" style="margin-top: 20px; width: 100%;">
                        📖 Study Incorrect Words
                    </button>
                </div>
            `;
        } else {
            completionHTML += `
                <div class="review-section">
                    <p class="perfect-score">🎯 Perfect! No words to review!</p>
                </div>
            `;
        }

        document.getElementById('wordDisplay').innerHTML = completionHTML;
        document.getElementById('optionsContainer').innerHTML = '';
        document.getElementById('feedback').textContent = '';
        document.getElementById('nextBtn').disabled = true;

        // Add event listener for review button if it exists
        const reviewBtn = document.getElementById('reviewBtn');
        if (reviewBtn) {
            reviewBtn.addEventListener('click', () => {
                this.startReviewMode();
            });
        }
    }

    startReviewMode() {
        if (this.incorrectWords.length === 0) {
            this.showMessage('No words to review!');
            return;
        }

        // Save original incorrect words before starting review
        this.originalIncorrectWords = [...this.incorrectWords];

        // Convert incorrect words back to word objects format
        this.reviewWords = this.incorrectWords.map(item => ({
            word: item.word,
            definition: item.definition
        }));

        // Shuffle for variety
        this.reviewWords = this.shuffleArray([...this.reviewWords]);
        
        // Set review mode
        this.isReviewMode = true;
        this.currentWords = this.reviewWords;
        this.currentIndex = 0;
        this.score = 0;
        this.totalAnswered = 0;
        this.correctAnswers = 0;
        this.incorrectWords = []; // Reset for review session

        // Update UI to show review mode
        document.querySelectorAll('.chapter-btn').forEach(btn => {
            btn.style.opacity = '0.5';
            btn.disabled = true;
        });

        this.updateStats();
        this.displayWord();
    }

    exitReviewMode() {
        this.isReviewMode = false;
        this.reviewWords = [];
        
        // Restore original incorrect words
        this.incorrectWords = [...this.originalIncorrectWords];
        
        // Re-enable chapter buttons
        document.querySelectorAll('.chapter-btn').forEach(btn => {
            btn.style.opacity = '1';
            btn.disabled = false;
        });

        // Show completion screen again with original incorrect words
        this.showCompletion();
    }

    showMessage(message) {
        document.getElementById('wordDisplay').innerHTML = `<h2>${message}</h2>`;
        document.getElementById('optionsContainer').innerHTML = '';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WordMemorizer();
});

