// Состояние и константы
const STORAGE_KEY = 'tictactoe_plus_v1.5';

// Переводы
const translations = {
    ru: {
        gameTitle: 'Крестики-нолики: Умная битва',
        gameSubtitle: 'Красиво, просто и с призами',
        play: 'Играть',
        shop: 'Магазин',
        menu: 'Меню',
        reset: 'Сброс',
        statusMove: 'Ход',
        statusWin: 'Победа',
        statusDraw: 'Ничья',
        shopTitle: 'Магазин',
        close: 'Закрыть',
        buy: 'Купить',
        equip: 'Экипировать',
        equipped: 'Экипировано',
        classic: 'Классика',
        neon: 'Неон',
        gold: 'Золото',
        pastel: 'Пастель',
        standard: 'Стандарт',
        neo: 'Нео',
        goodLuck: 'Удачной игры!',
        cellLabel: 'Ячейка',
        insufficientCoins: 'Недостаточно монет',
        purchaseSuccess: 'Покупка успешна!',
        winBonus: 'За рекламу +{bonus} монет!',
        winReward: 'Победа! +{reward} монет',
        drawReward: 'Ничья. +{reward} монет',
        mediumAI: 'Средний ИИ',
        hardAI: 'Сильный ИИ',
        pvpMode: '1 на 1'
    },
    en: {
        gameTitle: 'Tic-Tac-Toe: Smart Battle',
        gameSubtitle: 'Beautiful, simple and with prizes',
        play: 'Play',
        shop: 'Shop',
        menu: 'Menu',
        reset: 'Reset',
        statusMove: 'Turn',
        statusWin: 'Victory',
        statusDraw: 'Draw',
        shopTitle: 'Shop',
        close: 'Close',
        buy: 'Buy',
        equip: 'Equip',
        equipped: 'Equipped',
        classic: 'Classic',
        neon: 'Neon',
        gold: 'Gold',
        pastel: 'Pastel',
        standard: 'Standard',
        neo: 'Neo',
        goodLuck: 'Good luck!',
        cellLabel: 'Cell',
        insufficientCoins: 'Not enough coins',
        purchaseSuccess: 'Purchase successful!',
        winBonus: 'Ad bonus +{bonus} coins!',
        winReward: 'Victory! +{reward} coins',
        drawReward: 'Draw. +{reward} coins',
        mediumAI: 'Medium AI',
        hardAI: 'Hard AI',
        pvpMode: '1 vs 1'
    }
};

// Аудио переменные
let audioCtx = null;
let masterGain = null;
let ambienceNode = null;
let birdsInterval = null;

const DEFAULT_STATE = {
    coins: 0,
    mode: 'ai-medium', // pvp | ai-easy | ai-medium | ai-hard
    boardTheme: 'default', // default | neo | gold
    piecesSkin: 'classic', // classic | neon | gold
    ownedSkins: {
        pieces: ['classic'],
        boards: ['default']
    },
    board: Array(9).fill(''),
    currentPlayer: 'X',
    isGameOver: false,
    winLine: [],
    sound: {
        enabled: false,
        volume: 0
    },
    kidsMode: true,
    adsEnabled: true,
    lang: 'ru', // ru | en
    version: '1.5'
};

const SHOP_ITEMS = {
    pieces: [
        { id: 'classic', titleKey: 'classic', price: 0 },
        { id: 'neon', titleKey: 'neon', price: 120 },
        { id: 'gold', titleKey: 'gold', price: 240 },
        { id: 'pastel', titleKey: 'pastel', price: 0 },
    ],
    boards: [
        { id: 'default', titleKey: 'standard', price: 0 },
        { id: 'neo', titleKey: 'neo', price: 150 },
        { id: 'gold', titleKey: 'gold', price: 300 },
        { id: 'pastel', titleKey: 'pastel', price: 0 },
    ]
};

// Утилиты хранения
function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_STATE, version: '1.5' };
        const parsed = JSON.parse(raw);
        // Force new version if old or missing
        if (!parsed.version || parsed.version < '1.5') {
            localStorage.removeItem(STORAGE_KEY);
            console.log('Old storage cleared, forcing v1.5');
            return { ...DEFAULT_STATE, version: '1.5' };
        }
        return { ...DEFAULT_STATE, ...parsed };
    } catch (e) {
        console.log('Storage error, forcing v1.5');
        return { ...DEFAULT_STATE, version: '1.5' };
    }
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Глобальное состояние в памяти
let state = loadState();
state.version = '1.5'; // Ensure version

// Функция для получения перевода
function t(key) {
    return translations[state.lang][key] || key;
}

// Элементы DOM (кешируем после загрузки документа)
let startMenu = null;
let gameSection = null;
let startGameBtn = null;
let openShopBtn = null;
let backToMenuBtn = null;
let boardEl = null;
let statusTextEl = null;
let coinsEl = null;
let resetBtn = null;
let shopBtn = null;
let shopModal = null;
let shopPieces = null;
let shopBoards = null;
let gameTitleEl = null;
let gameSubtitleEl = null;
let footerEl = null;
let brandEl = null;
let centerCoinEl = null;
let centerGoodLuckEl = null;
let tvFocusIndex = -1; // индекс фокусируемой ячейки на поле для ТВ-управления
let currentFocusContext = 'menu'; // 'menu' | 'board' | 'modal'
let captureStyleNode = null;
let html2canvasLoaded = false;

