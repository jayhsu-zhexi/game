// ===== 遊戲狀態 =====
const gameState = {
    currentLevel: 1,
    currentQuestion: 0,
    score: 0,
    lives: 3,
    combo: 0,
    soundEnabled: true,
    highScore: localStorage.getItem('mathGameHighScore') || 0,
    unlockedLevels: JSON.parse(localStorage.getItem('mathGameUnlockedLevels')) || [1],
    levelStars: JSON.parse(localStorage.getItem('mathGameLevelStars')) || {}
};

// ===== 音效系統 =====
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioContext = new AudioContext();

// 背景音樂音符序列（簡單的旋律）
const bgMusicNotes = [
    { freq: 523.25, duration: 0.3 }, // C5
    { freq: 587.33, duration: 0.3 }, // D5
    { freq: 659.25, duration: 0.3 }, // E5
    { freq: 587.33, duration: 0.3 }, // D5
    { freq: 523.25, duration: 0.3 }, // C5
    { freq: 587.33, duration: 0.3 }, // D5
    { freq: 659.25, duration: 0.6 }, // E5
    { freq: 523.25, duration: 0.3 }, // C5
    { freq: 587.33, duration: 0.3 }, // D5
    { freq: 659.25, duration: 0.3 }, // E5
    { freq: 698.46, duration: 0.3 }, // F5
    { freq: 783.99, duration: 0.6 }  // G5
];

let bgMusicInterval = null;
let currentNoteIndex = 0;

// 創建音效函數
function playSound(type) {
    if (!gameState.soundEnabled) return;

    // 恢復 AudioContext（某些瀏覽器需要用戶互動後才能播放）
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    switch (type) {
        case 'correct':
            // 答對音效 - 上升音階
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.exponentialRampToValueAtTime(783.99, audioContext.currentTime + 0.1); // G5
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.type = 'sine';
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;

        case 'wrong':
            // 答錯音效 - 下降音階
            oscillator.frequency.setValueAtTime(392.00, audioContext.currentTime); // G4
            oscillator.frequency.exponentialRampToValueAtTime(196.00, audioContext.currentTime + 0.2); // G3
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.type = 'sawtooth';
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;

        case 'click':
            // 點擊音效 - 短促的嗶聲
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            oscillator.type = 'square';
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
            break;

        case 'combo':
            // 連擊音效 - 快速上升音
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime); // E5
            oscillator.frequency.exponentialRampToValueAtTime(1046.50, audioContext.currentTime + 0.15); // C6
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            oscillator.type = 'triangle';
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
            break;

        case 'levelComplete':
            // 通關音效 - 勝利音階
            playVictoryMelody();
            return; // 特殊處理，不使用下面的通用邏輯

        case 'hint':
            // 提示音效 - 神秘音
            oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.1);
            oscillator.frequency.exponentialRampToValueAtTime(440, audioContext.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            oscillator.type = 'sine';
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;

        case 'levelFailed':
            // 失敗音效 - 悲傷旋律
            playFailureMelody();
            return; // 特殊處理，不使用下面的通用邏輯
    }
}

// 播放勝利旋律
function playVictoryMelody() {
    if (!gameState.soundEnabled) return;

    const melody = [
        { freq: 523.25, time: 0, duration: 0.15 },    // C5
        { freq: 659.25, time: 0.15, duration: 0.15 }, // E5
        { freq: 783.99, time: 0.3, duration: 0.15 },  // G5
        { freq: 1046.50, time: 0.45, duration: 0.4 }  // C6
    ];

    melody.forEach(note => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(note.freq, audioContext.currentTime + note.time);
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + note.time);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + note.time + note.duration);

        oscillator.type = 'sine';
        oscillator.start(audioContext.currentTime + note.time);
        oscillator.stop(audioContext.currentTime + note.time + note.duration);
    });
}

