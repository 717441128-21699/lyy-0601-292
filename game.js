// 厨房大乱斗 - 游戏核心逻辑（v2.0 增强版）
// ==========================================
// 新增功能：手柄支持、真实菜谱制作、独立背包商店、精彩回放
// ==========================================

const GameState = {
    LOBBY: 'lobby',
    CHARACTER_SELECT: 'character_select',
    RECIPE_PREVIEW: 'recipe_preview',
    BATTLE: 'battle',
    PAUSED: 'paused',
    RESULT: 'result',
    SHOP: 'shop',
    RULES: 'rules',
    SPECTATE: 'spectate',
    REPLAY: 'replay'
};

const GAMEPAD_MAPPING = {
    A_BUTTON: 0, B_BUTTON: 1, X_BUTTON: 2, Y_BUTTON: 3,
    LB: 4, RB: 5, LT: 6, RT: 7,
    SELECT: 8, START: 9,
    LEFT_STICK_CLICK: 10, RIGHT_STICK_CLICK: 11,
    DPAD_UP: 12, DPAD_DOWN: 13, DPAD_LEFT: 14, DPAD_RIGHT: 15
};

const CONTROL_SCHEMES = [
    { type: 'keyboard', up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', action: 'Space', useItem: 'KeyQ', name: 'WASD' },
    { type: 'keyboard', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', action: 'Enter', useItem: 'ShiftRight', name: '方向键' },
    { type: 'keyboard', up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', action: 'KeyU', useItem: 'KeyO', name: 'IJKL' },
    { type: 'keyboard', up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', action: 'Numpad7', useItem: 'Numpad9', name: '小键盘' }
];

const CHARACTERS = [
    { id: 'chef1', name: '火爆主厨', emoji: '👨‍🍳', skill: '烹饪速度+20%', skillType: 'cook_speed', skillValue: 0.2 },
    { id: 'chef2', name: '快手刀客', emoji: '👩‍🍳', skill: '切菜速度+25%', skillType: 'cut_speed', skillValue: 0.25 },
    { id: 'chef3', name: '飞毛腿', emoji: '🧑‍🍳', skill: '移动速度+15%', skillType: 'move_speed', skillValue: 0.15 },
    { id: 'chef4', name: '清洁达人', emoji: '👨‍🍳', skill: '清洁速度+30%', skillType: 'clean_speed', skillValue: 0.3 },
    { id: 'chef5', name: '美食家', emoji: '👩‍🍳', skill: '上菜分数+15%', skillType: 'score_bonus', skillValue: 0.15 },
    { id: 'chef6', name: '幸运星', emoji: '🧑‍🍳', skill: '道具价格-20%', skillType: 'shop_discount', skillValue: 0.2 },
    { id: 'chef7', name: '铁胃王', emoji: '👨‍🍳', skill: '免疫一次负面效果', skillType: 'shield_start', skillValue: 1 },
    { id: 'chef8', name: '发明家', emoji: '👩‍🍳', skill: '初始多一个道具', skillType: 'extra_item', skillValue: 1 }
];

const RECIPES = [
    { id: 'salad', name: '蔬菜沙拉', emoji: '🥗', ingredients: ['lettuce', 'tomato', 'cucumber'], cookTime: 0, cutTime: 3, score: 15, coins: 5, difficulty: 1 },
    { id: 'soup', name: '番茄汤', emoji: '🍲', ingredients: ['tomato', 'onion', 'carrot'], cookTime: 5, cutTime: 2, score: 20, coins: 8, difficulty: 2 },
    { id: 'pasta', name: '意大利面', emoji: '🍝', ingredients: ['pasta', 'tomato', 'meat'], cookTime: 6, cutTime: 2, score: 25, coins: 10, difficulty: 2 },
    { id: 'burger', name: '汉堡包', emoji: '🍔', ingredients: ['bread', 'meat', 'lettuce'], cookTime: 4, cutTime: 1, score: 22, coins: 9, difficulty: 2 },
    { id: 'pizza', name: '披萨', emoji: '🍕', ingredients: ['dough', 'cheese', 'tomato', 'pepperoni'], cookTime: 8, cutTime: 2, score: 35, coins: 15, difficulty: 3 },
    { id: 'sushi', name: '寿司拼盘', emoji: '🍣', ingredients: ['rice', 'fish', 'seaweed'], cookTime: 0, cutTime: 5, score: 30, coins: 12, difficulty: 3 },
    { id: 'cake', name: '蛋糕', emoji: '🍰', ingredients: ['flour', 'egg', 'sugar', 'cream'], cookTime: 10, cutTime: 1, score: 40, coins: 18, difficulty: 4 },
    { id: 'steak', name: '牛排套餐', emoji: '🥩', ingredients: ['meat', 'potato', 'carrot'], cookTime: 12, cutTime: 3, score: 50, coins: 20, difficulty: 4 }
];

const INGREDIENTS = {
    lettuce: { name: '生菜', emoji: '🥬' }, tomato: { name: '番茄', emoji: '🍅' },
    cucumber: { name: '黄瓜', emoji: '🥒' }, onion: { name: '洋葱', emoji: '🧅' },
    carrot: { name: '胡萝卜', emoji: '🥕' }, pasta: { name: '意面', emoji: '🍝' },
    meat: { name: '肉排', emoji: '🥩' }, bread: { name: '面包', emoji: '🍞' },
    dough: { name: '面团', emoji: '🍞' }, cheese: { name: '奶酪', emoji: '🧀' },
    pepperoni: { name: '香肠', emoji: '🌭' }, rice: { name: '米饭', emoji: '🍚' },
    fish: { name: '鱼', emoji: '🐟' }, seaweed: { name: '海苔', emoji: '🌿' },
    flour: { name: '面粉', emoji: '🌾' }, egg: { name: '鸡蛋', emoji: '🥚' },
    sugar: { name: '糖', emoji: '🍬' }, cream: { name: '奶油', emoji: '🥛' },
    potato: { name: '土豆', emoji: '🥔' }
};

const ITEMS = [
    { id: 'freeze_pot', name: '冰冻锅', emoji: '🧊', price: 15, description: '冻结对手炉灶3秒', type: 'offensive' },
    { id: 'speed_shoes', name: '加速鞋', emoji: '👟', price: 12, description: '移动速度+50%，持续5秒', type: 'buff' },
    { id: 'swap_order', name: '偷换订单', emoji: '📋', price: 18, description: '和对手交换一个订单', type: 'offensive' },
    { id: 'clean_brush', name: '清洁刷', emoji: '🧹', price: 10, description: '瞬间清洁所有台面', type: 'utility' },
    { id: 'double_score', name: '双倍分', emoji: '⭐', price: 20, description: '下一个订单分数翻倍', type: 'buff' },
    { id: 'shield', name: '防护罩', emoji: '🛡️', price: 15, description: '免疫下一次负面效果', type: 'defense' },
    { id: 'time_extend', name: '延时器', emoji: '⏰', price: 25, description: '延长订单时间10秒', type: 'utility' },
    { id: 'instant_cook', name: '急速烹饪', emoji: '⚡', price: 22, description: '立即完成一个正在烹饪的菜', type: 'utility' }
];

const FUNNY_TITLES = [
    { id: 'fastest', name: '⚡ 闪电厨师', condition: 'most_orders' },
    { id: 'messy', name: '🌪️ 混乱制造机', condition: 'most_mess' },
    { id: 'cleanest', name: '✨ 洁癖达人', condition: 'most_clean' },
    { id: 'victim', name: '🎯 靶子选手', condition: 'most_targeted' },
    { id: 'saboteur', name: '😈 搞破坏专家', condition: 'most_offensive' },
    { id: 'runner', name: '🏃 马拉松选手', condition: 'most_distance' },
    { id: 'idle', name: '😴 划水大师', condition: 'most_idle' }
];

// ============ 手柄管理器 ============
class GamepadManager {
    constructor(game) {
        this.game = game;
        this.connectedGamepads = new Map();
        this.previousButtonStates = new Map();
        this.playerGamepadMap = new Map();
        this.characterSelectIndex = new Map();
        this.setupListeners();
        this.startPolling();
    }

    setupListeners() {
        window.addEventListener('gamepadconnected', (e) => {
            this.connectedGamepads.set(e.gamepad.index, e.gamepad);
            this.previousButtonStates.set(e.gamepad.index, new Array(20).fill(false));
            this.characterSelectIndex.set(e.gamepad.index, 0);
            this.updateGamepadStatusUI();
        });
        window.addEventListener('gamepaddisconnected', (e) => {
            this.connectedGamepads.delete(e.gamepad.index);
            this.previousButtonStates.delete(e.gamepad.index);
            this.characterSelectIndex.delete(e.gamepad.index);
            this.updateGamepadStatusUI();
        });
    }

    startPolling() {
        setInterval(() => this.poll(), 16);
    }

    poll() {
        const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
        for (let i = 0; i < gamepads.length; i++) {
            const gamepad = gamepads[i];
            if (!gamepad) continue;
            const prevStates = this.previousButtonStates.get(i) || new Array(20).fill(false);
            const newStates = gamepad.buttons.map(b => b.pressed);
            const pressedButtons = [];
            for (let b = 0; b < newStates.length; b++) {
                if (newStates[b] && !prevStates[b]) pressedButtons.push(b);
            }
            this.previousButtonStates.set(i, newStates);

            if (this.game.state === GameState.LOBBY) {
                this.handleLobbyInput(i, gamepad, pressedButtons);
            } else if (this.game.state === GameState.CHARACTER_SELECT) {
                this.handleCharacterSelectInput(i, gamepad, pressedButtons);
            } else if (this.game.state === GameState.BATTLE && !this.game.isPaused) {
                this.handleBattleInput(i, gamepad, pressedButtons);
            }
        }
    }

    handleLobbyInput(gamepadIndex, gamepad, pressedButtons) {
        if (pressedButtons.includes(GAMEPAD_MAPPING.A_BUTTON) || pressedButtons.includes(GAMEPAD_MAPPING.START)) {
            if (!this.playerGamepadMap.has(gamepadIndex)) {
                const player = this.game.addGamepadPlayer(gamepadIndex);
                if (player) this.playerGamepadMap.set(gamepadIndex, player.id);
            }
        }
        if (pressedButtons.includes(GAMEPAD_MAPPING.B_BUTTON)) {
            const playerId = this.playerGamepadMap.get(gamepadIndex);
            if (playerId) {
                this.game.removePlayer(playerId);
                this.playerGamepadMap.delete(gamepadIndex);
            }
        }
    }

    handleCharacterSelectInput(gamepadIndex, gamepad, pressedButtons) {
        const playerId = this.playerGamepadMap.get(gamepadIndex);
        if (!playerId) return;
        const player = this.game.players.find(p => p.id === playerId);
        if (!player || player.isAI) return;
        let idx = this.characterSelectIndex.get(gamepadIndex) || 0;
        if (pressedButtons.includes(GAMEPAD_MAPPING.LB) || pressedButtons.includes(GAMEPAD_MAPPING.DPAD_LEFT)) {
            idx = (idx - 1 + CHARACTERS.length) % CHARACTERS.length;
        }
        if (pressedButtons.includes(GAMEPAD_MAPPING.RB) || pressedButtons.includes(GAMEPAD_MAPPING.DPAD_RIGHT)) {
            idx = (idx + 1) % CHARACTERS.length;
        }
        this.characterSelectIndex.set(gamepadIndex, idx);
        this.game.selectCharacter(playerId, CHARACTERS[idx]);
    }

    handleBattleInput(gamepadIndex, gamepad, pressedButtons) {
        const playerId = this.playerGamepadMap.get(gamepadIndex);
        if (!playerId) return;
        const player = this.game.players.find(p => p.id === playerId);
        if (!player || player.isAI) return;

        const deadzone = 0.3;
        let vx = 0, vy = 0;
        if (gamepad.axes.length >= 2) {
            if (Math.abs(gamepad.axes[0]) > deadzone) vx = gamepad.axes[0];
            if (Math.abs(gamepad.axes[1]) > deadzone) vy = gamepad.axes[1];
        }
        if (gamepad.buttons[GAMEPAD_MAPPING.DPAD_UP].pressed) vy = -1;
        if (gamepad.buttons[GAMEPAD_MAPPING.DPAD_DOWN].pressed) vy = 1;
        if (gamepad.buttons[GAMEPAD_MAPPING.DPAD_LEFT].pressed) vx = -1;
        if (gamepad.buttons[GAMEPAD_MAPPING.DPAD_RIGHT].pressed) vx = 1;
        if (vx !== 0 && vy !== 0) {
            const len = Math.sqrt(vx*vx + vy*vy);
            vx /= len; vy /= len;
        }
        player.vx = vx; player.vy = vy;

        if (pressedButtons.includes(GAMEPAD_MAPPING.A_BUTTON)) this.game.playerAction(player);
        if (pressedButtons.includes(GAMEPAD_MAPPING.X_BUTTON) && player.inventory.length > 0) {
            this.game.useItem(player.id, 0);
        }
        if (pressedButtons.includes(GAMEPAD_MAPPING.Y_BUTTON) && this.game.state === GameState.BATTLE && !this.game.isPaused) {
            this.game.openShop();
        }
        if (pressedButtons.includes(GAMEPAD_MAPPING.START)) this.game.pauseGame();
    }

    updateGamepadStatusUI() {
        const el = document.getElementById('connected-gamepads');
        if (!el) return;
        const count = this.connectedGamepads.size;
        if (count === 0) {
            el.textContent = '无（连接手柄后按A键加入）';
        } else {
            const names = [];
            this.connectedGamepads.forEach((gp, idx) => {
                const inUse = this.playerGamepadMap.has(idx);
                names.push(`#${idx + 1}${inUse ? '(已加入)' : ''}`);
            });
            el.textContent = names.join(', ');
        }
    }

    hasAvailableGamepad() {
        for (const [index] of this.connectedGamepads) {
            if (!this.playerGamepadMap.has(index)) return index;
        }
        return -1;
    }
}

// ============ 回放系统 ============
class ReplaySystem {
    constructor(game) {
        this.game = game;
        this.recordings = [];
        this.frameBuffer = [];
        this.maxFrames = 60 * 60 * 10;
        this.replayState = {
            isPlaying: false, isPaused: false, currentTime: 0,
            frames: [], highlight: null
        };
        this.animationFrame = null;
        this.lastReplayTime = 0;
    }

    startRecordingFrame() {
        if (this.game.state !== GameState.BATTLE || this.game.isPaused) return;
        const snapshot = {
            time: this.game.timeRemaining,
            scores: { red: this.game.scores.red, blue: this.game.scores.blue },
            players: this.game.players.map(p => ({
                id: p.id, team: p.team, x: p.x, y: p.y,
                hasItem: p.hasItem ? { emoji: p.hasItem.emoji, name: p.hasItem.name || '' } : null
            })),
            stations: this.game.kitchenStations.map(s => ({
                id: s.id, type: s.type, team: s.team, x: s.x, y: s.y,
                isOnFire: s.isOnFire || false, isCooking: s.isCooking || false
            })),
            currentEvent: this.game.currentEvent
        };
        this.frameBuffer.push(snapshot);
        if (this.frameBuffer.length > this.maxFrames) this.frameBuffer.shift();
    }

    captureHighlight(icon, text, eventType = 'general', eventData = null) {
        const framesAround = 180;
        const startIdx = Math.max(0, this.frameBuffer.length - framesAround);
        const highlightFrames = this.frameBuffer.slice(startIdx);
        const highlightId = `hl_${Date.now()}_${Math.random()}`;
        const recording = {
            id: highlightId, icon, text, eventType, eventData,
            startScores: { red: this.game.scores.red, blue: this.game.scores.blue },
            triggerTime: this.game.timeRemaining,
            preFrames: JSON.parse(JSON.stringify(highlightFrames)),
            postFrames: [], recordPostFrames: true, postFramesRemaining: 180
        };
        this.recordings.push(recording);
        if (this.recordings.length > 10) this.recordings.shift();
        return recording;
    }

    updatePostRecordings() {
        this.recordings.forEach(rec => {
            if (rec.recordPostFrames && rec.postFramesRemaining > 0) {
                if (this.frameBuffer.length > 0) {
                    rec.postFrames.push(JSON.parse(JSON.stringify(this.frameBuffer[this.frameBuffer.length - 1])));
                }
                rec.postFramesRemaining--;
                if (rec.postFramesRemaining <= 0) rec.recordPostFrames = false;
            }
        });
    }

    getHighlightRecording(highlightId) {
        return this.recordings.find(r => r.id === highlightId);
    }

    getAllHighlights() {
        return this.recordings.map(r => ({ id: r.id, icon: r.icon, text: r.text, time: r.triggerTime }));
    }

    loadReplay(highlightId) {
        const rec = this.getHighlightRecording(highlightId);
        if (!rec) return false;
        this.replayState.highlight = rec;
        this.replayState.frames = [...rec.preFrames, ...rec.postFrames];
        this.replayState.currentTime = 0;
        this.replayState.isPlaying = false;
        this.replayState.isPaused = true;
        this.renderReplayUI();
        this.renderReplayFrame(0);
        return true;
    }

    play() {
        if (this.replayState.frames.length === 0) return;
        this.replayState.isPlaying = true;
        this.replayState.isPaused = false;
        this.lastReplayTime = performance.now();
        this.animationLoop();
    }

    pause() {
        this.replayState.isPlaying = false;
        this.replayState.isPaused = true;
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    }

    restart() {
        this.replayState.currentTime = 0;
        this.renderReplayFrame(0);
        this.play();
    }

    seekTo(progress) {
        const frameIndex = Math.floor((progress / 100) * (this.replayState.frames.length - 1));
        this.replayState.currentTime = frameIndex / 60;
        this.renderReplayFrame(frameIndex);
        this.updateReplayProgress();
    }

    animationLoop() {
        if (!this.replayState.isPlaying) return;
        const now = performance.now();
        const delta = (now - this.lastReplayTime) / 1000;
        this.lastReplayTime = now;
        this.replayState.currentTime += delta;
        const totalDuration = this.replayState.frames.length / 60;
        if (this.replayState.currentTime >= totalDuration) {
            this.replayState.currentTime = totalDuration;
            this.replayState.isPlaying = false;
            this.replayState.isPaused = true;
        }
        const frameIndex = Math.min(Math.floor(this.replayState.currentTime * 60), this.replayState.frames.length - 1);
        this.renderReplayFrame(frameIndex);
        this.updateReplayProgress();
        if (this.replayState.isPlaying) {
            this.animationFrame = requestAnimationFrame(() => this.animationLoop());
        }
    }

    renderReplayFrame(frameIndex) {
        const frame = this.replayState.frames[frameIndex];
        const canvas = document.getElementById('replay-canvas');
        if (!canvas || !frame) return;
        canvas.innerHTML = '';

        frame.stations.forEach(station => {
            const el = document.createElement('div');
            el.className = 'replay-station';
            el.style.left = `${(station.x / 610) * 100}%`;
            el.style.top = `${(station.y / 450) * 100}%`;
            let emoji = '';
            switch(station.type) {
                case 'ingredient': emoji = '🥬'; break;
                case 'cutting': emoji = '🔪'; break;
                case 'stove': emoji = station.isOnFire ? '🔥' : '🍳'; break;
                case 'serving': emoji = '📋'; break;
                case 'cleaning': emoji = '🧽'; break;
                case 'trash': emoji = '🗑️'; break;
            }
            el.textContent = emoji;
            if (station.isOnFire) {
                el.style.background = 'rgba(255, 100, 100, 0.5)';
            }
            canvas.appendChild(el);
        });

        for (let i = 0; i <= frameIndex; i += 3) {
            const trailFrame = this.replayState.frames[i];
            if (!trailFrame) continue;
            trailFrame.players.forEach(p => {
                const trail = document.createElement('div');
                trail.className = `replay-trail team-${p.team}`;
                trail.style.left = `${(p.x / 610) * 100}%`;
                trail.style.top = `${(p.y / 450) * 100}%`;
                trail.style.opacity = 0.05 + (i / frameIndex) * 0.3;
                canvas.appendChild(trail);
            });
        }

        frame.players.forEach(p => {
            const playerEl = this.game.players.find(gp => gp.id === p.id);
            const el = document.createElement('div');
            el.className = `replay-player team-${p.team}`;
            el.style.left = `calc(${(p.x / 610) * 100}% - 12px)`;
            el.style.top = `calc(${(p.y / 450) * 100}% - 12px)`;
            const label = document.createElement('div');
            label.className = 'replay-player-label';
            label.textContent = playerEl ? playerEl.character?.emoji || '👤' : '👤';
            el.appendChild(label);
            if (p.hasItem && p.hasItem.emoji) {
                const itemEl = document.createElement('div');
                itemEl.style.position = 'absolute';
                itemEl.style.top = '-22px';
                itemEl.style.right = '-12px';
                itemEl.style.fontSize = '14px';
                itemEl.textContent = p.hasItem.emoji;
                el.appendChild(itemEl);
            }
            canvas.appendChild(el);
        });

        if (frame.currentEvent) {
            const marker = document.createElement('div');
            marker.className = 'replay-event-marker';
            marker.style.left = '50%';
            marker.style.top = '10px';
            marker.style.transform = 'translateX(-50%)';
            const eventNames = { 'fire': '🔥 火警！', 'power_out': '💡 停电！', 'rat': '🐀 老鼠出没！' };
            marker.textContent = eventNames[frame.currentEvent] || frame.currentEvent;
            canvas.appendChild(marker);
        }
    }

    renderReplayUI() {
        const rec = this.replayState.highlight;
        if (!rec) return;
        document.getElementById('replay-title').textContent = `${rec.icon} ${rec.text}`;
        document.getElementById('replay-event-info').textContent =
            '💫 精彩时刻回放：红点/蓝点为玩家位置，半透明轨迹显示移动路径，亮点为事件区域';
        const firstFrame = rec.preFrames[0];
        if (firstFrame) {
            document.getElementById('replay-red-score').textContent = firstFrame.scores.red;
            document.getElementById('replay-blue-score').textContent = firstFrame.scores.blue;
            document.getElementById('replay-time').textContent =
                `${Math.floor(firstFrame.time / 60)}:${String(Math.floor(firstFrame.time % 60)).padStart(2, '0')}`;
        }
        this.updateReplayProgress();
    }

    updateReplayProgress() {
        const totalDuration = this.replayState.frames.length / 60;
        const progress = totalDuration > 0 ? (this.replayState.currentTime / totalDuration) * 100 : 0;
        const slider = document.getElementById('replay-slider');
        const progressEl = document.getElementById('replay-progress');
        if (slider) slider.value = progress;
        if (progressEl) {
            progressEl.textContent =
                `${progress.toFixed(0)}% (${this.replayState.currentTime.toFixed(1)}s / ${totalDuration.toFixed(1)}s)`;
        }
        const frameIndex = Math.min(Math.floor(this.replayState.currentTime * 60), this.replayState.frames.length - 1);
        const frame = this.replayState.frames[frameIndex];
        if (frame) {
            document.getElementById('replay-red-score').textContent = frame.scores.red;
            document.getElementById('replay-blue-score').textContent = frame.scores.blue;
            document.getElementById('replay-time').textContent =
                `${Math.floor(frame.time / 60)}:${String(Math.floor(frame.time % 60)).padStart(2, '0')}`;
        }
    }

    destroy() {
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    }

    clearAll() {
        this.recordings = [];
        this.frameBuffer = [];
        this.destroy();
    }
}

// ============ 主游戏类 ============
class KitchenGame {
    constructor() {
        this.state = GameState.LOBBY;
        this.prevState = GameState.LOBBY;
        this.isPaused = false;
        this.isSpectating = false;
        this.players = [];
        this.nextPlayerId = 1;
        this.keyboardSchemeIndex = 0;
        this.scores = { red: 0, blue: 0 };
        this.timeRemaining = 120;
        this.kitchenStations = [];
        this.orders = [];
        this.nextOrderId = 1;
        this.gameLoop = null;
        this.lastFrameTime = 0;
        this.eventTimer = 0;
        this.currentEvent = null;
        this.eventDuration = 0;
        this.currentEventDuration = 0;
        this.settings = {
            roundDuration: 120,
            teamSize: 2,
            winScore: 100,
            randomEvents: true
        };
        this.shopSelectedTeam = 'red';
        this.shopSelectedPlayerId = null;
        this.stats = {};
        this.winStreak = { red: 0, blue: 0 };
        this.pressedKeys = new Set();
        this.gamepadManager = new GamepadManager(this);
        this.replaySystem = new ReplaySystem(this);
        this.setupEventListeners();
        this.updateLobbyUI();
    }

    setupEventListeners() {
        document.getElementById('add-player-btn').onclick = () => this.addKeyboardPlayer();
        document.getElementById('add-gamepad-btn').onclick = () => {
            const idx = this.gamepadManager.hasAvailableGamepad();
            if (idx >= 0) {
                const player = this.addGamepadPlayer(idx);
                if (player) this.gamepadManager.playerGamepadMap.set(idx, player.id);
            } else {
                alert('没有可用的手柄，请先连接手柄并按A键');
            }
        };
        document.getElementById('add-ai-btn').onclick = () => this.addAI();
        document.getElementById('rules-btn').onclick = () => {
            this.closeAllModals();
            document.getElementById('rules-screen').classList.add('active');
        };
        document.getElementById('start-game-btn').onclick = () => this.startCharacterSelect();
        document.getElementById('close-rules-btn').onclick = () => this.closeRules();
        document.getElementById('back-to-lobby-btn').onclick = () => this.backToLobby();
        document.getElementById('confirm-characters-btn').onclick = () => this.startRecipePreview();
        document.getElementById('start-battle-btn').onclick = () => this.startBattle();
        document.getElementById('shop-btn').onclick = () => this.openShop();
        document.getElementById('close-shop-btn').onclick = () => this.closeShop();
        document.getElementById('shop-team-red').onclick = () => this.selectShopTeam('red');
        document.getElementById('shop-team-blue').onclick = () => this.selectShopTeam('blue');
        document.getElementById('pause-btn').onclick = () => this.pauseGame();
        document.getElementById('spectate-btn').onclick = () => this.toggleSpectate();
        document.getElementById('resume-btn').onclick = () => this.resumeGame();
        document.getElementById('quit-game-btn').onclick = () => this.quitToLobby();
        document.getElementById('play-again-btn').onclick = () => this.rematch();
        document.getElementById('back-to-lobby-from-result-btn').onclick = () => this.quitToLobby();
        document.getElementById('close-replay-btn').onclick = () => this.closeReplay();
        document.getElementById('replay-play-btn').onclick = () => this.replaySystem.play();
        document.getElementById('replay-pause-btn').onclick = () => this.replaySystem.pause();
        document.getElementById('replay-restart-btn').onclick = () => this.replaySystem.restart();
        document.getElementById('replay-slider').oninput = (e) => this.replaySystem.seekTo(parseFloat(e.target.value));

        document.addEventListener('keydown', (e) => {
            this.pressedKeys.add(e.code);
            if (this.isSpectating) {
                this.toggleSpectate();
                return;
            }
            if (this.state === GameState.BATTLE && !this.isPaused) {
                this.handleBattleKeyDown(e);
            }
        });
        document.addEventListener('keyup', (e) => {
            this.pressedKeys.delete(e.code);
            if (this.state === GameState.BATTLE && !this.isPaused) {
                this.handleBattleKeyUp(e);
            }
        });
    }

    closeAllModals() {
        document.querySelectorAll('.modal-screen').forEach(m => {
            m.classList.remove('active');
            m.classList.remove('show');
        });
        document.getElementById('shop-screen').classList.remove('active');
        document.getElementById('rules-screen').classList.remove('active');
        document.getElementById('replay-modal').classList.remove('active');
        document.getElementById('replay-modal').classList.add('hidden');
        document.getElementById('replay-modal').style.display = 'none';
        document.getElementById('pause-modal').classList.remove('active');
    }

    showScreen(screenName) {
        const modalScreens = [GameState.SHOP, GameState.RULES, GameState.REPLAY];
        const mainScreens = [GameState.LOBBY, GameState.CHARACTER_SELECT, GameState.RECIPE_PREVIEW, GameState.BATTLE, GameState.RESULT];
        if (mainScreens.includes(screenName)) {
            this.prevState = screenName;
            this.closeAllModals();
            document.querySelectorAll('.screen:not(.modal-screen)').forEach(s => s.classList.remove('active'));
        }
        const map = {
            [GameState.LOBBY]: 'lobby-screen',
            [GameState.CHARACTER_SELECT]: 'character-select-screen',
            [GameState.RECIPE_PREVIEW]: 'recipe-screen',
            [GameState.BATTLE]: 'battle-screen',
            [GameState.RESULT]: 'result-screen'
        };
        const modalMap = {
            [GameState.SHOP]: 'shop-screen',
            [GameState.RULES]: 'rules-screen'
        };
        if (map[screenName]) {
            const el = document.getElementById(map[screenName]);
            if (el) el.classList.add('active');
        }
        if (modalMap[screenName]) {
            document.querySelectorAll('.modal-screen').forEach(m => m.classList.remove('active'));
            const el = document.getElementById(modalMap[screenName]);
            if (el) el.classList.add('active');
        }
        this.state = screenName;
    }

    addKeyboardPlayer() {
        if (this.keyboardSchemeIndex >= CONTROL_SCHEMES.length) {
            alert('键盘玩家已达上限（最多4人）');
            return null;
        }
        const team = this.players.filter(p => p.team === 'red').length <=
                     this.players.filter(p => p.team === 'blue').length ? 'red' : 'blue';
        const scheme = CONTROL_SCHEMES[this.keyboardSchemeIndex];
        const player = {
            id: this.nextPlayerId++,
            name: `玩家${this.keyboardSchemeIndex + 1}`,
            team,
            isAI: false,
            controlType: 'keyboard',
            controlScheme: scheme,
            character: null,
            x: team === 'red' ? 80 : 530,
            y: 225,
            vx: 0, vy: 0,
            hasItem: null,
            inventory: [],
            coins: 10,
            speedBoost: 0,
            hasShield: false,
            doubleScore: false,
            distanceMoved: 0,
            ordersCompleted: 0,
            targetedCount: 0,
            offensiveCount: 0,
            idleTime: 0,
            lastActionTime: 0
        };
        this.players.push(player);
        this.keyboardSchemeIndex++;
        this.stats[player.id] = { orders: 0, cleanups: 0, messes: 0, distance: 0, idle: 0, targeted: 0, offensive: 0 };
        this.updateLobbyUI();
        return player;
    }

    addGamepadPlayer(gamepadIndex) {
        const team = this.players.filter(p => p.team === 'red').length <=
                     this.players.filter(p => p.team === 'blue').length ? 'red' : 'blue';
        const player = {
            id: this.nextPlayerId++,
            name: `手柄玩家${this.gamepadManager.connectedGamepads.size}`,
            team,
            isAI: false,
            controlType: 'gamepad',
            gamepadIndex,
            character: null,
            x: team === 'red' ? 80 : 530,
            y: 225,
            vx: 0, vy: 0,
            hasItem: null,
            inventory: [],
            coins: 10,
            speedBoost: 0,
            hasShield: false,
            doubleScore: false,
            distanceMoved: 0,
            ordersCompleted: 0,
            targetedCount: 0,
            offensiveCount: 0,
            idleTime: 0,
            lastActionTime: 0
        };
        this.players.push(player);
        this.stats[player.id] = { orders: 0, cleanups: 0, messes: 0, distance: 0, idle: 0, targeted: 0, offensive: 0 };
        this.updateLobbyUI();
        this.gamepadManager.updateGamepadStatusUI();
        return player;
    }

    addAI() {
        const team = this.players.filter(p => p.team === 'red').length <=
                     this.players.filter(p => p.team === 'blue').length ? 'red' : 'blue';
        const aiChar = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
        const player = {
            id: this.nextPlayerId++,
            name: `AI厨师${this.players.filter(p => p.isAI).length + 1}`,
            team,
            isAI: true,
            controlType: 'ai',
            character: aiChar,
            x: team === 'red' ? 80 : 530,
            y: 225,
            vx: 0, vy: 0,
            hasItem: null,
            inventory: [],
            coins: 10,
            speedBoost: 0,
            hasShield: false,
            doubleScore: false,
            aiTarget: null,
            aiState: 'idle',
            aiTimer: 0,
            distanceMoved: 0,
            ordersCompleted: 0
        };
        this.players.push(player);
        this.stats[player.id] = { orders: 0, cleanups: 0, messes: 0, distance: 0, idle: 0, targeted: 0, offensive: 0 };
        this.updateLobbyUI();
        return player;
    }

    removePlayer(playerId) {
        const idx = this.players.findIndex(p => p.id === playerId);
        if (idx < 0) return;
        const player = this.players[idx];
        if (player.controlType === 'keyboard') this.keyboardSchemeIndex--;
        if (player.controlType === 'gamepad') {
            for (const [gpIdx, pId] of this.gamepadManager.playerGamepadMap) {
                if (pId === playerId) this.gamepadManager.playerGamepadMap.delete(gpIdx);
            }
            this.gamepadManager.updateGamepadStatusUI();
        }
        this.players.splice(idx, 1);
        delete this.stats[playerId];
        this.updateLobbyUI();
    }

    updateLobbyUI() {
        const list = document.getElementById('players-list');
        if (!list) return;
        list.innerHTML = '';
        this.players.forEach(player => {
            const card = document.createElement('div');
            card.className = `player-card team-${player.team}`;
            const controlType = player.isAI ? '🤖 AI' : (player.controlType === 'gamepad' ? '🎮 手柄' : `⌨️ ${player.controlScheme?.name || '键盘'}`);
            card.innerHTML = `
                <div class="player-avatar">${player.character?.emoji || '👤'}</div>
                <div class="player-info">
                    <div class="player-name">${player.name}</div>
                    <div class="player-type">${controlType} · ${player.team === 'red' ? '🔴 红队' : '🔵 蓝队'}</div>
                </div>
                <div class="player-controls">
                    <span class="team-badge ${player.team}">${player.team === 'red' ? '红' : '蓝'}</span>
                    ${!player.isAI ? `<button class="btn btn-small btn-danger" data-remove="${player.id}">✕</button>` : ''}
                </div>
            `;
            list.appendChild(card);
        });
        list.querySelectorAll('[data-remove]').forEach(btn => {
            btn.onclick = () => this.removePlayer(parseInt(btn.dataset.remove));
        });
    }

    startCharacterSelect() {
        if (this.players.length < 2) {
            alert('至少需要2名玩家才能开始游戏！');
            return;
        }
        const redCount = this.players.filter(p => p.team === 'red').length;
        const blueCount = this.players.filter(p => p.team === 'blue').length;
        if (redCount === 0 || blueCount === 0) {
            alert('红队和蓝队都至少需要1名玩家！');
            return;
        }
        this.settings.roundDuration = parseInt(document.getElementById('round-duration').value);
        this.settings.teamSize = parseInt(document.getElementById('team-size').value);
        this.settings.winScore = parseInt(document.getElementById('win-score').value);
        this.settings.randomEvents = document.getElementById('random-events').checked;
        this.players.forEach((p, i) => {
            if (!p.character) p.character = CHARACTERS[i % CHARACTERS.length];
            if (p.character?.skillType === 'shield_start') p.hasShield = true;
            if (p.character?.skillType === 'extra_item' && p.inventory.length === 0) {
                const randomItem = ITEMS[Math.floor(Math.random() * ITEMS.length)];
                p.inventory.push({ ...randomItem });
            }
        });
        this.renderCharacterSelect();
        this.showScreen(GameState.CHARACTER_SELECT);
    }

    renderCharacterSelect() {
        const container = document.getElementById('character-select-content');
        container.innerHTML = '';
        this.players.forEach(player => {
            const section = document.createElement('div');
            section.style.marginBottom = '30px';
            section.innerHTML = `
                <h3 style="margin-bottom: 15px; color: ${player.team === 'red' ? '#eb3349' : '#4facfe'};">
                    ${player.character?.emoji || '👤'} ${player.name} (${player.team === 'red' ? '🔴 红队' : '🔵 蓝队'})
                </h3>
            `;
            const grid = document.createElement('div');
            grid.className = 'character-grid';
            CHARACTERS.forEach(char => {
                const card = document.createElement('div');
                const isSelected = player.character?.id === char.id;
                const isDisabled = this.players.some(p => p.id !== player.id && p.character?.id === char.id);
                card.className = `character-card${isSelected ? ' selected' : ''}${isDisabled ? ' disabled' : ''}`;
                card.innerHTML = `
                    <div class="character-emoji">${char.emoji}</div>
                    <div class="character-name">${char.name}</div>
                    <div class="character-skill">${char.skill}</div>
                `;
                if (!player.isAI && !isDisabled) {
                    card.onclick = () => this.selectCharacter(player.id, char);
                }
                grid.appendChild(card);
            });
            section.appendChild(grid);
            container.appendChild(section);
        });
    }

    selectCharacter(playerId, character) {
        const player = this.players.find(p => p.id === playerId);
        if (!player || player.isAI) return;
        if (this.players.some(p => p.id !== playerId && p.character?.id === character.id)) return;
        player.character = character;
        if (this.state === GameState.CHARACTER_SELECT) this.renderCharacterSelect();
        this.updateLobbyUI();
    }

    startRecipePreview() {
        const unselected = this.players.filter(p => !p.character);
        if (unselected.length > 0) {
            alert('还有玩家没有选择角色！');
            return;
        }
        this.showScreen(GameState.RECIPE_PREVIEW);
        this.renderRecipeList();
        let prepTime = 10;
        const timerEl = document.getElementById('recipe-timer');
        timerEl.textContent = `准备时间: ${prepTime}`;
        const prepTimer = setInterval(() => {
            if (this.state !== GameState.RECIPE_PREVIEW) {
                clearInterval(prepTimer);
                return;
            }
            prepTime--;
            timerEl.textContent = `准备时间: ${prepTime}`;
            if (prepTime <= 0) {
                clearInterval(prepTimer);
                this.startBattle();
            }
        }, 1000);
    }

    renderRecipeList() {
        const list = document.getElementById('recipe-list');
        list.innerHTML = '';
        RECIPES.slice(0, 4).forEach(recipe => {
            const card = document.createElement('div');
            card.className = 'recipe-card';
            const ingHtml = recipe.ingredients.map(id => {
                const ing = INGREDIENTS[id];
                return `<span class="ingredient-tag">${ing.emoji} ${ing.name}</span>`;
            }).join('');
            card.innerHTML = `
                <div class="recipe-icon">${recipe.emoji}</div>
                <div class="recipe-info">
                    <div class="recipe-name">${recipe.name} (${'⭐'.repeat(recipe.difficulty)})</div>
                    <div class="recipe-ingredients">${ingHtml}</div>
                    <div style="margin-top: 8px; font-size: 12px; color: #666;">
                        🔪 切菜: ${recipe.cutTime}s · 🍳 烹饪: ${recipe.cookTime}s
                    </div>
                </div>
                <div class="recipe-score">
                    <span class="score-value">${recipe.score}</span>
                    <span class="score-label">分 · ${recipe.coins}💰</span>
                </div>
            `;
            list.appendChild(card);
        });
    }

    startBattle() {
        this.timeRemaining = this.settings.roundDuration;
        this.scores = { red: 0, blue: 0 };
        this.currentEvent = null;
        this.eventTimer = 15;
        this.replaySystem.clearAll();
        this.orders = [];
        this.kitchenStations = this.createKitchenStations();
        this.players.forEach(p => {
            p.x = p.team === 'red' ? 80 : 530;
            p.y = 225;
            p.vx = 0; p.vy = 0;
            p.hasItem = null;
            p.speedBoost = 0;
            p.doubleScore = false;
            if (p.character?.skillType === 'shield_start') p.hasShield = true;
            this.stats[p.id] = { orders: 0, cleanups: 0, messes: 0, distance: 0, idle: 0, targeted: 0, offensive: 0 };
        });
        ['red', 'blue'].forEach(team => {
            for (let i = 0; i < 2; i++) this.addOrder(team);
        });
        this.showScreen(GameState.BATTLE);
        this.renderKitchen();
        this.renderPlayerHUDs();
        this.renderOrders();
        this.lastFrameTime = performance.now();
        if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
        this.gameLoop = requestAnimationFrame((t) => this.gameUpdate(t));
    }

    createKitchenStations() {
        const stations = [];
        const neededIngredients = new Set();
        RECIPES.forEach(r => r.ingredients.forEach(ing => neededIngredients.add(ing)));
        const allIngredientIds = [...neededIngredients];
        const extraIngredients = Object.keys(INGREDIENTS).filter(id => !neededIngredients.has(id));
        const stationIngredients = [...allIngredientIds, ...extraIngredients];
        const positions = [
            { x: 20, y: 20 }, { x: 75, y: 20 }, { x: 130, y: 20 }, { x: 185, y: 20 }, { x: 240, y: 20 },
            { x: 20, y: 70 }, { x: 240, y: 70 },
            { x: 370, y: 20 }, { x: 425, y: 20 }, { x: 480, y: 20 }, { x: 535, y: 20 }, { x: 590, y: 20 },
            { x: 370, y: 70 }, { x: 590, y: 70 },
            { x: 20, y: 340 }, { x: 75, y: 340 }, { x: 130, y: 340 }, { x: 185, y: 340 }, { x: 240, y: 340 },
            { x: 20, y: 390 }, { x: 240, y: 390 },
            { x: 370, y: 340 }, { x: 425, y: 340 }, { x: 480, y: 340 }, { x: 535, y: 340 }, { x: 590, y: 340 },
            { x: 370, y: 390 }, { x: 590, y: 390 }
        ];
        for (let i = 0; i < positions.length && i < stationIngredients.length; i++) {
            const ingId = stationIngredients[i];
            const ing = INGREDIENTS[ingId];
            stations.push({
                id: `ing_${i}`,
                type: 'ingredient',
                x: positions[i].x,
                y: positions[i].y,
                ingredientId: ingId,
                emoji: ing.emoji
            });
        }
        stations.push({ id: 'cut_red', type: 'cutting', team: 'red', x: 285, y: 105, ingredients: [], targetRecipe: null, isCutting: false, cutProgress: 0, cutTime: 0 });
        stations.push({ id: 'cut_blue', type: 'cutting', team: 'blue', x: 330, y: 105, ingredients: [], targetRecipe: null, isCutting: false, cutProgress: 0, cutTime: 0 });
        stations.push({ id: 'stove_red1', type: 'stove', team: 'red', x: 170, y: 165, ingredients: [], targetRecipe: null, isCooking: false, cookProgress: 0, cookTime: 0, isOnFire: false, isFrozen: false, frozenTime: 0 });
        stations.push({ id: 'stove_red2', type: 'stove', team: 'red', x: 250, y: 165, ingredients: [], targetRecipe: null, isCooking: false, cookProgress: 0, cookTime: 0, isOnFire: false, isFrozen: false, frozenTime: 0 });
        stations.push({ id: 'stove_blue1', type: 'stove', team: 'blue', x: 365, y: 165, ingredients: [], targetRecipe: null, isCooking: false, cookProgress: 0, cookTime: 0, isOnFire: false, isFrozen: false, frozenTime: 0 });
        stations.push({ id: 'stove_blue2', type: 'stove', team: 'blue', x: 445, y: 165, ingredients: [], targetRecipe: null, isCooking: false, cookProgress: 0, cookTime: 0, isOnFire: false, isFrozen: false, frozenTime: 0 });
        stations.push({ id: 'serve_red', type: 'serving', team: 'red', x: 205, y: 295, hasDish: null });
        stations.push({ id: 'serve_blue', type: 'serving', team: 'blue', x: 405, y: 295, hasDish: null });
        stations.push({ id: 'clean_red', type: 'cleaning', team: 'red', x: 85, y: 230, isDirty: false, cleanProgress: 0 });
        stations.push({ id: 'clean_blue', type: 'cleaning', team: 'blue', x: 525, y: 230, isDirty: false, cleanProgress: 0 });
        stations.push({ id: 'trash_red', type: 'trash', team: 'red', x: 85, y: 295 });
        stations.push({ id: 'trash_blue', type: 'trash', team: 'blue', x: 525, y: 295 });
        return stations;
    }

    addOrder(team) {
        const availableRecipes = RECIPES.filter(r => !this.orders.some(o => o.team === team && o.recipe.id === r.id));
        const recipe = availableRecipes.length > 0
            ? availableRecipes[Math.floor(Math.random() * availableRecipes.length)]
            : RECIPES[Math.floor(Math.random() * RECIPES.length)];
        const order = {
            id: this.nextOrderId++,
            team,
            recipe,
            timeRemaining: 45 + recipe.difficulty * 10,
            maxTime: 45 + recipe.difficulty * 10,
            completed: false
        };
        this.orders.push(order);
        return order;
    }

    renderKitchen() {
        const area = document.getElementById('kitchen-area');
        area.innerHTML = '';
        this.kitchenStations.forEach(station => {
            const el = document.createElement('div');
            el.className = `kitchen-station ${station.type}`;
            el.id = `station-${station.id}`;
            el.style.left = `${station.x}px`;
            el.style.top = `${station.y}px`;
            if (station.team) el.classList.add(`team-${station.team}`);
            this.updateStationVisual(el, station);
            area.appendChild(el);
        });
        this.players.forEach(player => {
            const el = document.createElement('div');
            el.className = `player-character team-${player.team}`;
            el.id = `player-${player.id}`;
            el.style.left = `${player.x}px`;
            el.style.top = `${player.y}px`;
            el.textContent = player.character?.emoji || '👤';
            area.appendChild(el);
        });
        const orderBar = document.createElement('div');
        orderBar.className = 'order-bar';
        orderBar.id = 'order-bar';
        area.appendChild(orderBar);
    }

    updateStationVisual(el, station) {
        let content = '';
        switch (station.type) {
            case 'ingredient':
                content = station.emoji;
                break;
            case 'cutting':
                if (station.isCutting) {
                    el.classList.add('cooking');
                    const slots = this.renderIngredientSlots(station);
                    content = `🔪${slots}<div class="station-progress"><div class="station-progress-bar" style="width:${(station.cutProgress / Math.max(station.cutTime, 0.01)) * 100}%"></div></div>`;
                } else if (station.ingredients && station.ingredients.length > 0) {
                    const slots = this.renderIngredientSlots(station);
                    content = `🔪${slots}`;
                } else {
                    content = '🔪';
                }
                break;
            case 'stove':
                if (station.isOnFire) {
                    el.classList.add('fire');
                    content = '🔥';
                } else if (station.isFrozen) {
                    content = '🧊';
                } else if (station.isCooking) {
                    el.classList.add('cooking');
                    const slots = this.renderIngredientSlots(station);
                    content = `🍳${slots}<div class="station-progress"><div class="station-progress-bar" style="width:${(station.cookProgress / Math.max(station.cookTime, 0.01)) * 100}%"></div></div>`;
                } else if (station.ingredients && station.ingredients.length > 0) {
                    const slots = this.renderIngredientSlots(station);
                    content = `🍳${slots}`;
                } else {
                    content = '🍳';
                }
                break;
            case 'serving':
                content = station.hasDish ? station.hasDish.emoji : '📋';
                break;
            case 'cleaning':
                content = station.isDirty ? '🍽️' : '🧽';
                if (station.isDirty && station.cleanProgress > 0) {
                    content += `<div class="station-progress"><div class="station-progress-bar" style="width:${station.cleanProgress * 50}%"></div></div>`;
                }
                break;
            case 'trash':
                content = '🗑️';
                break;
        }
        el.innerHTML = content;
    }

    renderIngredientSlots(station) {
        let html = '<div style="position:absolute;bottom:30px;left:50%;transform:translateX(-50%);display:flex;">';
        const needed = station.targetRecipe ? station.targetRecipe.ingredients.length : 3;
        for (let i = 0; i < needed; i++) {
            const filled = station.ingredients && station.ingredients[i];
            const emoji = filled ? (INGREDIENTS[station.ingredients[i]]?.emoji || '📦') : '';
            html += `<div class="ingredient-slot ${filled ? 'filled' : ''}">${emoji}</div>`;
        }
        html += '</div>';
        return html;
    }

    renderPlayerHUDs() {
        const container = document.getElementById('player-huds');
        container.innerHTML = '';
        this.players.forEach(player => {
            const hud = document.createElement('div');
            hud.className = `player-hud team-${player.team}`;
            const itemsHtml = player.inventory.slice(0, 4).map((item, idx) =>
                `<div class="hud-item" data-player="${player.id}" data-item="${idx}" title="${item.name}">${item.emoji}</div>`
            ).join('');
            hud.innerHTML = `
                <div class="hud-avatar">${player.character?.emoji || '👤'}</div>
                <div class="hud-info">
                    <div class="hud-name">${player.name}</div>
                    <div class="hud-stats">
                        <span class="hud-stat">💰${player.coins}</span>
                        <span class="hud-stat">📦${player.hasItem ? INGREDIENTS[player.hasItem.id]?.emoji || '🍽️' : '—'}</span>
                        ${player.speedBoost > 0 ? '<span class="hud-stat">👟</span>' : ''}
                        ${player.hasShield ? '<span class="hud-stat">🛡️</span>' : ''}
                        ${player.doubleScore ? '<span class="hud-stat">⭐</span>' : ''}
                    </div>
                </div>
                <div class="hud-items">${itemsHtml}</div>
            `;
            container.appendChild(hud);
        });
        container.querySelectorAll('.hud-item[data-item]').forEach(el => {
            el.onclick = () => {
                const pid = parseInt(el.dataset.player);
                const iid = parseInt(el.dataset.item);
                this.useItem(pid, iid);
            };
        });
    }

    renderOrders() {
        const bar = document.getElementById('order-bar');
        if (!bar) return;
        bar.innerHTML = '';
        this.orders.filter(o => !o.completed).forEach(order => {
            const ticket = document.createElement('div');
            ticket.className = `order-ticket team-${order.team}${order.timeRemaining < 15 ? ' urgent' : ''}`;
            const ingHtml = order.recipe.ingredients.map(id => INGREDIENTS[id]?.emoji || '?').join('');
            ticket.innerHTML = `
                <div class="order-dish">${order.recipe.emoji}</div>
                <div class="order-name">${order.recipe.name}</div>
                <div>${ingHtml}</div>
                <div class="order-timer">⏱️ ${Math.ceil(order.timeRemaining)}s</div>
            `;
            bar.appendChild(ticket);
        });
    }

    handleBattleKeyDown(e) {
        this.players.forEach(player => {
            if (player.isAI || player.controlType !== 'keyboard' || !player.controlScheme) return;
            const scheme = player.controlScheme;
            if (e.code === scheme.action) { this.playerAction(player); e.preventDefault(); }
            if (e.code === scheme.useItem && player.inventory.length > 0) { this.useItem(player.id, 0); e.preventDefault(); }
        });
        if (e.code === 'Escape') this.pauseGame();
    }

    handleBattleKeyUp(e) {
    }

    getPlayerVelocityFromKeys(player) {
        if (!player.controlScheme || player.isAI) return { vx: 0, vy: 0 };
        const scheme = player.controlScheme;
        let vx = 0, vy = 0;
        if (this.pressedKeys.has(scheme.up)) vy -= 1;
        if (this.pressedKeys.has(scheme.down)) vy += 1;
        if (this.pressedKeys.has(scheme.left)) vx -= 1;
        if (this.pressedKeys.has(scheme.right)) vx += 1;
        if (vx !== 0 && vy !== 0) {
            const len = Math.sqrt(vx * vx + vy * vy);
            vx /= len; vy /= len;
        }
        return { vx, vy };
    }

    getNearestStation(player) {
        let nearest = null;
        let minDist = 60;
        for (const station of this.kitchenStations) {
            const dx = (station.x + 40) - (player.x + 25);
            const dy = (station.y + 40) - (player.y + 25);
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < minDist) {
                minDist = dist;
                nearest = station;
            }
        }
        return nearest;
    }

    playerAction(player) {
        const station = this.getNearestStation(player);
        if (!station) return;
        switch (station.type) {
            case 'ingredient': this.pickupIngredient(player, station); break;
            case 'cutting': this.interactCutting(player, station); break;
            case 'stove': this.interactStove(player, station); break;
            case 'serving': this.serveDish(player, station); break;
            case 'cleaning': this.cleanStation(player, station); break;
            case 'trash': this.trashItem(player, station); break;
        }
    }

    pickupIngredient(player, station) {
        if (player.hasItem) { this.showFloatingText(player.x, player.y, '手上已有物品', 'negative'); return; }
        player.hasItem = { type: 'ingredient', id: station.ingredientId, emoji: station.emoji };
        this.showFloatingText(player.x, player.y, `+${station.emoji}`, 'positive');
    }

    interactCutting(player, station) {
        if (station.team !== player.team) { this.showFloatingText(player.x, player.y, '这是对方的切菜台！', 'negative'); return; }
        if (station.isCutting) { this.showFloatingText(player.x, player.y, '正在切菜中...', 'negative'); return; }

        if (!player.hasItem && station.ingredients.length > 0 && !station.isCutting) {
            if (!station.targetRecipe) {
                this.showFloatingText(player.x, player.y, '需要先放入食材！', 'negative');
                return;
            }
            station.isCutting = true;
            station.cutProgress = 0;
            const speedBonus = player.character?.skillType === 'cut_speed' ? (1 - player.character.skillValue) : 1;
            station.cutTime = station.targetRecipe.cutTime * speedBonus;
            this.showFloatingText(player.x, player.y, '开始切菜！🔪', 'positive');
            return;
        }

        if (player.hasItem && player.hasItem.type === 'ingredient') {
            if (!station.targetRecipe) {
                const matchingOrder = this.orders.find(o => o.team === player.team && !o.completed &&
                    o.recipe.ingredients.includes(player.hasItem.id));
                if (matchingOrder) {
                    station.targetRecipe = matchingOrder.recipe;
                    station.ingredients = [];
                } else {
                    this.showFloatingText(player.x, player.y, '没有需要这个食材的订单', 'negative');
                    return;
                }
            }
            const neededIngredients = station.targetRecipe.ingredients;
            const nextNeededIdx = station.ingredients.length;
            if (nextNeededIdx >= neededIngredients.length) {
                this.showFloatingText(player.x, player.y, '食材已凑齐，开始切吧！', 'negative');
                return;
            }
            if (player.hasItem.id !== neededIngredients[nextNeededIdx]) {
                const ingName = INGREDIENTS[neededIngredients[nextNeededIdx]]?.name || neededIngredients[nextNeededIdx];
                this.showFloatingText(player.x, player.y, `需要${ingName}！`, 'negative');
                return;
            }
            station.ingredients.push(player.hasItem.id);
            this.showFloatingText(player.x, player.y, `放入${player.hasItem.emoji}`, 'positive');
            player.hasItem = null;
            if (station.ingredients.length === neededIngredients.length) {
                this.showFloatingText(station.x, station.y, '食材齐全！按操作开始切', 'positive');
            }
            return;
        }

        if (!player.hasItem) {
            this.showFloatingText(player.x, player.y, '需要拿食材！', 'negative');
        }
    }

    interactStove(player, station) {
        if (station.team !== player.team) { this.showFloatingText(player.x, player.y, '这是对方的炉灶！', 'negative'); return; }
        if (station.isOnFire) {
            station.isOnFire = false;
            this.showFloatingText(player.x, player.y, '🔥已扑灭！', 'positive');
            return;
        }
        if (station.isFrozen) { this.showFloatingText(player.x, player.y, '炉灶被冰冻了！', 'negative'); return; }

        if (player.hasItem && player.hasItem.type === 'cut_ingredients') {
            if (station.isCooking || station.ingredients.length > 0) {
                this.showFloatingText(player.x, player.y, '炉灶正在使用！', 'negative');
                return;
            }
            station.targetRecipe = player.hasItem.recipe;
            station.ingredients = [...player.hasItem.ingredients];
            station.isCooking = true;
            station.cookProgress = 0;
            const speedBonus = player.character?.skillType === 'cook_speed' ? (1 - player.character.skillValue) : 1;
            station.cookTime = station.targetRecipe.cookTime * speedBonus;
            player.hasItem = null;
            this.showFloatingText(player.x, player.y, '开始烹饪！🍳', 'positive');
            return;
        }

        if (!player.hasItem && station.isCooking === false && station.targetRecipe && station.ingredients.length > 0) {
            const speedBonus = player.character?.skillType === 'cook_speed' ? (1 - player.character.skillValue) : 1;
            station.cookTime = station.targetRecipe.cookTime * speedBonus;
            station.isCooking = true;
            station.cookProgress = 0;
            this.showFloatingText(player.x, player.y, '开始烹饪！🍳', 'positive');
            return;
        }

        if (!player.hasItem && station.targetRecipe && !station.isCooking && station.ingredients.length === station.targetRecipe.ingredients.length) {
            player.hasItem = { type: 'dish', recipe: station.targetRecipe, emoji: station.targetRecipe.emoji };
            this.showFloatingText(player.x, player.y, `拿起${station.targetRecipe.emoji}`, 'positive');
            station.ingredients = [];
            station.targetRecipe = null;
            const cleanStation = this.kitchenStations.find(s => s.type === 'cleaning' && s.team === player.team);
            if (cleanStation) cleanStation.isDirty = true;
            return;
        }

        if (player.hasItem && player.hasItem.type === 'ingredient') {
            this.showFloatingText(player.x, player.y, '先去切菜台切配！', 'negative');
            return;
        }
    }

    serveDish(player, station) {
        if (station.team !== player.team) { this.showFloatingText(player.x, player.y, '这是对方的出菜口！', 'negative'); return; }
        if (!player.hasItem || player.hasItem.type !== 'dish') {
            this.showFloatingText(player.x, player.y, '没有菜可上！', 'negative');
            return;
        }
        const matchingOrder = this.orders.find(o =>
            o.team === player.team && !o.completed && o.recipe.id === player.hasItem.recipe.id);
        if (!matchingOrder) {
            this.showFloatingText(player.x, player.y, '没有匹配的订单！', 'negative');
            return;
        }
        matchingOrder.completed = true;
        let scoreGain = player.hasItem.recipe.score;
        const scoreBonus = player.character?.skillType === 'score_bonus' ? (1 + player.character.skillValue) : 1;
        if (player.doubleScore) { scoreGain *= 2; player.doubleScore = false; }
        scoreGain = Math.floor(scoreGain * scoreBonus);
        const coinGain = player.hasItem.recipe.coins;
        this.scores[player.team] += scoreGain;
        player.coins += coinGain;
        if (this.stats[player.id]) this.stats[player.id].orders++;
        this.showFloatingText(player.x, player.y, `+${scoreGain}分 +${coinGain}💰`, 'positive');
        this.replaySystem.captureHighlight('✅', `${player.name}完成${player.hasItem.recipe.name}！+${scoreGain}分`, 'serve', { playerId: player.id, score: scoreGain });
        player.hasItem = null;
        const teamOrders = this.orders.filter(o => o.team === player.team && !o.completed).length;
        if (teamOrders < 3) this.addOrder(player.team);
    }

    cleanStation(player, station) {
        if (station.team !== player.team) return;
        if (!station.isDirty) { this.showFloatingText(player.x, player.y, '已经很干净了', 'negative'); return; }
        const speedBonus = player.character?.skillType === 'clean_speed' ? (1 + player.character.skillValue) : 1;
        station.cleanProgress += 0.5 * speedBonus;
        if (station.cleanProgress >= 2) {
            station.isDirty = false;
            station.cleanProgress = 0;
            if (this.stats[player.id]) this.stats[player.id].cleanups++;
            this.showFloatingText(player.x, player.y, '清洁完成！🧽', 'positive');
        }
    }

    trashItem(player, station) {
        if (player.hasItem) {
            player.hasItem = null;
            this.showFloatingText(player.x, player.y, '已丢弃', 'negative');
        }
    }

    gameUpdate(timestamp) {
        if (this.state !== GameState.BATTLE || this.isPaused) {
            this.gameLoop = requestAnimationFrame((t) => this.gameUpdate(t));
            return;
        }
        const dt = Math.min((timestamp - this.lastFrameTime) / 1000, 0.1);
        this.lastFrameTime = timestamp;

        this.timeRemaining -= dt;
        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.endBattle();
            return;
        }
        document.getElementById('battle-time').textContent =
            `${Math.floor(this.timeRemaining / 60)}:${String(Math.floor(this.timeRemaining % 60)).padStart(2, '0')}`;
        document.getElementById('red-score').textContent = this.scores.red;
        document.getElementById('blue-score').textContent = this.scores.blue;

        this.updatePlayers(dt);
        this.updateStations(dt);
        this.updateOrders(dt);
        this.updateEvents(dt);
        this.updateAIs(dt);
        this.replaySystem.startRecordingFrame();
        this.replaySystem.updatePostRecordings();
        this.updateVisuals();

        this.gameLoop = requestAnimationFrame((t) => this.gameUpdate(t));
    }

    updatePlayers(dt) {
        this.players.forEach(player => {
            if (player.isAI) return;
            let vx = player.vx, vy = player.vy;
            if (player.controlType === 'keyboard') {
                const vel = this.getPlayerVelocityFromKeys(player);
                vx = vel.vx; vy = vel.vy;
            }
            const baseSpeed = player.character?.skillType === 'move_speed' ? 180 * (1 + player.character.skillValue) : 180;
            const speed = player.speedBoost > 0 ? baseSpeed * 1.5 : baseSpeed;
            const dx = vx * speed * dt;
            const dy = vy * speed * dt;
            player.x = Math.max(10, Math.min(560, player.x + dx));
            player.y = Math.max(10, Math.min(400, player.y + dy));
            if (player.speedBoost > 0) player.speedBoost = Math.max(0, player.speedBoost - dt);
            if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
                if (this.stats[player.id]) this.stats[player.id].distance += Math.sqrt(dx * dx + dy * dy);
            } else {
                if (this.stats[player.id]) this.stats[player.id].idle += dt;
            }
        });
    }

    updateStations(dt) {
        this.kitchenStations.forEach(station => {
            const el = document.getElementById(`station-${station.id}`);
            if (station.type === 'cutting' && station.isCutting) {
                station.cutProgress += dt;
                if (station.cutProgress >= station.cutTime) {
                    station.isCutting = false;
                    station.cutProgress = 0;
                    this.showFloatingText(station.x, station.y, '切菜完成！', 'positive');
                }
            }
            if (station.type === 'stove') {
                if (station.isFrozen) {
                    station.frozenTime -= dt;
                    if (station.frozenTime <= 0) { station.isFrozen = false; station.frozenTime = 0; }
                }
                if (station.isCooking && !station.isFrozen) {
                    station.cookProgress += dt;
                    if (station.cookProgress >= station.cookTime) {
                        station.isCooking = false;
                        station.cookProgress = 0;
                        this.showFloatingText(station.x, station.y, `${station.targetRecipe.emoji}做好了！`, 'positive');
                    }
                    if (Math.random() < 0.0005 && !station.isOnFire) {
                        station.isOnFire = true;
                        this.replaySystem.captureHighlight('🔥', `${station.team === 'red' ? '红队' : '蓝队'}炉灶起火！`, 'fire');
                    }
                }
                if (station.isOnFire) {
                    if (Math.random() < 0.002) this.scores[station.team] = Math.max(0, this.scores[station.team] - 1);
                }
            }
            if (el) this.updateStationVisual(el, station);
        });
    }

    updateOrders(dt) {
        let needRender = false;
        this.orders.forEach(order => {
            if (!order.completed) {
                order.timeRemaining -= dt;
                if (order.timeRemaining <= 0) {
                    order.completed = true;
                    this.scores[order.team] = Math.max(0, this.scores[order.team] - 5);
                    this.showFloatingText(305, 80, `订单超时！-5分`, 'negative');
                    if (this.orders.filter(o => o.team === order.team && !o.completed).length < 3) {
                        this.addOrder(order.team);
                    }
                    needRender = true;
                }
            }
        });
        if (needRender) this.renderOrders();
        const activeOrders = this.orders.filter(o => !o.completed);
        if (activeOrders.length > 0 && Math.random() < 0.01) this.renderOrders();
    }

    updateEvents(dt) {
        if (!this.settings.randomEvents) return;
        const banner = document.getElementById('event-banner');
        if (this.currentEvent) {
            this.eventDuration -= dt;
            if (this.eventDuration <= 0) {
                this.currentEvent = null;
                banner.classList.add('hidden');
                document.getElementById('kitchen-area').classList.remove('power-out');
                this.eventTimer = 15 + Math.random() * 10;
            }
        } else {
            this.eventTimer -= dt;
            if (this.eventTimer <= 0) {
                const events = ['fire', 'power_out', 'rat'];
                const ev = events[Math.floor(Math.random() * events.length)];
                this.currentEvent = ev;
                this.eventDuration = 8;
                const eventNames = { 'fire': '🔥 火警！小心炉灶起火！', 'power_out': '💡 停电！视野变暗！', 'rat': '🐀 老鼠出没！小心食材！' };
                banner.textContent = eventNames[ev];
                banner.classList.remove('hidden');
                this.replaySystem.captureHighlight('⚠️', eventNames[ev], 'event');
                if (ev === 'power_out') document.getElementById('kitchen-area').classList.add('power-out');
                if (ev === 'fire') {
                    const stoves = this.kitchenStations.filter(s => s.type === 'stove' && s.isCooking);
                    if (stoves.length > 0) stoves[Math.floor(Math.random() * stoves.length)].isOnFire = true;
                }
                if (ev === 'rat') {
                    this.players.forEach(p => {
                        if (p.hasItem && p.hasItem.type === 'ingredient' && Math.random() < 0.3) {
                            this.showFloatingText(p.x, p.y, '🐀 老鼠偷走了食材！', 'negative');
                            p.hasItem = null;
                        }
                    });
                }
            }
        }
    }

    updateAIs(dt) {
        this.players.filter(p => p.isAI).forEach(ai => this.updateAI(ai, dt));
    }

    updateAI(ai, dt) {
        ai.aiTimer -= dt;
        if (ai.aiItemCooldown === undefined) ai.aiItemCooldown = 0;
        ai.aiItemCooldown = Math.max(0, ai.aiItemCooldown - dt);
        if (ai.inventory.length > 0 && ai.aiItemCooldown <= 0 && Math.random() < 0.005) {
            const itemToUse = this.pickAIItem(ai);
            if (itemToUse >= 0) {
                this.useItem(ai.id, itemToUse);
                ai.aiItemCooldown = 8 + Math.random() * 5;
            }
        }
        const baseSpeed = ai.character?.skillType === 'move_speed' ? 150 * (1 + ai.character.skillValue) : 150;
        if (!ai.aiTarget || ai.aiTimer <= 0) {
            ai.aiTarget = this.pickAITarget(ai);
            ai.aiTimer = 1 + Math.random() * 1.5;
        }
        if (ai.aiTarget) {
            const dx = ai.aiTarget.x - ai.x;
            const dy = ai.aiTarget.y - ai.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 45) {
                this.playerAction(ai);
                ai.aiTarget = null;
            } else {
                ai.x += (dx / dist) * baseSpeed * dt;
                ai.y += (dy / dist) * baseSpeed * dt;
            }
        }
    }

    pickAIItem(ai) {
        const enemyTeam = ai.team === 'red' ? 'blue' : 'red';
        const enemyCooking = this.kitchenStations.some(s => s.type === 'stove' && s.team === enemyTeam && s.isCooking);
        const myCooking = this.kitchenStations.some(s => s.type === 'stove' && s.team === ai.team && s.isCooking);
        const myUrgentOrder = this.orders.some(o => o.team === ai.team && !o.completed && o.timeRemaining < 15);
        for (let i = 0; i < ai.inventory.length; i++) {
            const item = ai.inventory[i];
            if (item.id === 'freeze_pot' && enemyCooking && Math.random() < 0.7) return i;
            if (item.id === 'speed_shoes' && !ai.speedBoost && Math.random() < 0.5) return i;
            if (item.id === 'instant_cook' && myCooking && Math.random() < 0.8) return i;
            if (item.id === 'time_extend' && myUrgentOrder && Math.random() < 0.8) return i;
            if (item.id === 'double_score' && !ai.doubleScore && Math.random() < 0.4) return i;
            if (item.id === 'shield' && !ai.hasShield && Math.random() < 0.3) return i;
        }
        if (ai.inventory.length > 0 && Math.random() < 0.3) return 0;
        return -1;
    }

    pickAITarget(ai) {
        if (!ai.hasItem) {
            const myOrder = this.orders.find(o => o.team === ai.team && !o.completed);
            if (myOrder) {
                const cuttingStation = this.kitchenStations.find(s => s.type === 'cutting' && s.team === ai.team);
                if (cuttingStation && cuttingStation.targetRecipe && cuttingStation.ingredients.length < cuttingStation.targetRecipe.ingredients.length && !cuttingStation.isCutting) {
                    const nextIngId = cuttingStation.targetRecipe.ingredients[cuttingStation.ingredients.length];
                    const ingStation = this.kitchenStations.find(s => s.type === 'ingredient' && s.ingredientId === nextIngId);
                    if (ingStation) return { x: ingStation.x + 40, y: ingStation.y + 40 };
                }
                const firstIngId = myOrder.recipe.ingredients[0];
                const ingStation = this.kitchenStations.find(s => s.type === 'ingredient' && s.ingredientId === firstIngId);
                if (ingStation) return { x: ingStation.x + 40, y: ingStation.y + 40 };
            }
        } else if (ai.hasItem.type === 'ingredient') {
            const cuttingStation = this.kitchenStations.find(s => s.type === 'cutting' && s.team === ai.team);
            if (cuttingStation) return { x: cuttingStation.x + 40, y: cuttingStation.y + 40 };
        }
        const cuttingStation = this.kitchenStations.find(s => s.type === 'cutting' && s.team === ai.team);
        if (cuttingStation && cuttingStation.targetRecipe && !cuttingStation.isCutting &&
            cuttingStation.ingredients.length === cuttingStation.targetRecipe.ingredients.length) {
            return { x: cuttingStation.x + 40, y: cuttingStation.y + 40 };
        }
        if (ai.hasItem && ai.hasItem.type === 'cut_ingredients') {
            const stove = this.kitchenStations.find(s => s.type === 'stove' && s.team === ai.team && !s.isCooking && s.ingredients.length === 0);
            if (stove) return { x: stove.x + 40, y: stove.y + 40 };
        }
        const readyStove = this.kitchenStations.find(s => s.type === 'stove' && s.team === ai.team && s.targetRecipe && !s.isCooking && s.ingredients.length === s.targetRecipe.ingredients.length);
        if (readyStove && !ai.hasItem) return { x: readyStove.x + 40, y: readyStove.y + 40 };
        if (ai.hasItem && ai.hasItem.type === 'dish') {
            const serving = this.kitchenStations.find(s => s.type === 'serving' && s.team === ai.team);
            if (serving) return { x: serving.x + 40, y: serving.y + 40 };
        }
        const ingredient = this.kitchenStations.find(s => s.type === 'ingredient');
        return ingredient ? { x: ingredient.x + 40, y: ingredient.y + 40 } : { x: 305, y: 225 };
    }

    updateVisuals() {
        this.players.forEach(player => {
            const el = document.getElementById(`player-${player.id}`);
            if (el) {
                el.style.left = `${player.x}px`;
                el.style.top = `${player.y}px`;
                el.classList.toggle('has-item', !!player.hasItem);
                el.classList.toggle('speed-boost', player.speedBoost > 0);
                el.classList.toggle('shielded', player.hasShield);
            }
        });
        if (Math.random() < 0.2) this.renderPlayerHUDs();
    }

    showFloatingText(x, y, text, type = 'positive') {
        const area = document.getElementById('kitchen-area');
        if (!area) return;
        const el = document.createElement('div');
        el.className = `floating-text ${type}`;
        el.style.left = `${x + 10}px`;
        el.style.top = `${y - 10}px`;
        el.textContent = text;
        area.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    }

    useItem(playerId, itemIndex) {
        const player = this.players.find(p => p.id === playerId);
        if (!player || !player.inventory[itemIndex]) return;
        const item = player.inventory[itemIndex];
        const enemyTeam = player.team === 'red' ? 'blue' : 'red';
        switch (item.id) {
            case 'freeze_pot':
                const enemyStoves = this.kitchenStations.filter(s => s.type === 'stove' && s.team === enemyTeam);
                enemyStoves.forEach(s => { s.isFrozen = true; s.frozenTime = 3; });
                this.replaySystem.captureHighlight('🧊', `${player.name}冰冻了${enemyTeam === 'red' ? '红队' : '蓝队'}的炉灶！`, 'item');
                break;
            case 'speed_shoes':
                player.speedBoost = 5;
                break;
            case 'swap_order':
                const myOrder = this.orders.find(o => o.team === player.team && !o.completed);
                const enemyOrder = this.orders.find(o => o.team === enemyTeam && !o.completed);
                if (myOrder && enemyOrder) {
                    const temp = myOrder.recipe;
                    myOrder.recipe = enemyOrder.recipe;
                    enemyOrder.recipe = temp;
                    this.renderOrders();
                }
                break;
            case 'clean_brush':
                this.kitchenStations.filter(s => s.type === 'cleaning' && s.team === player.team).forEach(s => {
                    s.isDirty = false; s.cleanProgress = 0;
                });
                break;
            case 'double_score':
                player.doubleScore = true;
                break;
            case 'shield':
                player.hasShield = true;
                break;
            case 'time_extend':
                this.orders.filter(o => o.team === player.team && !o.completed).forEach(o => {
                    o.timeRemaining += 10;
                });
                this.renderOrders();
                break;
            case 'instant_cook':
                const cookingStove = this.kitchenStations.find(s => s.type === 'stove' && s.team === player.team && s.isCooking);
                if (cookingStove) { cookingStove.cookProgress = cookingStove.cookTime; }
                break;
        }
        if (this.stats[player.id]) this.stats[player.id].offensive++;
        player.inventory.splice(itemIndex, 1);
        this.showFloatingText(player.x, player.y, `使用${item.emoji}`, 'positive');
        this.renderPlayerHUDs();
    }

    openShop() {
        this.isPaused = true;
        this.closeAllModals();
        document.getElementById('shop-screen').classList.add('active');
        this.selectShopTeam(this.shopSelectedTeam);
        this.renderShop();
    }

    closeShop() {
        this.isPaused = false;
        this.closeAllModals();
        this.state = GameState.BATTLE;
        this.lastFrameTime = performance.now();
    }

    closeRules() {
        this.closeAllModals();
        this.state = this.prevState;
    }

    openReplay(highlightId) {
        if (!this.replaySystem.loadReplay(highlightId)) {
            alert('回放数据不存在');
            return;
        }
        const modal = document.getElementById('replay-modal');
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
        modal.classList.add('active');
    }

    selectShopTeam(team) {
        this.shopSelectedTeam = team;
        document.getElementById('shop-team-red').classList.toggle('active', team === 'red');
        document.getElementById('shop-team-blue').classList.toggle('active', team === 'blue');
        const teamPlayers = this.players.filter(p => p.team === team);
        if (teamPlayers.length > 0) {
            const humanPlayer = teamPlayers.find(p => !p.isAI);
            if (humanPlayer) {
                this.shopSelectedPlayerId = humanPlayer.id;
            } else {
                this.shopSelectedPlayerId = teamPlayers[0].id;
            }
        } else {
            this.shopSelectedPlayerId = null;
        }
        this.renderShop();
    }

    renderShop() {
        const player = this.players.find(p => p.id === this.shopSelectedPlayerId);
        if (player) {
            document.getElementById('shop-coins-display').textContent = player.coins;
            const aiTag = player.isAI ? ' (AI)' : '';
            document.getElementById('shop-current-player').textContent = `${player.character?.emoji || '👤'} ${player.name}${aiTag}`;
            const invHtml = player.inventory.length > 0
                ? player.inventory.map(i => `${i.emoji}${i.name}`).join('、')
                : '（空）';
            document.getElementById('shop-player-inventory').textContent = invHtml;
        } else {
            document.getElementById('shop-coins-display').textContent = '0';
            document.getElementById('shop-current-player').textContent = '-- 无可购买玩家 --';
            document.getElementById('shop-player-inventory').textContent = '（空）';
        }
        const container = document.getElementById('shop-items');
        container.innerHTML = '';
        const teamPlayerOptions = this.players.filter(p => p.team === this.shopSelectedTeam);
        if (teamPlayerOptions.length > 1) {
            const selector = document.createElement('div');
            selector.className = 'shop-player-select';
            teamPlayerOptions.forEach(p => {
                const opt = document.createElement('div');
                const aiTag = p.isAI ? ' (AI)' : '';
                opt.className = `player-option${p.id === this.shopSelectedPlayerId ? ' selected' : ''}`;
                opt.textContent = `${p.character?.emoji || '👤'} ${p.name}${aiTag} (💰${p.coins})`;
                opt.onclick = () => { this.shopSelectedPlayerId = p.id; this.renderShop(); };
                selector.appendChild(opt);
            });
            container.appendChild(selector);
        }
        ITEMS.forEach(item => {
            const card = document.createElement('div');
            const discount = player?.character?.skillType === 'shop_discount' ? (1 - player.character.skillValue) : 1;
            const finalPrice = Math.floor(item.price * discount);
            const canAfford = player && player.coins >= finalPrice;
            const invFull = player && player.inventory.length >= 5;
            const disabled = !player || !canAfford || invFull;
            card.className = `shop-item${disabled ? ' disabled' : ''}`;
            card.innerHTML = `
                <div class="shop-item-icon">${item.emoji}</div>
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-desc">${item.description}</div>
                <div class="shop-item-price">💰 ${finalPrice}</div>
            `;
            if (!disabled) {
                card.onclick = () => this.buyItem(player, item, finalPrice);
            }
            container.appendChild(card);
        });
    }

    buyItem(player, item, price) {
        if (player.coins < price) return;
        if (player.inventory.length >= 5) return;
        player.coins -= price;
        player.inventory.push({ ...item });
        this.showFloatingText(305, 225, `${player.name}购买了${item.emoji}`, 'positive');
        this.renderShop();
    }

    pauseGame() {
        if (this.state !== GameState.BATTLE) return;
        this.isPaused = true;
        document.getElementById('pause-modal').classList.add('active');
    }

    resumeGame() {
        this.isPaused = false;
        document.getElementById('pause-modal').classList.remove('active');
    }

    toggleSpectate() {
        this.isSpectating = !this.isSpectating;
        document.getElementById('spectate-overlay').classList.toggle('hidden', !this.isSpectating);
    }

    backToLobby() {
        this.players = [];
        this.nextPlayerId = 1;
        this.keyboardSchemeIndex = 0;
        this.showScreen(GameState.LOBBY);
        this.updateLobbyUI();
    }

    quitToLobby() {
        if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
        this.isPaused = false;
        this.isSpectating = false;
        this.players = [];
        this.nextPlayerId = 1;
        this.keyboardSchemeIndex = 0;
        this.gamepadManager.playerGamepadMap.clear();
        this.gamepadManager.updateGamepadStatusUI();
        this.closeAllModals();
        document.getElementById('spectate-overlay').classList.add('hidden');
        this.showScreen(GameState.LOBBY);
        this.updateLobbyUI();
    }

    endBattle() {
        if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
        const winner = this.scores.red > this.scores.blue ? 'red' : (this.scores.blue > this.scores.red ? 'blue' : 'tie');
        if (winner === 'red') { this.winStreak.red++; this.winStreak.blue = 0; }
        else if (winner === 'blue') { this.winStreak.blue++; this.winStreak.red = 0; }
        else { this.winStreak.red = 0; this.winStreak.blue = 0; }
        this.showResult(winner);
    }

    rematch() {
        this.players.forEach(p => {
            p.coins = 10;
            p.inventory = [];
            p.hasShield = p.character?.skillType === 'shield_start';
            p.doubleScore = false;
            p.speedBoost = 0;
            p.hasItem = null;
            if (p.character?.skillType === 'extra_item') {
                const randomItem = ITEMS[Math.floor(Math.random() * ITEMS.length)];
                p.inventory.push({ ...randomItem });
            }
        });
        this.startBattle();
    }

    showResult(winner) {
        this.showScreen(GameState.RESULT);
        const title = document.getElementById('result-title');
        const winnerDisplay = document.getElementById('winner-display');
        if (winner === 'red') { title.textContent = '🎉 红队获胜！'; winnerDisplay.textContent = '🔴 红队胜利！'; }
        else if (winner === 'blue') { title.textContent = '🎉 蓝队获胜！'; winnerDisplay.textContent = '🔵 蓝队胜利！'; }
        else { title.textContent = '🤝 平局！'; winnerDisplay.textContent = '势均力敌！'; }
        document.getElementById('red-final-score').textContent = this.scores.red;
        document.getElementById('blue-final-score').textContent = this.scores.blue;

        ['red', 'blue'].forEach(team => {
            const container = document.getElementById(`${team}-players-stats`);
            container.innerHTML = '';
            this.players.filter(p => p.team === team).forEach(p => {
                const s = this.stats[p.id] || { orders: 0, cleanups: 0, distance: 0, idle: 0, offensive: 0 };
                const row = document.createElement('div');
                row.className = 'player-stat-row';
                row.innerHTML = `
                    <span class="player-stat-name">${p.character?.emoji || '👤'} ${p.name}</span>
                    <span class="player-stat-detail">完成${s.orders}单 · 清洁${s.cleanups}次 · 💰${p.coins}</span>
                `;
                container.appendChild(row);
            });
        });

        this.renderAwards();
        this.renderStreak();
        this.renderHighlights();
    }

    renderAwards() {
        const container = document.getElementById('awards-list');
        container.innerHTML = '';
        const playerStats = this.players.map(p => ({
            player: p, stats: this.stats[p.id] || { orders: 0, cleanups: 0, messes: 0, distance: 0, idle: 0, targeted: 0, offensive: 0 }
        }));
        const awards = [
            { id: 'most_orders', name: '⚡ 闪电厨师', get: () => playerStats.reduce((a, b) => (a.stats.orders || 0) > (b.stats.orders || 0) ? a : b) },
            { id: 'most_clean', name: '✨ 洁癖达人', get: () => playerStats.reduce((a, b) => (a.stats.cleanups || 0) > (b.stats.cleanups || 0) ? a : b) },
            { id: 'most_distance', name: '🏃 马拉松选手', get: () => playerStats.reduce((a, b) => (a.stats.distance || 0) > (b.stats.distance || 0) ? a : b) },
            { id: 'most_idle', name: '😴 划水大师', get: () => playerStats.reduce((a, b) => (a.stats.idle || 0) > (b.stats.idle || 0) ? a : b) },
            { id: 'most_offensive', name: '😈 搞破坏专家', get: () => playerStats.reduce((a, b) => (a.stats.offensive || 0) > (b.stats.offensive || 0) ? a : b) }
        ];
        awards.forEach(award => {
            try {
                const winner = award.get();
                if (winner) {
                    const badge = document.createElement('span');
                    badge.className = 'award-badge';
                    badge.textContent = `${award.name} - ${winner.player.name}`;
                    container.appendChild(badge);
                }
            } catch (e) {}
        });
        if (container.children.length === 0) {
            container.innerHTML = '<span style="color:#888;">暂无称号数据</span>';
        }
    }

    renderStreak() {
        const el = document.getElementById('streak-info');
        const maxStreak = Math.max(this.winStreak.red, this.winStreak.blue);
        if (maxStreak > 0) {
            const team = this.winStreak.red >= this.winStreak.blue ? '🔴 红队' : '🔵 蓝队';
            const bonus = Math.min(maxStreak * 10, 50);
            el.innerHTML = `🔥 ${team}连胜 <span class="streak-number">${maxStreak}</span> 场！下局金币奖励 +${bonus}%`;
        } else {
            el.textContent = '开始你的连胜之旅吧！';
        }
    }

    renderHighlights() {
        const container = document.getElementById('highlights-list');
        container.innerHTML = '';
        const highlights = this.replaySystem.getAllHighlights();
        if (highlights.length === 0) {
            container.innerHTML = '<div class="highlight-item"><span class="highlight-icon">—</span><span class="highlight-text">暂无精彩瞬间</span></div>';
            return;
        }
        highlights.slice().reverse().forEach(hl => {
            const item = document.createElement('div');
            item.className = 'highlight-item replayable';
            const timeStr = `${Math.floor(hl.time / 60)}:${String(Math.floor(hl.time % 60)).padStart(2, '0')}`;
            item.innerHTML = `
                <span class="highlight-icon">${hl.icon}</span>
                <span class="highlight-text">${hl.text}</span>
                <span style="color:#888; font-size:12px;">⏱️${timeStr}</span>
            `;
            item.onclick = () => this.openReplay(hl.id);
            container.appendChild(item);
        });
    }

    closeReplay() {
        this.replaySystem.pause();
        this.closeAllModals();
    }
}