function cacheDom() {
	startMenu = document.getElementById('startMenu');
	gameSection = document.getElementById('gameSection');
	startGameBtn = document.getElementById('startGameBtn');
	openShopBtn = document.getElementById('openShopBtn');
	backToMenuBtn = document.getElementById('backToMenuBtn');
	boardEl = document.getElementById('board');
	statusTextEl = document.getElementById('statusText');
	coinsEl = document.getElementById('coinsValue');
	resetBtn = document.getElementById('resetBtn');
	shopBtn = document.getElementById('shopBtn');
	shopModal = document.getElementById('shopModal');
	shopPieces = document.getElementById('shopPieces');
	shopBoards = document.getElementById('shopBoards');
	brandEl = document.querySelector('.brand');
	gameTitleEl = document.querySelector('.game-title');
	gameSubtitleEl = document.querySelector('.game-subtitle');
	footerEl = document.querySelector('.footer span');
	centerCoinEl = document.querySelector('.center-coin');
	centerGoodLuckEl = document.querySelector('.center-goodluck');

	// Проверяем, что все элементы найдены
	if (!boardEl) console.error('Board element not found');
	if (!startGameBtn) console.error('Start game button not found');
}



// Функция обновления языка в интерфейсе
function updateLanguage() {
    if (gameTitleEl) gameTitleEl.textContent = t('gameTitle');
    if (gameSubtitleEl) gameSubtitleEl.textContent = t('gameSubtitle');
    if (footerEl) footerEl.textContent = t('goodLuck');
    if (brandEl) brandEl.textContent = t('gameTitle');
    if (startGameBtn) startGameBtn.textContent = t('play');
    if (openShopBtn) openShopBtn.textContent = t('shop');
    if (backToMenuBtn) backToMenuBtn.textContent = t('menu');
    if (resetBtn) resetBtn.textContent = t('reset');
    if (shopBtn) shopBtn.textContent = t('shop');
    document.title = t('gameTitle');
    const titleEl = document.getElementById('pageTitle');
    if (titleEl) titleEl.textContent = t('gameTitle');
    document.documentElement.lang = state.lang;
    
    // Обновляем кнопки режимов игры
    const modeButtons = document.querySelectorAll('[data-mode]');
    modeButtons.forEach(btn => {
        const mode = btn.getAttribute('data-mode');
        if (mode === 'ai-medium') {
            btn.textContent = t('mediumAI');
        } else if (mode === 'ai-hard') {
            btn.textContent = t('hardAI');
        } else if (mode === 'pvp') {
            btn.textContent = t('pvpMode');
        }
    });
    
    // Обновляем заголовок магазина в модальном окне
    const shopTitle = document.querySelector('.shop-title');
    if (shopTitle) shopTitle.textContent = t('shopTitle');
    
    // Обновляем кнопку закрытия в модальном окне
    const closeBtn = document.querySelector('[data-close]');
    if (closeBtn) closeBtn.textContent = t('close');
    
    // Обновляем элементы центра меню
    if (centerGoodLuckEl) centerGoodLuckEl.textContent = t('goodLuck');
    
    // Обновить статус если игра активна
    renderStatus();
    // Обновить магазин
    renderShop();
}

// ---------------- ТВ-ПУЛЬТ/КЛАВИАТУРНАЯ НАВИГАЦИЯ ----------------
function initTvControls() {
    document.addEventListener('keydown', handleKeyNavigation);
}

function handleKeyNavigation(event) {
    const key = event.key;
    // Разрешаем ESC/Back всегда
    if (key === 'Escape' || key === 'Backspace') {
        if (shopModal && shopModal.getAttribute('aria-hidden') === 'false') {
            closeModal(shopModal);
            currentFocusContext = gameSection && gameSection.style.display !== 'none' ? 'board' : 'menu';
            event.preventDefault();
            return;
        }
        // Возврат в меню
        if (gameSection && gameSection.style.display !== 'none') {
            backToMenu();
            currentFocusContext = 'menu';
            event.preventDefault();
            return;
        }
    }

    // Если открыта модалка — стрелками перемещаемся по кнопкам в модалке
    if (shopModal && shopModal.getAttribute('aria-hidden') === 'false') {
        currentFocusContext = 'modal';
        // Простая поддержка: Enter закрывает
        if (key === 'Enter') {
            const close = shopModal.querySelector('[data-close]');
            if (close) close.click();
            event.preventDefault();
        }
        return;
    }

    // Меню
    if (startMenu && startMenu.style.display !== 'none') {
        currentFocusContext = 'menu';
        const menuButtons = [startGameBtn, openShopBtn].filter(Boolean);
        if (menuButtons.length === 0) return;
        if (tvFocusIndex < 0) tvFocusIndex = 0;
        if (key === 'ArrowRight' || key === 'ArrowDown') {
            tvFocusIndex = (tvFocusIndex + 1) % menuButtons.length;
            focusButton(menuButtons[tvFocusIndex]);
            event.preventDefault();
            return;
        }
        if (key === 'ArrowLeft' || key === 'ArrowUp') {
            tvFocusIndex = (tvFocusIndex - 1 + menuButtons.length) % menuButtons.length;
            focusButton(menuButtons[tvFocusIndex]);
            event.preventDefault();
            return;
        }
        if (key === 'Enter') {
            menuButtons[tvFocusIndex].click();
            event.preventDefault();
            return;
        }
        return;
    }

    // Игровое поле
    if (gameSection && gameSection.style.display !== 'none') {
        currentFocusContext = 'board';
        const cells = boardEl ? Array.from(boardEl.querySelectorAll('.cell')) : [];
        if (cells.length === 0) return;
        if (tvFocusIndex < 0) tvFocusIndex = 0;

        const row = Math.floor(tvFocusIndex / 3);
        const col = tvFocusIndex % 3;

        if (key === 'ArrowRight') {
            const next = row * 3 + ((col + 1) % 3);
            setFocusedCell(next);
            event.preventDefault();
            return;
        }
        if (key === 'ArrowLeft') {
            const next = row * 3 + ((col + 2) % 3);
            setFocusedCell(next);
            event.preventDefault();
            return;
        }
        if (key === 'ArrowDown') {
            const next = ((row + 1) % 3) * 3 + col;
            setFocusedCell(next);
            event.preventDefault();
            return;
        }
        if (key === 'ArrowUp') {
            const next = ((row + 2) % 3) * 3 + col;
            setFocusedCell(next);
            event.preventDefault();
            return;
        }
        if (key === 'Enter') {
            const cell = cells[tvFocusIndex];
            if (cell && !cell.classList.contains('disabled')) {
                cell.click();
            }
            event.preventDefault();
            return;
        }
        // Быстрые клавиши: R — сброс, S — магазин, M — меню
        if (key.toLowerCase && key.toLowerCase() === 'r' && resetBtn) {
            resetBtn.click();
            event.preventDefault();
            return;
        }
        if (key.toLowerCase && key.toLowerCase() === 's' && shopBtn) {
            shopBtn.click();
            event.preventDefault();
            return;
        }
        if (key.toLowerCase && key.toLowerCase() === 'm' && backToMenuBtn) {
            backToMenuBtn.click();
            event.preventDefault();
            return;
        }
    }
}