// 播放失敗旋律
function playFailureMelody() {
    if (!gameState.soundEnabled) return;

    const melody = [
        { freq: 392.00, time: 0, duration: 0.2 },    // G4
        { freq: 349.23, time: 0.2, duration: 0.2 },  // F4
        { freq: 293.66, time: 0.4, duration: 0.2 },  // D4
        { freq: 261.63, time: 0.6, duration: 0.4 }   // C4
    ];

    melody.forEach(note => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.setValueAtTime(note.freq, audioContext.currentTime + note.time);
        gainNode.gain.setValueAtTime(0.25, audioContext.currentTime + note.time);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + note.time + note.duration);

        oscillator.type = 'triangle';
        oscillator.start(audioContext.currentTime + note.time);
        oscillator.stop(audioContext.currentTime + note.time + note.duration);
    });
}

// 播放背景音樂
function startBackgroundMusic() {
    if (!gameState.soundEnabled || bgMusicInterval) return;

    currentNoteIndex = 0;
    playBackgroundNote();

    bgMusicInterval = setInterval(() => {
        playBackgroundNote();
    }, 400); // 每400ms播放一個音符
}

// 播放單個背景音符
function playBackgroundNote() {
    if (!gameState.soundEnabled) return;

    const note = bgMusicNotes[currentNoteIndex];
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(note.freq, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.05, audioContext.currentTime); // 背景音樂音量較小
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + note.duration);

    oscillator.type = 'sine';
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + note.duration);

    currentNoteIndex = (currentNoteIndex + 1) % bgMusicNotes.length;
}

// 停止背景音樂
function stopBackgroundMusic() {
    if (bgMusicInterval) {
        clearInterval(bgMusicInterval);
        bgMusicInterval = null;
    }
}

// ===== 隨機題目生成器 =====

// 生成隨機數
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 生成錯誤選項（確保不重複且不等於正確答案）
function generateWrongOptions(correctAnswer, count, min, max) {
    const options = new Set();
    options.add(correctAnswer);

    while (options.size < count + 1) {
        const wrongAnswer = randomInt(min, max);
        if (wrongAnswer !== correctAnswer) {
            options.add(wrongAnswer);
        }
    }

    const optionsArray = Array.from(options);
    return optionsArray;
}

// 關卡1：10以內加減法
function generateLevel1Question() {
    const isAddition = Math.random() > 0.5;

    if (isAddition) {
        const a = randomInt(1, 9);
        const b = randomInt(1, 10 - a);
        const answer = a + b;
        return {
            question: `${a} + ${b} = ?`,
            answer: answer,
            options: generateWrongOptions(answer, 3, 1, 10)
        };
    } else {
        const a = randomInt(2, 10);
        const b = randomInt(1, a - 1);
        const answer = a - b;
        return {
            question: `${a} - ${b} = ?`,
            answer: answer,
            options: generateWrongOptions(answer, 3, 1, 10)
        };
    }
}

// 關卡2：20以內加減法
function generateLevel2Question() {
    const isAddition = Math.random() > 0.5;

    if (isAddition) {
        const a = randomInt(10, 15);
        const b = randomInt(1, 20 - a);
        const answer = a + b;
        return {
            question: `${a} + ${b} = ?`,
            answer: answer,
            options: generateWrongOptions(answer, 3, 10, 20)
        };
    } else {
        const a = randomInt(11, 20);
        const b = randomInt(1, a - 10);
        const answer = a - b;
        return {
            question: `${a} - ${b} = ?`,
            answer: answer,
            options: generateWrongOptions(answer, 3, 5, 20)
        };
    }
}

// 關卡3：比大小
function generateLevel3Question() {
    const a = randomInt(10, 50);
    const b = randomInt(10, 50);

    let answer;
    if (a > b) answer = '>';
    else if (a < b) answer = '<';
    else answer = '=';

    return {
        question: `${a} ○ ${b}<br><small>選擇正確的符號</small>`,
        answer: answer,
        options: ['>', '<', '=', '≠']
    };
}