// 修复切菜完成后玩家可以拿起切好的食材
KitchenGame.prototype.updateStations = function(dt) {
    this.kitchenStations.forEach(station => {
        const el = document.getElementById(`station-${station.id}`);
        if (station.type === 'cutting' && station.isCutting) {
            station.cutProgress += dt;
            if (station.cutProgress >= station.cutTime) {
                station.isCutting = false;
                station.cutProgress = 0;
                station.cutComplete = true;
                this.showFloatingText(station.x, station.y, '切菜完成！', 'positive');
            }
        }
        if (station.type === 'stove') {
            if (station.isFrozen) {
                station.frozenTime -= dt;
                if (station.frozenTime <= 0) { station.isFrozen = false; station.frozenTime = 0; }
            }
            if (station.isCooking && !station.isFrozen) {
                station.cookProgress += dt;
                if (station.cookProgress >= station.cookTime) {
                    station.isCooking = false;
                    station.cookProgress = 0;
                    this.showFloatingText(station.x, station.y, `${station.targetRecipe.emoji}做好了！`, 'positive');
                }
                if (Math.random() < 0.0005 && !station.isOnFire) {
                    station.isOnFire = true;
                    this.replaySystem.captureHighlight('🔥', `${station.team === 'red' ? '红队' : '蓝队'}炉灶起火！`, 'fire');
                }
            }
            if (station.isOnFire) {
                if (Math.random() < 0.002) this.scores[station.team] = Math.max(0, this.scores[station.team] - 1);
            }
        }
        if (el) this.updateStationVisual(el, station);
    });
};