function focusButton(btn) {
    try { btn.focus({ preventScroll: true }); } catch(e) {}
    btn.classList.add('focused');
    setTimeout(() => btn.classList.remove('focused'), 150);
}

function setFocusedCell(index) {
    const cells = boardEl ? Array.from(boardEl.querySelectorAll('.cell')) : [];
    cells.forEach(c => c.classList.remove('focused'));
    tvFocusIndex = Math.max(0, Math.min(8, index));
    const target = cells[tvFocusIndex];
    if (target) {
        target.classList.add('focused');
        try { target.focus({ preventScroll: true }); } catch(e) {}
    }
}

// Инициализация
function init() {
	cacheDom();
    attachModeButtons();
    attachActions();
    initYaGames();
    // ensureAudio(); // звук отключён
    initVisibilityAudioHandling();
    preventLongTapSelection();
    initScrollPrevention();
    initTvControls();
    initCaptureMode();
    initScreenshotHelpers();
    // Always force kids mode defaults for new version
    state.kidsMode = true;
    state.boardTheme = 'pastel';
    state.piecesSkin = 'pastel';
    state.sound.enabled = false;
    state.sound.volume = 0;
    state.version = '1.5';
    updateLanguage();
    renderBoardTheme();
    renderAll(); // Убеждаемся, что интерфейс правильно отрендерен
    saveState();
    console.log('Version Forced: 1.5 - Kids Mode Active');
    console.log('Forced Theme: pastel');
    console.log('Forced Skin: pastel');
    console.log('Forced Sound: false');
    console.log('Running in local mode? Check if window.YaGames exists:', !!window.YaGames);
    console.log('LocalStorage key:', STORAGE_KEY);
    console.log('Language detected:', state.lang);
    // Game Ready API ready call if SDK loaded
    if (window.__ysdk && window.__ysdk.game && typeof window.__ysdk.game.ready === 'function') {
        window.__ysdk.game.ready();
    }
}

function attachModeButtons() {
    document.querySelectorAll('[data-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            state.mode = btn.getAttribute('data-mode');
            resetGame();
            renderAll();
            saveState();
        });
    });
}

function attachActions() {
    // Кнопки меню
    if (startGameBtn) startGameBtn.addEventListener('click', startGame);
    if (openShopBtn) openShopBtn.addEventListener('click', () => openModal(shopModal));
    if (backToMenuBtn) backToMenuBtn.addEventListener('click', backToMenu);
    
    // Кнопки игры
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            resetGame();
            renderAll();
            saveState();
        });
    }

    if (shopBtn) shopBtn.addEventListener('click', () => openModal(shopModal));
    if (shopModal) {
        shopModal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', () => closeModal(shopModal)));
    }
}

// Рендер
function renderAll() {
    renderCoins();
    renderBoardTheme();
    renderBoard();
    renderStatus();
    renderShop();
}

function renderCoins() {
    if (coinsEl) coinsEl.textContent = String(state.coins);
}

function renderBoardTheme() {
    if (boardEl) {
        const themeClass = `theme-${state.boardTheme}`;
        boardEl.className = `board ${themeClass}`;
    }
}

function renderBoard() {
    if (!boardEl) return;
    boardEl.innerHTML = '';
    state.board.forEach((value, index) => {
        const cell = document.createElement('button');
        cell.className = 'cell';
        cell.setAttribute('aria-label', `${t('cellLabel')} ${index + 1}`);
        cell.setAttribute('data-index', index);
        if (state.isGameOver && state.winLine.includes(index)) {
            cell.classList.add('win');
        }
        // Убеждаемся, что обработчик клика правильно привязан
        cell.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            onCellClick(index);
        });
        cell.innerHTML = renderPiece(value);
        if (state.isGameOver || value) {
            cell.classList.add('disabled');
            cell.disabled = true;
        }
        boardEl.appendChild(cell);
    });
}

function renderPiece(value) {
    if (!value) return '';
    const skin = state.piecesSkin;
    if (skin === 'neon') return `<span class="piece-neon">${value}</span>`;
    if (skin === 'gold') return `<span class="piece-gold">${value}</span>`;
    if (skin === 'pastel') return `<span class="piece-pastel">${value}</span>`;
    return `<span class="piece-classic">${value}</span>`;
}

function renderStatus() {
    if (!statusTextEl) return;
    if (state.isGameOver) {
        if (state.winLine.length) {
            statusTextEl.textContent = `${t('statusWin')}: ${state.currentPlayer}`;
            playWin();
        } else {
            statusTextEl.textContent = t('statusDraw');
            playDraw();
        }
    } else {
        statusTextEl.textContent = `${t('statusMove')}: ${state.currentPlayer}`;
    }
}