// 關卡4：簡單乘法
function generateLevel4Question() {
    const multipliers = [2, 5];
    const multiplier = multipliers[randomInt(0, 1)];
    const multiplicand = randomInt(2, 6);
    const answer = multiplier * multiplicand;

    return {
        question: `${multiplier} × ${multiplicand} = ?`,
        answer: answer,
        options: generateWrongOptions(answer, 3, 4, 30)
    };
}

// 關卡5：應用題
function generateLevel5Question() {
    const templates = [
        // 加法應用題
        {
            type: 'addition',
            emojis: ['🍬', '🍎', '🌸', '⚽', '📚'],
            names: ['小明', '小華', '小美', '小強', '小芳'],
            actions: ['又給他', '又拿到', '又買了', '又找到', '又收到']
        },
        // 減法應用題
        {
            type: 'subtraction',
            emojis: ['🐦', '🚗', '🍪', '🎈', '✏️'],
            names: ['樹上', '停車場', '盒子裡', '天空中', '筆筒裡'],
            actions: ['飛走了', '開走了', '吃掉了', '飛走了', '用掉了']
        },
        // 乘法應用題
        {
            type: 'multiplication',
            emojis: ['✏️', '🍎', '💺', '🚗', '📦'],
            containers: ['盒', '籃', '排', '組', '箱'],
            items: ['支筆', '顆蘋果', '個座位', '輛車', '個玩具']
        }
    ];

    const template = templates[randomInt(0, 2)];

    if (template.type === 'addition') {
        const emoji = template.emojis[randomInt(0, template.emojis.length - 1)];
        const name = template.names[randomInt(0, template.names.length - 1)];
        const action = template.actions[randomInt(0, template.actions.length - 1)];
        const a = randomInt(3, 10);
        const b = randomInt(2, 8);
        const answer = a + b;

        return {
            question: `${name}有${a}顆${emoji}<br>${action}${b}顆<br>現在有幾顆？`,
            answer: answer,
            options: generateWrongOptions(answer, 3, 5, 20)
        };
    } else if (template.type === 'subtraction') {
        const emoji = template.emojis[randomInt(0, template.emojis.length - 1)];
        const place = template.names[randomInt(0, template.names.length - 1)];
        const action = template.actions[randomInt(0, template.actions.length - 1)];
        const a = randomInt(8, 15);
        const b = randomInt(2, a - 3);
        const answer = a - b;

        return {
            question: `${place}有${a}隻${emoji}<br>${action}${b}隻<br>還剩幾隻？`,
            answer: answer,
            options: generateWrongOptions(answer, 3, 2, 15)
        };
    } else {
        const emoji = template.emojis[randomInt(0, template.emojis.length - 1)];
        const container = template.containers[randomInt(0, template.containers.length - 1)];
        const item = template.items[randomInt(0, template.items.length - 1)];
        const perContainer = randomInt(2, 5);
        const numContainers = randomInt(2, 5);
        const answer = perContainer * numContainers;

        return {
            question: `每${container}有${perContainer}${item}${emoji}<br>有${numContainers}${container}<br>共有幾${item}？`,
            answer: answer,
            options: generateWrongOptions(answer, 3, 4, 25)
        };
    }
}

// 生成關卡題目
function generateQuestionsForLevel(levelId, count = 8) {
    const questions = [];
    const generators = {
        1: generateLevel1Question,
        2: generateLevel2Question,
        3: generateLevel3Question,
        4: generateLevel4Question,
        5: generateLevel5Question
    };

    const generator = generators[levelId];
    for (let i = 0; i < count; i++) {
        questions.push(generator());
    }

    return questions;
}

// ===== 關卡配置 =====
const levels = [
    {
        id: 1,
        name: '森林冒險',
        icon: '🌲',
        description: '10以內加減法',
        questionCount: 8
    },
    {
        id: 2,
        name: '海洋探險',
        icon: '🌊',
        description: '20以內加減法',
        questionCount: 8
    },
    {
        id: 3,
        name: '太空旅行',
        icon: '🚀',
        description: '比大小',
        questionCount: 8
    },
    {
        id: 4,
        name: '城堡挑戰',
        icon: '🏰',
        description: '簡單乘法',
        questionCount: 8
    },
    {
        id: 5,
        name: '魔法王國',
        icon: '🎪',
        description: '應用題',
        questionCount: 8
    }
];