KitchenGame.prototype.interactCutting = function(player, station) {
    if (station.team !== player.team) { this.showFloatingText(player.x, player.y, '这是对方的切菜台！', 'negative'); return; }
    if (station.isCutting) { this.showFloatingText(player.x, player.y, '正在切菜中...', 'negative'); return; }

    if (station.cutComplete && !player.hasItem) {
        player.hasItem = { type: 'cut_ingredients', ingredients: [...station.ingredients], recipe: station.targetRecipe, emoji: station.targetRecipe.emoji };
        station.ingredients = [];
        station.targetRecipe = null;
        station.cutComplete = false;
        this.showFloatingText(player.x, player.y, `拿起切好的${player.hasItem.emoji}`, 'positive');
        return;
    }

    if (!player.hasItem && station.ingredients.length > 0 && !station.isCutting && !station.cutComplete) {
        if (!station.targetRecipe) {
            this.showFloatingText(player.x, player.y, '需要先放入食材！', 'negative');
            return;
        }
        if (station.ingredients.length < station.targetRecipe.ingredients.length) {
            this.showFloatingText(player.x, player.y, '食材还没凑齐！', 'negative');
            return;
        }
        station.isCutting = true;
        station.cutProgress = 0;
        station.cutComplete = false;
        const speedBonus = player.character?.skillType === 'cut_speed' ? (1 - player.character.skillValue) : 1;
        station.cutTime = station.targetRecipe.cutTime * speedBonus;
        this.showFloatingText(player.x, player.y, '开始切菜！🔪', 'positive');
        return;
    }

    if (player.hasItem && player.hasItem.type === 'ingredient') {
        if (station.cutComplete) {
            this.showFloatingText(player.x, player.y, '先把切好的菜拿走！', 'negative');
            return;
        }
        if (!station.targetRecipe) {
            const matchingOrder = this.orders.find(o => o.team === player.team && !o.completed &&
                o.recipe.ingredients.includes(player.hasItem.id));
            if (matchingOrder) {
                station.targetRecipe = matchingOrder.recipe;
                station.ingredients = [];
                station.cutComplete = false;
            } else {
                this.showFloatingText(player.x, player.y, '没有需要这个食材的订单', 'negative');
                return;
            }
        }
        const neededIngredients = station.targetRecipe.ingredients;
        const nextNeededIdx = station.ingredients.length;
        if (nextNeededIdx >= neededIngredients.length) {
            this.showFloatingText(player.x, player.y, '食材已凑齐，开始切吧！', 'negative');
            return;
        }
        if (player.hasItem.id !== neededIngredients[nextNeededIdx]) {
            const ingName = INGREDIENTS[neededIngredients[nextNeededIdx]]?.name || neededIngredients[nextNeededIdx];
            this.showFloatingText(player.x, player.y, `需要${ingName}！`, 'negative');
            return;
        }
        station.ingredients.push(player.hasItem.id);
        this.showFloatingText(player.x, player.y, `放入${player.hasItem.emoji}`, 'positive');
        player.hasItem = null;
        if (station.ingredients.length === neededIngredients.length) {
            this.showFloatingText(station.x, station.y, '食材齐全！按操作开始切', 'positive');
        }
        return;
    }

    if (!player.hasItem) {
        this.showFloatingText(player.x, player.y, '需要拿食材！', 'negative');
    }
};

window.addEventListener('load', () => {
    window.game = new KitchenGame();
});