function renderShop() {
    // Фишки
    if (shopPieces) shopPieces.innerHTML = '';
    SHOP_ITEMS.pieces.forEach(item => {
        const owned = state.ownedSkins.pieces.includes(item.id);
        const equipped = state.piecesSkin === item.id;
        const card = document.createElement('div');
        card.className = 'shop-card';
        const preview = item.id === 'neon' ? `<span class="piece-neon">X</span>` : item.id === 'gold' ? `<span class="piece-gold">O</span>` : item.id === 'pastel' ? `<span class="piece-pastel">X</span>` : `<span class="piece-classic">X</span>`;
        card.innerHTML = `
            <div>
                <div class="shop-title">${t(item.titleKey)}</div>
                <div class="price"><span class="coin-icon">●</span>${item.price}</div>
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
                <div class="preview">${preview}</div>
                ${owned ? `<button class="equip" data-equip-pieces="${item.id}">${equipped ? t('equipped') : t('equip')}</button>` : `<button class="buy" data-buy-pieces="${item.id}">${t('buy')}</button>`}
            </div>
        `;
        if (shopPieces) shopPieces.appendChild(card);
    });

    // Темы
    if (shopBoards) shopBoards.innerHTML = '';
    SHOP_ITEMS.boards.forEach(item => {
        const owned = state.ownedSkins.boards.includes(item.id);
        const equipped = state.boardTheme === item.id;
        const card = document.createElement('div');
        card.className = 'shop-card';
        const previewCls = `preview board-${item.id}`;
        card.innerHTML = `
            <div>
                <div class="shop-title">${t(item.titleKey)}</div>
                <div class="price"><span class="coin-icon">●</span>${item.price}</div>
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
                <div class="${previewCls}"></div>
                ${owned ? `<button class="equip" data-equip-board="${item.id}">${equipped ? t('equipped') : t('equip')}</button>` : `<button class="buy" data-buy-board="${item.id}">${t('buy')}</button>`}
            </div>
        `;
        if (shopBoards) shopBoards.appendChild(card);
    });

    // Слушатели магазина
    if (shopPieces) {
        shopPieces.querySelectorAll('[data-buy-pieces]').forEach(btn => btn.addEventListener('click', () => buySkin('pieces', btn.getAttribute('data-buy-pieces'))));
        shopPieces.querySelectorAll('[data-equip-pieces]').forEach(btn => btn.addEventListener('click', () => equipSkin('pieces', btn.getAttribute('data-equip-pieces'))));
    }
    if (shopBoards) {
        shopBoards.querySelectorAll('[data-buy-board]').forEach(btn => btn.addEventListener('click', () => buySkin('boards', btn.getAttribute('data-buy-board'))));
        shopBoards.querySelectorAll('[data-equip-board]').forEach(btn => btn.addEventListener('click', () => equipSkin('boards', btn.getAttribute('data-equip-board'))));
    }
}

// Логика покупки/экипировки
function getItemById(type, id) {
    return SHOP_ITEMS[type].find(i => i.id === id);
}

function buySkin(type, id) {
    const item = getItemById(type, id);
    if (!item) return;
    if (state.ownedSkins[type].includes(id)) return;
    if (state.coins < item.price) {
        toast(t('insufficientCoins'));
        return;
    }
    state.coins -= item.price;
    state.ownedSkins[type].push(id);
    if (type === 'pieces') state.piecesSkin = id;
    if (type === 'boards') state.boardTheme = id;
    saveState();
    renderAll();
    toast(t('purchaseSuccess'));
}

function equipSkin(type, id) {
    if (!state.ownedSkins[type].includes(id)) return;
    if (type === 'pieces') state.piecesSkin = id;
    if (type === 'boards') state.boardTheme = id;
    saveState();
    renderAll();
}

// Игровая логика
function onCellClick(index) {
    // Дополнительные проверки для надёжности
    if (!boardEl || state.isGameOver || state.board[index] || index < 0 || index > 8) return;

    state.board[index] = state.currentPlayer;
    playTick();
    const win = checkWin(state.board);

    if (win) {
        console.log(`Player win detected: ${state.currentPlayer} wins`);
        state.isGameOver = true;
        state.winLine = win.line;
        rewardForWin(state.currentPlayer);
        renderAll();
        saveState();
        // Уведомляем платформу об окончании игры
        if (window.__gameReadyAPI) {
            window.__gameReadyAPI.gameStopped();
            // Level up example: increment wins count
            if (state.currentPlayer === 'X') {
                state.wins = (state.wins || 0) + 1;
                if (window.__gameReadyAPI.levelUp) {
                    window.__gameReadyAPI.levelUp(state.wins);
                }
            }
        }
        scheduleAutoRestart();
        return;
    }

    if (state.board.every(Boolean)) {
        console.log(`Draw detected`);
        state.isGameOver = true;
        state.winLine = [];
        rewardForDraw();
        renderAll();
        saveState();
        // Уведомляем платформу об окончании игры
        if (window.__gameReadyAPI) {
            window.__gameReadyAPI.gameStopped();
        }
        scheduleAutoRestart();
        return;
    }

    state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
    renderAll();
    saveState();

    if (isAiTurn()) {
        setTimeout(aiMove, 220);
    }
}

function isAiTurn() {
    return state.mode.startsWith('ai') && state.currentPlayer === 'O';
}

function resetGame() {
    state.board = Array(9).fill('');
    state.currentPlayer = 'X';
    state.isGameOver = false;
    state.winLine = [];
    // Убеждаемся, что все элементы правильно сброшены
    if (boardEl) {
        boardEl.className = `board theme-${state.boardTheme}`;
    }
}