// ===== DOM 元素 =====
const screens = {
    start: document.getElementById('startScreen'),
    levelSelect: document.getElementById('levelSelectScreen'),
    game: document.getElementById('gameScreen'),
    result: document.getElementById('resultScreen')
};

// ===== 初始化 =====
document.addEventListener('DOMContentLoaded', () => {
    updateHighScoreDisplay();
    setupEventListeners();
    renderLevelSelect();
});

// ===== 事件監聽器 =====
function setupEventListeners() {
    document.getElementById('startBtn').addEventListener('click', () => {
        playSound('click');
        switchScreen('levelSelect');
    });

    document.getElementById('soundToggle').addEventListener('click', toggleSound);

    document.getElementById('backToStartBtn').addEventListener('click', () => {
        playSound('click');
        switchScreen('start');
    });

    document.getElementById('backToLevelsBtn').addEventListener('click', () => {
        playSound('click');
        stopBackgroundMusic();
        switchScreen('levelSelect');
    });

    document.getElementById('retryBtn').addEventListener('click', retryLevel);
    document.getElementById('nextLevelBtn').addEventListener('click', nextLevel);
    document.getElementById('hintBtn').addEventListener('click', useHint);
}

// ===== 畫面切換 =====
function switchScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

// ===== 音效切換 =====
function toggleSound() {
    gameState.soundEnabled = !gameState.soundEnabled;
    document.getElementById('soundIcon').textContent = gameState.soundEnabled ? '🔊' : '🔇';

    if (gameState.soundEnabled) {
        playSound('click');
        // 如果在遊戲畫面，啟動背景音樂
        if (screens.game.classList.contains('active')) {
            startBackgroundMusic();
        }
    } else {
        stopBackgroundMusic();
    }
}

// ===== 更新最高分顯示 =====
function updateHighScoreDisplay() {
    document.getElementById('highScoreDisplay').textContent = gameState.highScore;
}

// ===== 渲染關卡選擇 =====
function renderLevelSelect() {
    const levelsGrid = document.getElementById('levelsGrid');
    levelsGrid.innerHTML = '';

    levels.forEach(level => {
        const isUnlocked = gameState.unlockedLevels.includes(level.id);
        const stars = gameState.levelStars[level.id] || 0;

        const levelCard = document.createElement('div');
        levelCard.className = `level-card ${!isUnlocked ? 'locked' : ''}`;

        if (isUnlocked) {
            levelCard.addEventListener('click', () => startLevel(level.id));
        }

        levelCard.innerHTML = `
            <div class="level-icon">${isUnlocked ? level.icon : '🔒'}</div>
            <div class="level-number">關卡 ${level.id}</div>
            <div class="level-name">${level.name}</div>
            ${isUnlocked ? `<div class="level-stars">${'⭐'.repeat(stars)}</div>` : ''}
        `;

        levelsGrid.appendChild(levelCard);
    });
}

// ===== 開始關卡 =====
function startLevel(levelId) {
    playSound('click');

    gameState.currentLevel = levelId;
    gameState.currentQuestion = 0;
    gameState.score = 0;
    gameState.lives = 3;
    gameState.combo = 0;

    // 生成隨機題目
    const level = levels[levelId - 1];
    level.questions = generateQuestionsForLevel(levelId, level.questionCount);

    updateGameDisplay();
    loadQuestion();
    switchScreen('game');

    // 啟動背景音樂
    startBackgroundMusic();
}