function checkWin(board) {
    const lines = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ];
    for (const line of lines) {
        const [a,b,c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { player: board[a], line };
        }
    }
    return null;
}

// Награды
function rewardForWin(player) {
    const reward = 20;
    state.coins += reward;
    console.log(`Reward for win: ${reward} coins to ${player}`);
    toast(t('winReward').replace('{reward}', reward));
}

function rewardForDraw() {
    const reward = 5;
    state.coins += reward;
    console.log(`Reward for draw: ${reward} coins`);
    toast(t('drawReward').replace('{reward}', reward));
}

// ИИ
function aiMove() {
    const empty = state.board.map((v,i)=> v ? null : i).filter(i => i !== null);
    let moveIndex = null;
    if (state.mode === 'ai-easy') {
        moveIndex = empty[Math.floor(Math.random()*empty.length)];
    } else if (state.mode === 'ai-medium') {
        moveIndex = findWinningMove('O') ?? findBlockingMove('X') ?? empty[Math.floor(Math.random()*empty.length)];
    } else {
        moveIndex = minimaxBestMove();
    }
    if (moveIndex == null) return;
    state.board[moveIndex] = 'O';
    playTick();
    const win = checkWin(state.board);
    if (win) {
        console.log(`AI win detected: ${win.player} wins`);
        state.isGameOver = true;
        state.winLine = win.line;
        renderAll();
        saveState();
        // Уведомляем платформу об окончании игры (AI win)
        if (window.__gameReadyAPI) {
            window.__gameReadyAPI.gameStopped();
        }
        scheduleAutoRestart();
        return;
    }
    if (state.board.every(Boolean)) {
        state.isGameOver = true;
        state.winLine = [];
        renderAll();
        saveState();
        scheduleAutoRestart();
        return;
    }
    state.currentPlayer = 'X';
    renderAll();
    saveState();
}

function findWinningMove(player) {
    for (let i=0;i<9;i++) {
        if (!state.board[i]) {
            state.board[i] = player;
            const win = checkWin(state.board);
            state.board[i] = '';
            if (win && win.player === player) return i;
        }
    }
    return null;
}

function findBlockingMove(enemy) {
    return findWinningMove(enemy);
}

function minimaxBestMove() {
    const best = minimax(state.board.slice(), 'O', -Infinity, Infinity);
    return best.index;
}

function minimax(board, player, alpha, beta) {
    const win = checkWin(board);
    if (win) return { score: win.player === 'O' ? 10 : -10 };
    if (board.every(Boolean)) return { score: 0 };

    const nextPlayer = player === 'O' ? 'X' : 'O';
    let best = { index: null, score: player === 'O' ? -Infinity : Infinity };
    for (let i=0;i<9;i++) {
        if (!board[i]) {
            board[i] = player;
            const res = minimax(board, nextPlayer, alpha, beta);
            board[i] = '';
            if (player === 'O') {
                if (res.score > best.score) { best = { index: i, score: res.score }; }
                alpha = Math.max(alpha, res.score);
            } else {
                if (res.score < best.score) { best = { index: i, score: res.score }; }
                beta = Math.min(beta, res.score);
            }
            if (beta <= alpha) break;
        }
    }
    return best;
}

// UI helpers
function openModal(modal) {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'false');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    modal.style.display = 'none';
    document.body.style.overflow = 'hidden';
}

// Полноэкранный режим
function requestFullscreen() {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
        elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
    } else if (elem.mozRequestFullScreen) {
        elem.mozRequestFullScreen();
    } else if (elem.msRequestFullscreen) {
        elem.msRequestFullscreen();
    }
}

function exitFullscreen() {
    if (document.exitFullscreen) {
        document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
    }
}

// Обработчик изменения полноэкранного режима
function initFullscreenHandling() {
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);
}

function handleFullscreenChange() {
    if (document.fullscreenElement || document.webkitFullscreenElement || 
        document.mozFullScreenElement || document.msFullscreenElement) {
        document.body.classList.add('fullscreen');
    } else {
        document.body.classList.remove('fullscreen');
        setTimeout(() => {
            document.body.style.height = '100vh';
            document.body.style.height = '100dvh';
            document.body.style.overflow = 'hidden';
            window.scrollTo(0, 0);
        }, 100);
    }
}

// Управление звуком
function toggleSound() {
    if (state.sound.enabled) {
        state.sound.enabled = false;
        if (masterGain) {
            masterGain.gain.value = 0;
        }
        document.getElementById('soundBtn').textContent = '🔇';
        document.getElementById('soundBtn').title = 'Включить звук';
    } else {
        state.sound.enabled = true;
        if (masterGain) {
            masterGain.gain.value = state.sound.volume;
        }
        document.getElementById('soundBtn').textContent = '🔊';
        document.getElementById('soundBtn').title = 'Выключить звук';
    }
    saveState();
}

// Управление звуком при изменении видимости
function initVisibilityAudioHandling() {
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (masterGain) {
                masterGain.gain.value = 0;
            }
            // Останавливаем фоновую музыку при скрытии страницы
            stopAmbience();
            // Останавливаем все аудио при скрытии страницы
            if (audioCtx && audioCtx.state === 'running') {
                audioCtx.suspend();
            }
        } else {
            if (masterGain) {
                masterGain.gain.value = state.sound.volume;
            }
            // Возобновляем аудио при возвращении на страницу
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            // Возобновляем фоновую музыку если звук включён
            if (state.sound.enabled) {
                startAmbience();
            }
        }
    });
}