// ===== 載入題目 =====
function loadQuestion() {
    const level = levels[gameState.currentLevel - 1];
    const question = level.questions[gameState.currentQuestion];

    document.getElementById('questionNumber').textContent = gameState.currentQuestion + 1;
    document.getElementById('questionText').innerHTML = question.question;

    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';

    // 隨機排序選項
    const shuffledOptions = [...question.options].sort(() => Math.random() - 0.5);

    shuffledOptions.forEach(option => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.textContent = option;
        button.addEventListener('click', () => checkAnswer(option, button));
        optionsContainer.appendChild(button);
    });

    updateProgressBar();
}

// ===== 檢查答案 =====
function checkAnswer(selectedAnswer, button) {
    const level = levels[gameState.currentLevel - 1];
    const question = level.questions[gameState.currentQuestion];
    const allButtons = document.querySelectorAll('.option-btn');

    // 禁用所有按鈕
    allButtons.forEach(btn => btn.style.pointerEvents = 'none');

    if (selectedAnswer === question.answer) {
        // 答對
        button.classList.add('correct');
        playSound('correct');

        gameState.score += 10;
        gameState.combo++;

        // Combo 獎勵
        if (gameState.combo >= 3) {
            gameState.score += 5;
            playSound('combo');
            showCombo();
        }

        // 角色跳躍動畫
        const character = document.getElementById('character');
        character.classList.add('jump');
        setTimeout(() => character.classList.remove('jump'), 500);

        // 粒子特效
        createParticles('✨', button);

        setTimeout(() => {
            gameState.currentQuestion++;
            if (gameState.currentQuestion < level.questions.length) {
                loadQuestion();
            } else {
                endLevel();
            }
        }, 1000);
    } else {
        // 答錯
        button.classList.add('wrong');
        playSound('wrong');

        gameState.lives--;
        gameState.combo = 0;
        hideCombo();

        // 角色震動動畫
        const character = document.getElementById('character');
        character.classList.add('shake');
        setTimeout(() => character.classList.remove('shake'), 500);

        updateLives();

        if (gameState.lives <= 0) {
            setTimeout(() => endLevel(), 1000);
        } else {
            setTimeout(() => {
                allButtons.forEach(btn => btn.style.pointerEvents = 'auto');
                button.classList.remove('wrong');
            }, 1000);
        }
    }

    updateScore();
}

// ===== 使用提示 =====
function useHint() {
    if (gameState.score < 5) {
        playSound('wrong');
        alert('分數不足！需要至少5分才能使用提示。');
        return;
    }

    playSound('hint');
    gameState.score -= 5;
    updateScore();

    const level = levels[gameState.currentLevel - 1];
    const question = level.questions[gameState.currentQuestion];
    const buttons = document.querySelectorAll('.option-btn');

    // 找到一個錯誤答案並禁用
    let disabled = false;
    buttons.forEach(btn => {
        if (!disabled && btn.textContent != question.answer) {
            btn.classList.add('disabled');
            btn.style.pointerEvents = 'none';
            disabled = true;
        }
    });
}

// ===== 更新遊戲顯示 =====
function updateGameDisplay() {
    document.getElementById('currentLevelDisplay').textContent = gameState.currentLevel;
    updateScore();
    updateLives();
}

function updateScore() {
    document.getElementById('scoreDisplay').textContent = gameState.score;
}

function updateLives() {
    const hearts = document.querySelectorAll('.heart');
    hearts.forEach((heart, index) => {
        if (index >= gameState.lives) {
            heart.classList.add('lost');
        } else {
            heart.classList.remove('lost');
        }
    });
}

function updateProgressBar() {
    const level = levels[gameState.currentLevel - 1];
    const progress = ((gameState.currentQuestion + 1) / level.questions.length) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
}

// ===== Combo 顯示 =====
function showCombo() {
    const comboDisplay = document.getElementById('comboDisplay');
    comboDisplay.textContent = `🔥 ${gameState.combo} 連擊！+5`;
    comboDisplay.classList.add('show');
}

function hideCombo() {
    const comboDisplay = document.getElementById('comboDisplay');
    comboDisplay.classList.remove('show');
}

// ===== 粒子特效 =====
function createParticles(emoji, element) {
    const rect = element.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = emoji;
        particle.style.left = `${rect.left + rect.width / 2}px`;
        particle.style.top = `${rect.top + rect.height / 2}px`;
        particle.style.fontSize = `${Math.random() * 20 + 20}px`;
        document.body.appendChild(particle);

        setTimeout(() => particle.remove(), 1000);
    }
}

// ===== 結束關卡 =====
function endLevel() {
    // 停止背景音樂
    stopBackgroundMusic();

    // 計算星級
    const stars = calculateStars();

    // 播放結束音效
    if (stars > 0) {
        playSound('levelComplete');
    } else {
        playSound('levelFailed');
    }

    // 更新最高分
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('mathGameHighScore', gameState.highScore);
    }

    // 保存關卡星級
    if (!gameState.levelStars[gameState.currentLevel] || stars > gameState.levelStars[gameState.currentLevel]) {
        gameState.levelStars[gameState.currentLevel] = stars;
        localStorage.setItem('mathGameLevelStars', JSON.stringify(gameState.levelStars));
    }

    // 解鎖下一關
    if (stars > 0 && gameState.currentLevel < levels.length) {
        const nextLevel = gameState.currentLevel + 1;
        if (!gameState.unlockedLevels.includes(nextLevel)) {
            gameState.unlockedLevels.push(nextLevel);
            localStorage.setItem('mathGameUnlockedLevels', JSON.stringify(gameState.unlockedLevels));
        }
    }

    showResults(stars);
}

// ===== 計算星級 =====
function calculateStars() {
    if (gameState.lives <= 0) return 0;
    if (gameState.score >= 100) return 3;
    if (gameState.score >= 70) return 2;
    return 1;
}

// ===== 顯示結果 =====
function showResults(stars) {
    const resultTitle = document.getElementById('resultTitle');
    const starsRating = document.getElementById('starsRating');
    const encouragement = document.getElementById('encouragement');
    const nextLevelBtn = document.getElementById('nextLevelBtn');

    if (stars === 0) {
        resultTitle.textContent = '再接再厲！';
        starsRating.innerHTML = '💪';
        encouragement.textContent = '不要氣餒，再試一次吧！';
    } else {
        resultTitle.textContent = '恭喜通關！';
        starsRating.innerHTML = '⭐'.repeat(stars);

        if (stars === 3) {
            encouragement.textContent = '太棒了！你是數學天才！';
            createFireworks();
        } else if (stars === 2) {
            encouragement.textContent = '做得很好！繼續加油！';
        } else {
            encouragement.textContent = '不錯喔！下次可以更好！';
        }
    }

    document.getElementById('finalScore').textContent = gameState.score;

    // 控制下一關按鈕顯示
    if (gameState.currentLevel >= levels.length || stars === 0) {
        nextLevelBtn.style.display = 'none';
    } else {
        nextLevelBtn.style.display = 'inline-flex';
    }

    switchScreen('result');
    renderLevelSelect(); // 更新關卡選擇畫面
}

// ===== 煙火特效 =====
function createFireworks() {
    const fireworks = document.getElementById('fireworks');
    const emojis = ['🎉', '🎊', '⭐', '✨', '🌟'];

    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const firework = document.createElement('div');
            firework.className = 'particle';
            firework.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            firework.style.left = `${Math.random() * 100}%`;
            firework.style.top = `${Math.random() * 100}%`;
            firework.style.fontSize = `${Math.random() * 30 + 20}px`;
            fireworks.appendChild(firework);

            setTimeout(() => firework.remove(), 1000);
        }, i * 100);
    }
}

// ===== 重玩關卡 =====
function retryLevel() {
    startLevel(gameState.currentLevel);
}

// ===== 下一關 =====
function nextLevel() {
    if (gameState.currentLevel < levels.length) {
        startLevel(gameState.currentLevel + 1);
    }
}