// Предотвращение длительного нажатия и выделения
function preventLongTapSelection() {
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        return false;
    });
    
    document.addEventListener('selectstart', (e) => {
        e.preventDefault();
        return false;
    });
    
    document.addEventListener('dragstart', (e) => {
        e.preventDefault();
        return false;
    });
    
    document.addEventListener('dblclick', (e) => {
        e.preventDefault();
        return false;
    });
    
    document.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });
    
    document.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });

    // Дополнительные меры для предотвращения выделения полей
    document.addEventListener('mousedown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            e.preventDefault();
        }
    });

    // Предотвращение выделения текста
    document.addEventListener('mousedown', (e) => {
        if (e.detail > 1) {
            e.preventDefault();
        }
    });

    // Отключаем выделение для всех элементов
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';
    document.body.style.mozUserSelect = 'none';
    document.body.style.msUserSelect = 'none';

    // Предотвращение выделения при долгом нажатии на мобильных
    document.addEventListener('touchstart', (e) => {
        e.target.style.userSelect = 'none';
        e.target.style.webkitUserSelect = 'none';
    }, { passive: true });

    // Предотвращение вызова контекстного меню на длинном тапе
    let longPressTimer;
    document.addEventListener('touchstart', (e) => {
        longPressTimer = setTimeout(() => {
            e.preventDefault();
        }, 500);
    }, { passive: false });

    document.addEventListener('touchend', () => {
        clearTimeout(longPressTimer);
    });

    document.addEventListener('touchmove', () => {
        clearTimeout(longPressTimer);
    });
}

// Предотвращение прокрутки браузера
function initScrollPrevention() {
    document.addEventListener('wheel', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    document.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    document.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
            e.preventDefault();
        }
    });
    
    window.addEventListener('scroll', () => {
        window.scrollTo(0, 0);
    });
    
    window.scrollTo(0, 0);
}

function toast(text) {
    const t = document.createElement('div');
    t.textContent = text;
    t.style.position = 'fixed';
    t.style.left = '50%';
    t.style.bottom = '24px';
    t.style.transform = 'translateX(-50%)';
    t.style.background = '#1b1f36';
    t.style.color = '#e9ecf1';
    t.style.padding = '10px 14px';
    t.style.border = '1px solid rgba(255,255,255,0.12)';
    t.style.borderRadius = '10px';
    t.style.zIndex = '9999';
    document.body.appendChild(t);
    setTimeout(()=>{ t.remove(); }, 1600);
}

// Инициализация SDK Яндекс Игр с полной поддержкой API
function initYaGames() {
    // Корректная инициализация для среды Яндекс Игр, не мешает локальному запуску
    try {
        if (window.YaGames && typeof window.YaGames.init === 'function') {
            window.YaGames.init().then(ysdk => {
                window.__ysdk = ysdk;
                console.log('Yandex Games SDK initialized successfully');

                // Поддержка Game Ready API
                if (ysdk.game && typeof ysdk.game.ready === 'function') {
                    ysdk.game.ready();
                    console.log('Game Ready API: game.ready() called');
                }

                // Полная поддержка Game Ready API
                window.__gameReadyAPI = {
                    gameStarted: () => {
                        if (ysdk.game && typeof ysdk.game.gameStarted === 'function') {
                            ysdk.game.gameStarted();
                            console.log('Game Ready API: gameStarted() called');
                        }
                    },
                    gameStopped: () => {
                        if (ysdk.game && typeof ysdk.game.gameStopped === 'function') {
                            ysdk.game.gameStopped();
                            console.log('Game Ready API: gameStopped() called');
                        }
                    },
                    levelUp: (level) => {
                        if (ysdk.game && typeof ysdk.game.levelUp === 'function') {
                            ysdk.game.levelUp(level);
                            console.log('Game Ready API: levelUp() called with level:', level);
                        }
                    }
                };

                // Автоопределение языка из SDK
                if (ysdk.environment && typeof ysdk.environment.i18n === 'object') {
                    const detectedLang = ysdk.environment.i18n.lang || 'ru';
                    const supportedLang = (detectedLang === 'en') ? 'en' : 'ru';
                    if (supportedLang !== state.lang) {
                        state.lang = supportedLang;
                        updateLanguage();
                        saveState();
                        console.log('Language auto-detected and set to:', supportedLang);
                    }
                } else {
                    // Если SDK недоступен, используем язык браузера
                    const browserLang = navigator.language || navigator.userLanguage || 'ru';
                    const supportedLang = (browserLang.startsWith('en')) ? 'en' : 'ru';
                    if (supportedLang !== state.lang) {
                        state.lang = supportedLang;
                        updateLanguage();
                        saveState();
                        console.log('Language detected from browser:', supportedLang);
                    }
                }

                // Инициализация рекламы
                if (ysdk.adv) {
                    window.__yaAds = {
                        showFullscreenAdv: (callbacks = {}) => {
                            if (typeof ysdk.adv.getFullscreenAdv === 'function') {
                                ysdk.adv.getFullscreenAdv({
                                    callbacks: {
                                        onOpen: () => {
                                            console.log('Fullscreen ad opened');
                                            if (callbacks.onOpen) callbacks.onOpen();
                                        },
                                        onClose: (wasShown) => {
                                            console.log('Fullscreen ad closed, wasShown:', wasShown);
                                            if (callbacks.onClose) callbacks.onClose(wasShown);
                                        },
                                        onError: (error) => {
                                            console.error('Fullscreen ad error:', error);
                                            if (callbacks.onError) callbacks.onError(error);
                                        },
                                        onOffline: () => {
                                            console.log('Ad offline');
                                            if (callbacks.onOffline) callbacks.onOffline();
                                        }
                                    }
                                });
                            }
                        },
                        showRewardedVideo: (callbacks = {}) => {
                            if (typeof ysdk.adv.getRewardedVideo === 'function') {
                                ysdk.adv.getRewardedVideo({
                                    callbacks: {
                                        onOpen: () => {
                                            console.log('Rewarded video opened');
                                            if (callbacks.onOpen) callbacks.onOpen();
                                        },
                                        onClose: (wasShown) => {
                                            console.log('Rewarded video closed, wasShown:', wasShown);
                                            if (callbacks.onClose) callbacks.onClose(wasShown);
                                        },
                                        onError: (error) => {
                                            console.error('Rewarded video error:', error);
                                            if (callbacks.onError) callbacks.onError(error);
                                        },
                                        onRewarded: () => {
                                            console.log('Rewarded video completed');
                                            if (callbacks.onRewarded) callbacks.onRewarded();
                                        }
                                    }
                                });
                            }
                        }
                    };
                }

                // Инициализация платежей
                if (ysdk.getPayments) {
                    ysdk.getPayments().then(payments => {
                        window.__yaPayments = payments;
                        console.log('Payments initialized');
                    }).catch(error => {
                        console.error('Payments initialization error:', error);
                    });
                }

                // Инициализация лидерабордов
                if (ysdk.getLeaderboards) {
                    ysdk.getLeaderboards().then(leaderboards => {
                        window.__yaLeaderboards = leaderboards;
                        console.log('Leaderboards initialized');
                    }).catch(error => {
                        console.error('Leaderboards initialization error:', error);
                    });
                }

            }).catch(error => {
                console.error('Yandex Games SDK initialization error:', error);
            });
        } else {
            console.log('Yandex Games SDK not available (running locally)');
        }
    } catch (e) {
        console.error('Error initializing Yandex Games SDK:', e);
    }
}

// Функции меню
function startGame() {
    if (startMenu) startMenu.style.display = 'none';
    if (gameSection) gameSection.style.display = 'block';
    resetGame();
    renderAll();
    // Уведомляем платформу о начале игры
    if (window.__gameReadyAPI) {
        window.__gameReadyAPI.gameStarted();
    }
}

function backToMenu() {
    if (gameSection) gameSection.style.display = 'none';
    if (startMenu) startMenu.style.display = 'flex';
    // Останавливаем любую активную игру
    resetGame();
    renderAll();
    saveState();
}

// ---------------- РЕЖИМ СКРИНА ----------------
function initCaptureMode() {
    const params = new URLSearchParams(location.search);
    const urlCapture = params.get('capture');
    const stored = localStorage.getItem('capture_mode_enabled');
    const shouldEnable = urlCapture === '1' || stored === '1';

    const urlLang = params.get('lang');
    if (urlLang === 'en' || urlLang === 'ru') {
        state.lang = urlLang;
        updateLanguage();
        saveState();
    }

    if (shouldEnable) {
        enableCaptureMode();
    }

    // Горячая клавиша F9 — переключение режима
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F9') {
            if (document.body.classList.contains('capture-mode')) {
                disableCaptureMode();
            } else {
                enableCaptureMode();
            }
            e.preventDefault();
        }
    });
}

function enableCaptureMode() {
    // Показываем стартовое меню
    backToMenu();
    // Стабильный интерфейс без анимаций/градиентов
    if (!captureStyleNode) {
        captureStyleNode = document.createElement('style');
        captureStyleNode.id = 'capture-style';
        captureStyleNode.textContent = `
            .brand, .game-title { background: none !important; -webkit-text-fill-color: #fff !important; color: #fff !important; animation: none !important; }
            .menu-content, .board, .cell, .status { animation: none !important; }
            .cell:hover, .btn:hover { transform: none !important; box-shadow: none !important; }
            /* Белые кнопки в режиме скрина */
            .btn, .btn.primary, .btn.secondary { 
                background: #ffffff !important; 
                color: #0f1220 !important; 
                border: 2px solid #e5e7ef !important; 
                text-shadow: none !important; 
                box-shadow: none !important; 
            }
            .btn.primary.big { background: #ffffff !important; color: #0f1220 !important; }
            .icon-btn { background: #ffffff !important; color: #0f1220 !important; border-color: #e5e7ef !important; }
        `;
        document.head.appendChild(captureStyleNode);
    }
    document.body.classList.add('capture-mode');
    localStorage.setItem('capture_mode_enabled', '1');
}

function disableCaptureMode() {
    if (captureStyleNode) {
        try { captureStyleNode.remove(); } catch(e) {}
        captureStyleNode = null;
    }
    document.body.classList.remove('capture-mode');
    localStorage.removeItem('capture_mode_enabled');
    // Обновляем интерфейс к нормальному виду
    renderAll();
}

// ---------------- СКРИНШОТЫ ----------------
function initScreenshotHelpers() {
    // Глобальная функция для консоли/скриптов
    window.captureScreenshot = async (area = 'menu') => {
        try {
            await ensureHtml2Canvas();
            if (area === 'menu') {
                backToMenu();
                await waitNextFrame();
                await captureElementAsPng(document.querySelector('.start-menu') || document.body, `screenshot-menu-${state.lang}.png`);
                return;
            }
            if (area === 'game') {
                startGame();
                await waitNextFrame();
                await captureElementAsPng(document.getElementById('gameSection') || document.body, `screenshot-game-${state.lang}.png`);
                return;
            }
            await captureElementAsPng(document.body, `screenshot-${state.lang}.png`);
        } catch (e) {
            console.error('Screenshot error:', e);
        }
    };

    // F10 — сделать скрин стартового меню
    document.addEventListener('keydown', async (e) => {
        if (e.key === 'F10') {
            e.preventDefault();
            await window.captureScreenshot('menu');
        }
    });

    // ?capture=1&download=1&area=menu|game
    const params = new URLSearchParams(location.search);
    if (params.get('capture') === '1' && params.get('download') === '1') {
        const area = params.get('area') === 'game' ? 'game' : 'menu';
        // Немного подождать, чтобы применились стили/язык
        setTimeout(() => { window.captureScreenshot(area); }, 500);
    }
}

async function ensureHtml2Canvas() {
    if (html2canvasLoaded) return;
    await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
        s.async = true;
        s.onload = () => { html2canvasLoaded = true; resolve(); };
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

async function captureElementAsPng(element, filename) {
    if (!window.html2canvas) throw new Error('html2canvas not loaded');
    // Отключаем анимации для стабильного кадра
    const prevAnimation = element.style.animation;
    element.style.animation = 'none';
    await waitNextFrame();
    const canvas = await window.html2canvas(element, { backgroundColor: null, scale: 2, useCORS: true });
    element.style.animation = prevAnimation;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename || 'screenshot.png';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 0);
}

function waitNextFrame() {
    return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}

// Обработка изменения ориентации устройства
function handleOrientationChange() {
    // Небольшая задержка для завершения анимации поворота
    setTimeout(() => {
        // Перерисовка доски для корректного отображения
        if (boardEl) {
            renderBoard();
        }
        // Прокрутка к верху для лучшего пользовательского опыта
        window.scrollTo(0, 0);
    }, 300);
}

// Добавление обработчика изменения ориентации
if (window.addEventListener) {
    window.addEventListener('orientationchange', handleOrientationChange);
    window.addEventListener('resize', () => {
        // Обработка изменения размера окна
        setTimeout(() => {
            if (boardEl) {
                renderBoard();
            }
        }, 100);
    });
}

// Старт - ждём готовности DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
init();
}

// --------- АУДИО ---------
function ensureAudio() {
    if (audioCtx !== null) return;
    try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.6; // Фиксированная громкость для детей
        masterGain.connect(audioCtx.destination);
        startAmbience();
    } catch (e) {
        // аудио недоступно
    }
}



function startAmbience() {
    if (!audioCtx || ambienceNode) return;
    // Мягкий природный фон: розовый шум + медленная фильтрация (ветер/ручей)
    const bufferSize = 2 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    // Генерация розового/коричневого шума по простому фильтру
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        const brown = (lastOut + (0.02 * white)) / 1.02;
        lastOut = brown;
        output[i] = brown * 0.5; // тихо
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const lowpass = audioCtx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 800;

    const lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07; // медленная модуляция
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 600; // глубина модуляции среза
    lfo.connect(lfoGain).connect(lowpass.frequency);

    const ambGain = audioCtx.createGain();
    ambGain.gain.value = 0.15; // общий уровень амбиента

    noise.connect(lowpass).connect(ambGain).connect(masterGain);
    noise.start();
    lfo.start();
    ambienceNode = { noise, lfo, ambGain };
    startBirds();
}

function stopAmbience() {
    if (!ambienceNode) return;
    try { ambienceNode.noise.stop(); } catch(e) {}
    try { ambienceNode.lfo.stop(); } catch(e) {}
    ambienceNode = null;
    if (birdsInterval) { clearInterval(birdsInterval); birdsInterval = null; }
}

function playTick() {
    return; // звук отключён
}

function playWin() {
    return; // звук отключён
}

function playDraw() {
    return; // звук отключён
}

function chord(freqs, duration, level) {
    return; // звук отключён
}

function startBirds() {
    if (!audioCtx || birdsInterval) return;
    birdsInterval = setInterval(() => {
        if (!state.sound.enabled) return;
        // случайно проигрываем короткий щебет
        const notes = [880, 988, 1046, 784];
        const count = 2 + Math.floor(Math.random()*2);
        const base = audioCtx.currentTime;
        for (let i=0;i<count;i++) {
            const f = notes[Math.floor(Math.random()*notes.length)] * (0.9 + Math.random()*0.2);
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(f, base + i*0.08);
            g.gain.setValueAtTime(0.0001, base + i*0.08);
            g.gain.exponentialRampToValueAtTime(0.08, base + i*0.08 + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, base + i*0.08 + 0.14);
            o.connect(g).connect(masterGain);
            o.start(base + i*0.08);
            o.stop(base + i*0.08 + 0.16);
        }
    }, 3500 + Math.floor(Math.random()*2000));
}

function scheduleAutoRestart() {
    // Небольшая пауза, чтобы показать линию победы, затем перезапуск
    setTimeout(() => {
        // Показ рекламы между раундами для получения скинов
        if (window.__yaAds && typeof window.__yaAds.showFullscreenAdv === 'function') {
            window.__yaAds.showFullscreenAdv({
                onOpen: () => {
                    console.log('Ad opened between rounds');
                },
                onClose: (wasShown) => {
                    if (wasShown) {
                            // Даём бонус за просмотр рекламы
                            const bonus = Math.floor(Math.random() * 3) + 1; // 1-3 монеты
                            state.coins += bonus;
                        toast(t('winBonus').replace('{bonus}', bonus));
                            saveState();
                        console.log('Ad bonus awarded:', bonus);
                    }
                    // После рекламы перезапускаем игру
                    performAutoRestart();
                },
                onError: (error) => {
                    console.error('Ad error between rounds:', error);
                    // Если реклама не загрузилась, просто перезапускаем
                    performAutoRestart();
                },
                onOffline: () => {
                    console.log('Ad offline, skipping');
                    // Продолжаем без рекламы
                    performAutoRestart();
                }
            });
        } else {
            // Если реклама недоступна, просто перезапускаем
            console.log('Ads not available, restarting game');
            performAutoRestart();
        }
    }, 1200);
}

function performAutoRestart() {
        // Автосмена режима после каждого раунда: циклим medium -> hard
        const order = ['ai-medium','ai-hard'];
        const idx = order.indexOf(state.mode);
        state.mode = order[(idx + 1 + order.length) % order.length] || 'ai-medium';
        resetGame();
        renderAll();
        saveState();
}


