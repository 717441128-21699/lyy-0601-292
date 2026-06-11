// 厨房大乱斗 - 游戏核心逻辑
// ==========================================

// 游戏状态
const GameState = {
    LOBBY: 'lobby',
    CHARACTER_SELECT: 'character_select',
    RECIPE_PREVIEW: 'recipe_preview',
    BATTLE: 'battle',
    PAUSED: 'paused',
    RESULT: 'result',
    SHOP: 'shop',
    RULES: 'rules',
    SPECTATE: 'spectate'
};

// 角色定义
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

// 菜谱定义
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

// 食材定义
const INGREDIENTS = {
    lettuce: { name: '生菜', emoji: '🥬' },
    tomato: { name: '番茄', emoji: '🍅' },
    cucumber: { name: '黄瓜', emoji: '🥒' },
    onion: { name: '洋葱', emoji: '🧅' },
    carrot: { name: '胡萝卜', emoji: '🥕' },
    pasta: { name: '意面', emoji: '🍝' },
    meat: { name: '肉排', emoji: '🥩' },
    bread: { name: '面包', emoji: '🍞' },
    dough: { name: '面团', emoji: '🍞' },
    cheese: { name: '奶酪', emoji: '🧀' },
    pepperoni: { name: '香肠', emoji: '🌭' },
    rice: { name: '米饭', emoji: '🍚' },
    fish: { name: '鱼', emoji: '🐟' },
    seaweed: { name: '海苔', emoji: '🌿' },
    flour: { name: '面粉', emoji: '🌾' },
    egg: { name: '鸡蛋', emoji: '🥚' },
    sugar: { name: '糖', emoji: '🍬' },
    cream: { name: '奶油', emoji: '🥛' },
    potato: { name: '土豆', emoji: '🥔' }
};

// 道具定义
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

// 搞笑称号
const FUNNY_TITLES = [
    { id: 'fastest', name: '⚡ 闪电厨师', condition: 'most_orders' },
    { id: 'slowest', name: '🐢 蜗牛大厨', condition: 'least_orders' },
    { id: 'messy', name: '🌪️ 混乱制造机', condition: 'most_mess' },
    { id: 'cleanest', name: '✨ 洁癖达人', condition: 'most_clean' },
    { id: 'lucky', name: '🍀 幸运星', condition: 'most_items' },
    { id: 'victim', name: '🎯 靶子选手', condition: 'most_targeted' },
    { id: 'saboteur', name: '😈 搞破坏专家', condition: 'most_offensive' },
    { id: 'chef', name: '👨‍🍳 真正的厨师', condition: 'most_cooked' },
    { id: 'runner', name: '🏃 马拉松选手', condition: 'most_distance' },
    { id: 'idle', name: '😴 划水大师', condition: 'most_idle' }
];

// 控制方案
const CONTROL_SCHEMES = [
    { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', action: 'Space', useItem: 'KeyQ', name: 'WASD' },
    { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', action: 'Enter', useItem: 'ShiftRight', name: '方向键' },
    { up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', action: 'KeyU', useItem: 'KeyO', name: 'IJKL' },
    { up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', action: 'Numpad7', useItem: 'Numpad9', name: '小键盘' }
];

// 游戏主类
class KitchenGame {
    constructor() {
        this.state = GameState.LOBBY;
        this.players = [];
        this.settings = {
            roundDuration: 120,
            teamSize: 2,
            winScore: 100,
            randomEvents: true
        };
        this.scores = { red: 0, blue: 0 };
        this.coins = { red: 0, blue: 0 };
        this.timeRemaining = 120;
        this.gameLoop = null;
        this.lastTime = 0;
        this.kitchenStations = [];
        this.orders = [];
        this.events = [];
        this.highlights = [];
        this.winStreak = { red: 0, blue: 0 };
        this.currentEvent = null;
        this.eventTimer = 0;
        this.eventDuration = 0;
        this.fallenIngredients = [];
        this.stats = {};
        this.selectedCharacters = {};
        this.todayRecipes = [];
        this.isPaused = false;
        this.isSpectating = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderLobby();
        this.addInitialPlayers();
    }

    setupEventListeners() {
        // 大厅按钮
        document.getElementById('add-player-btn').addEventListener('click', () => this.addPlayer());
        document.getElementById('add-ai-btn').addEventListener('click', () => this.addAIPlayer());
        document.getElementById('start-game-btn').addEventListener('click', () => this.startCharacterSelect());
        document.getElementById('rules-btn').addEventListener('click', () => this.showRules());
        
        // 设置选项
        document.getElementById('round-duration').addEventListener('change', (e) => {
            this.settings.roundDuration = parseInt(e.target.value);
        });
        document.getElementById('team-size').addEventListener('change', (e) => {
            this.settings.teamSize = parseInt(e.target.value);
            this.assignTeams();
        });
        document.getElementById('win-score').addEventListener('change', (e) => {
            this.settings.winScore = parseInt(e.target.value);
        });
        document.getElementById('random-events').addEventListener('change', (e) => {
            this.settings.randomEvents = e.target.checked;
        });

        // 角色选择
        document.getElementById('back-to-lobby-btn').addEventListener('click', () => this.showScreen('lobby-screen'));
        document.getElementById('confirm-characters-btn').addEventListener('click', () => this.startRecipePreview());

        // 菜谱界面
        document.getElementById('start-battle-btn').addEventListener('click', () => this.startBattle());

        // 对战界面
        document.getElementById('shop-btn').addEventListener('click', () => this.openShop());
        document.getElementById('pause-btn').addEventListener('click', () => this.pauseGame());
        document.getElementById('spectate-btn').addEventListener('click', () => this.toggleSpectate());

        // 商店
        document.getElementById('close-shop-btn').addEventListener('click', () => this.closeShop());

        // 暂停
        document.getElementById('resume-btn').addEventListener('click', () => this.resumeGame());
        document.getElementById('quit-game-btn').addEventListener('click', () => this.quitToResult());

        // 结算
        document.getElementById('play-again-btn').addEventListener('click', () => this.playAgain());
        document.getElementById('back-to-lobby-from-result-btn').addEventListener('click', () => this.backToLobby());

        // 规则
        document.getElementById('close-rules-btn').addEventListener('click', () => this.closeRules());

        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
    }

    addInitialPlayers() {
        this.addPlayer();
        this.addPlayer();
        this.assignTeams();
    }

    addPlayer(isAI = false) {
        const playerNum = this.players.length + 1;
        if (playerNum > 6) {
            alert('最多支持6名玩家！');
            return;
        }

        const controlScheme = CONTROL_SCHEMES[(playerNum - 1) % CONTROL_SCHEMES.length];
        
        const player = {
            id: `player_${playerNum}`,
            name: isAI ? `AI选手${playerNum}` : `玩家${playerNum}`,
            isAI: isAI,
            controlScheme: controlScheme,
            character: null,
            team: null,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            speed: 150,
            hasItem: null,
            inventory: [],
            effects: [],
            isMoving: false,
            stats: {
                ordersCompleted: 0,
                ingredientsChopped: 0,
                dishesCooked: 0,
                dishesServed: 0,
                ingredientsGathered: 0,
                messCreated: 0,
                messCleaned: 0,
                itemsUsed: 0,
                offensiveItemsUsed: 0,
                timesTargeted: 0,
                distanceMoved: 0,
                idleTime: 0
            }
        };

        this.players.push(player);
        this.stats[player.id] = player.stats;
        this.renderPlayersList();
        
        return player;
    }

    addAIPlayer() {
        const player = this.addPlayer(true);
        this.assignTeams();
        return player;
    }

    removePlayer(playerId) {
        const index = this.players.findIndex(p => p.id === playerId);
        if (index > -1) {
            this.players.splice(index, 1);
            this.renderPlayersList();
            this.assignTeams();
        }
    }

    assignTeams() {
        const teamSize = this.settings.teamSize;
        this.players.forEach((player, index) => {
            player.team = (index < teamSize) ? 'red' : 'blue';
        });
        this.renderPlayersList();
    }

    renderPlayersList() {
        const container = document.getElementById('players-list');
        if (!container) return;
        container.innerHTML = '';

        this.players.forEach((player, index) => {
            const card = document.createElement('div');
            card.className = `player-card team-${player.team}`;
            card.innerHTML = `
                <div class="player-avatar">${player.isAI ? '🤖' : '👤'}</div>
                <div class="player-info">
                    <div class="player-name">${player.name}</div>
                    <div class="player-type">${player.isAI ? 'AI' : '键盘: ' + player.controlScheme.name}</div>
                </div>
                <span class="team-badge ${player.team}">${player.team === 'red' ? '红队' : '蓝队'}</span>
                <div class="player-controls">
                    <button class="btn btn-small btn-secondary" onclick="game.removePlayer('${player.id}')">✕</button>
                </div>
            `;
            container.appendChild(card);
        });
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    }

    showRules() {
        document.getElementById('rules-screen').classList.add('active');
    }

    closeRules() {
        document.getElementById('rules-screen').classList.remove('active');
    }

    startCharacterSelect() {
        if (this.players.length < 2) {
            alert('至少需要2名玩家才能开始游戏！');
            return;
        }

        // 给AI玩家随机选角色
        this.players.filter(p => p.isAI && !p.character).forEach(p => {
            p.character = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
        });

        // 给人类玩家默认角色
        this.players.filter(p => !p.isAI && !p.character).forEach((p, i) => {
            p.character = CHARACTERS[i % CHARACTERS.length];
        });

        this.showScreen('character-select-screen');
        this.renderCharacterSelect();
    }

    renderCharacterSelect() {
        const container = document.getElementById('character-select-content');
        container.innerHTML = '';

        this.players.forEach((player, playerIndex) => {
            const playerSection = document.createElement('div');
            playerSection.className = 'player-select-section';
            playerSection.style.marginBottom = '25px';
            playerSection.innerHTML = `
                <h3 style="color: ${player.team === 'red' ? '#ff6b6b' : '#4facfe'}; margin-bottom: 12px; font-size: 18px;">
                    ${player.team === 'red' ? '🔴' : '🔵'} ${player.name} (${player.isAI ? 'AI自动选择' : '点击选择'})
                </h3>
            `;

            const grid = document.createElement('div');
            grid.className = 'character-grid';

            CHARACTERS.forEach(char => {
                const isSelected = player.character && player.character.id === char.id;
                const card = document.createElement('div');
                card.className = `character-card ${isSelected ? 'selected' : ''} ${player.isAI ? 'disabled' : ''}`;
                card.innerHTML = `
                    <div class="character-emoji">${char.emoji}</div>
                    <div class="character-name">${char.name}</div>
                    <div class="character-skill">${char.skill}</div>
                `;
                
                if (!player.isAI) {
                    card.addEventListener('click', () => {
                        this.selectCharacter(player.id, char);
                    });
                }
                
                grid.appendChild(card);
            });

            playerSection.appendChild(grid);
            container.appendChild(playerSection);
        });
    }

    selectCharacter(playerId, character) {
        const player = this.players.find(p => p.id === playerId);
        if (player && !player.isAI) {
            player.character = character;
            this.selectedCharacters[playerId] = character;
            this.renderCharacterSelect();
        }
    }

    startRecipePreview() {
        const allSelected = this.players.every(p => p.character);
        if (!allSelected) {
            alert('请所有玩家选择角色！');
            return;
        }

        this.showScreen('recipe-screen');
        this.renderRecipes();
    }

    renderRecipes() {
        const container = document.getElementById('recipe-list');
        container.innerHTML = '';

        const shuffled = [...RECIPES].sort(() => Math.random() - 0.5);
        const todayRecipes = shuffled.slice(0, 4 + Math.floor(Math.random() * 3));
        this.todayRecipes = todayRecipes;

        todayRecipes.forEach(recipe => {
            const card = document.createElement('div');
            card.className = 'recipe-card';
            
            const ingredientsHtml = recipe.ingredients.map(ing => 
                `<span class="ingredient-tag">${INGREDIENTS[ing].emoji} ${INGREDIENTS[ing].name}</span>`
            ).join('');

            card.innerHTML = `
                <div class="recipe-icon">${recipe.emoji}</div>
                <div class="recipe-info">
                    <div class="recipe-name">${recipe.name}</div>
                    <div class="recipe-ingredients">${ingredientsHtml}</div>
                </div>
                <div class="recipe-score">
                    <span class="score-value">${recipe.score}</span>
                    <span class="score-label">分</span>
                </div>
            `;
            container.appendChild(card);
        });
    }

    startBattle() {
        this.showScreen('battle-screen');
        this.state = GameState.BATTLE;
        this.isPaused = false;
        this.isSpectating = false;
        
        setTimeout(() => {
            this.initBattle();
        }, 100);
    }

    initBattle() {
        const kitchenArea = document.getElementById('kitchen-area');
        if (!kitchenArea) return;
        kitchenArea.innerHTML = '';

        // 重置分数和时间
        this.scores = { red: 0, blue: 0 };
        this.coins = { red: 30, blue: 30 };
        this.timeRemaining = this.settings.roundDuration;
        this.orders = [];
        this.highlights = [];
        this.currentEvent = null;
        this.eventTimer = 15;
        this.eventDuration = 0;
        this.fallenIngredients = [];

        // 重置玩家
        this.players.forEach(p => {
            p.stats = {
                ordersCompleted: 0,
                ingredientsChopped: 0,
                dishesCooked: 0,
                dishesServed: 0,
                ingredientsGathered: 0,
                messCreated: 0,
                messCleaned: 0,
                itemsUsed: 0,
                offensiveItemsUsed: 0,
                timesTargeted: 0,
                distanceMoved: 0,
                idleTime: 0
            };
            p.hasItem = null;
            p.inventory = [];
            p.effects = [];
            p.speed = 150;
            p.vx = 0;
            p.vy = 0;
            
            // 应用角色技能
            if (p.character) {
                switch(p.character.skillType) {
                    case 'move_speed':
                        p.speed = 150 * (1 + p.character.skillValue);
                        break;
                    case 'shield_start':
                        p.effects.push({ type: 'shield', duration: -1 });
                        break;
                    case 'extra_item':
                        const randomItem = ITEMS[Math.floor(Math.random() * ITEMS.length)];
                        p.inventory.push({ ...randomItem });
                        break;
                }
            }
        });

        this.setupKitchenStations();
        this.setupPlayers();
        this.spawnInitialOrders();
        this.renderPlayerHUDs();
        this.updateScoreDisplay();
        this.updateTimerDisplay();

        // 启动游戏循环
        this.lastTime = performance.now();
        this.gameLoop = requestAnimationFrame((t) => this.update(t));
    }

    setupKitchenStations() {
        const kitchenArea = document.getElementById('kitchen-area');
        if (!kitchenArea) return;
        
        const stations = [];

        // 红队区域（左侧）
        stations.push({ id: 'ingredient_red', type: 'ingredient', team: 'red', x: 20, y: 30, width: 70, height: 70, contents: [] });
        stations.push({ id: 'cutting_red', type: 'cutting', team: 'red', x: 20, y: 120, width: 70, height: 70, contents: null, progress: 0, isCutting: false });
        stations.push({ id: 'stove_red_1', type: 'stove', team: 'red', x: 20, y: 210, width: 70, height: 70, contents: null, progress: 0, isCooking: false, isOnFire: false, isFrozen: false, frozenTime: 0, fireTimer: 0 });
        stations.push({ id: 'stove_red_2', type: 'stove', team: 'red', x: 20, y: 290, width: 70, height: 70, contents: null, progress: 0, isCooking: false, isOnFire: false, isFrozen: false, frozenTime: 0, fireTimer: 0 });
        stations.push({ id: 'serving_red', type: 'serving', team: 'red', x: 110, y: 30, width: 70, height: 70, contents: [] });
        stations.push({ id: 'cleaning_red', type: 'cleaning', team: 'red', x: 110, y: 120, width: 70, height: 70, dirtyDishes: 0, progress: 0, isCleaning: false });

        // 蓝队区域（右侧）
        stations.push({ id: 'ingredient_blue', type: 'ingredient', team: 'blue', x: 520, y: 30, width: 70, height: 70, contents: [] });
        stations.push({ id: 'cutting_blue', type: 'cutting', team: 'blue', x: 520, y: 120, width: 70, height: 70, contents: null, progress: 0, isCutting: false });
        stations.push({ id: 'stove_blue_1', type: 'stove', team: 'blue', x: 520, y: 210, width: 70, height: 70, contents: null, progress: 0, isCooking: false, isOnFire: false, isFrozen: false, frozenTime: 0, fireTimer: 0 });
        stations.push({ id: 'stove_blue_2', type: 'stove', team: 'blue', x: 520, y: 290, width: 70, height: 70, contents: null, progress: 0, isCooking: false, isOnFire: false, isFrozen: false, frozenTime: 0, fireTimer: 0 });
        stations.push({ id: 'serving_blue', type: 'serving', team: 'blue', x: 430, y: 30, width: 70, height: 70, contents: [] });
        stations.push({ id: 'cleaning_blue', type: 'cleaning', team: 'blue', x: 430, y: 120, width: 70, height: 70, dirtyDishes: 0, progress: 0, isCleaning: false });

        // 中间公共区域
        stations.push({ id: 'trash', type: 'trash', team: 'neutral', x: 300, y: 170, width: 50, height: 50 });

        this.kitchenStations = stations;
        
        // 初始化食材
        this.refillIngredients('red');
        this.refillIngredients('blue');

        // 渲染工位
        stations.forEach(station => {
            const el = document.createElement('div');
            el.id = `station-${station.id}`;
            el.className = `kitchen-station ${station.type}`;
            el.style.left = station.x + 'px';
            el.style.top = station.y + 'px';
            el.style.width = station.width + 'px';
            el.style.height = station.height + 'px';
            
            let emoji = '';
            switch(station.type) {
                case 'ingredient': emoji = '🥬'; break;
                case 'cutting': emoji = '🔪'; break;
                case 'stove': emoji = '🍳'; break;
                case 'serving': emoji = '📋'; break;
                case 'cleaning': emoji = '🧽'; break;
                case 'trash': emoji = '🗑️'; break;
            }
            el.innerHTML = `<span>${emoji}</span>`;
            
            kitchenArea.appendChild(el);
        });

        // 创建订单条
        const orderBar = document.createElement('div');
        orderBar.id = 'order-bar';
        orderBar.className = 'order-bar';
        orderBar.style.top = '10px';
        kitchenArea.appendChild(orderBar);
    }

    refillIngredients(team) {
        const station = this.kitchenStations.find(s => s.type === 'ingredient' && s.team === team);
        if (station) {
            station.contents = [];
            const allIngredients = Object.keys(INGREDIENTS);
            const selected = [...allIngredients].sort(() => Math.random() - 0.5).slice(0, 6);
            selected.forEach(ing => {
                station.contents.push({ id: ing, ...INGREDIENTS[ing], isChopped: false });
            });
        }
    }

    setupPlayers() {
        const kitchenArea = document.getElementById('kitchen-area');
        if (!kitchenArea) return;
        
        this.players.forEach((player, index) => {
            player.x = player.team === 'red' ? 60 : 500;
            player.y = 180 + (index % 2) * 80;
            player.vx = 0;
            player.vy = 0;
            player.isMoving = false;

            const el = document.createElement('div');
            el.id = `player-${player.id}`;
            el.className = `player-character team-${player.team}`;
            el.style.left = player.x + 'px';
            el.style.top = player.y + 'px';
            el.innerHTML = player.character ? player.character.emoji : '👤';
            
            kitchenArea.appendChild(el);
        });
    }

    spawnInitialOrders() {
        for (let i = 0; i < 2; i++) {
            this.spawnOrder('red');
            this.spawnOrder('blue');
        }
    }

    spawnOrder(team) {
        const recipe = this.todayRecipes[Math.floor(Math.random() * this.todayRecipes.length)];
        const order = {
            id: `order_${Date.now()}_${Math.random()}`,
            team: team,
            recipe: recipe,
            timeRemaining: 30 + recipe.difficulty * 10,
            maxTime: 30 + recipe.difficulty * 10,
            isCompleted: false,
            isUrgent: false
        };
        this.orders.push(order);
        this.renderOrders();
    }

    renderOrders() {
        const orderBar = document.getElementById('order-bar');
        if (!orderBar) return;
        
        orderBar.innerHTML = '';
        
        const activeOrders = this.orders.filter(o => !o.isCompleted);
        activeOrders.forEach(order => {
            const ticket = document.createElement('div');
            ticket.className = `order-ticket team-${order.team} ${order.isUrgent ? 'urgent' : ''}`;
            ticket.innerHTML = `
                <div class="order-dish">${order.recipe.emoji}</div>
                <div class="order-name">${order.recipe.name}</div>
                <div class="order-timer">${Math.ceil(order.timeRemaining)}s</div>
            `;
            orderBar.appendChild(ticket);
        });
    }

    renderPlayerHUDs() {
        const container = document.getElementById('player-huds');
        if (!container) return;
        container.innerHTML = '';

        const cols = Math.min(this.players.length, 4);
        container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

        this.players.forEach((player) => {
            const hud = document.createElement('div');
            hud.className = `player-hud team-${player.team}`;
            
            const itemsHtml = player.inventory.slice(0, 3).map((item, i) => 
                `<div class="hud-item" title="${item.name}" onclick="game.useItem('${player.id}', ${i})">
                    ${item.emoji}
                </div>`
            ).join('');

            hud.innerHTML = `
                <div class="hud-avatar">${player.character ? player.character.emoji : '👤'}</div>
                <div class="hud-info">
                    <div class="hud-name">${player.name}</div>
                    <div class="hud-stats">
                        <span class="hud-stat">📦 ${player.stats.ordersCompleted}</span>
                        <span class="hud-stat">💰 ${this.coins[player.team]}</span>
                    </div>
                </div>
                <div class="hud-items">
                    ${itemsHtml}
                    ${player.hasItem ? `<div class="hud-item has-item" title="手持物品">${player.hasItem.emoji || '📦'}</div>` : ''}
                </div>
            `;
            container.appendChild(hud);
        });
    }

    update(currentTime) {
        if (this.state !== GameState.BATTLE || this.isPaused) {
            if (this.state === GameState.BATTLE) {
                this.gameLoop = requestAnimationFrame((t) => this.update(t));
            }
            return;
        }

        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        // 限制deltaTime防止跳帧
        const dt = Math.min(deltaTime, 0.1);

        // 更新时间
        this.timeRemaining -= dt;
        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.endBattle();
            return;
        }
        this.updateTimerDisplay();

        // 更新玩家
        this.updatePlayers(dt);

        // 更新工位
        this.updateStations(dt);

        // 更新订单
        this.updateOrders(dt);

        // 更新随机事件
        this.updateEvents(dt);

        // 更新效果
        this.updateEffects(dt);

        // 检查胜利条件
        if (this.scores.red >= this.settings.winScore || this.scores.blue >= this.settings.winScore) {
            this.endBattle();
            return;
        }

        this.gameLoop = requestAnimationFrame((t) => this.update(t));
    }

    updatePlayers(dt) {
        const kitchenArea = document.getElementById('kitchen-area');
        if (!kitchenArea) return;
        
        const areaWidth = kitchenArea.offsetWidth;
        const areaHeight = kitchenArea.offsetHeight;

        this.players.forEach(player => {
            if (player.isAI) {
                this.updateAI(player, dt);
            }

            // 计算速度加成
            let speedMultiplier = 1;
            if (player.effects.some(e => e.type === 'speed_boost')) {
                speedMultiplier *= 1.5;
            }
            if (this.currentEvent === 'power_out') {
                speedMultiplier *= 0.6;
            }

            // 归一化速度向量
            let vx = player.vx;
            let vy = player.vy;
            if (vx !== 0 && vy !== 0) {
                const len = Math.sqrt(vx*vx + vy*vy);
                vx /= len;
                vy /= len;
            }

            // 移动
            const moveX = vx * player.speed * speedMultiplier * dt;
            const moveY = vy * player.speed * speedMultiplier * dt;

            if (moveX !== 0 || moveY !== 0) {
                player.x += moveX;
                player.y += moveY;
                player.stats.distanceMoved += Math.abs(moveX) + Math.abs(moveY);
                player.isMoving = true;
            } else {
                player.stats.idleTime += dt;
                player.isMoving = false;
            }

            // 边界检测
            player.x = Math.max(0, Math.min(areaWidth - 50, player.x));
            player.y = Math.max(0, Math.min(areaHeight - 50, player.y));

            // 更新DOM
            const el = document.getElementById(`player-${player.id}`);
            if (el) {
                el.style.left = player.x + 'px';
                el.style.top = player.y + 'px';
                
                el.classList.toggle('speed-boost', player.effects.some(e => e.type === 'speed_boost'));
                el.classList.toggle('shielded', player.effects.some(e => e.type === 'shield'));
                el.classList.toggle('has-item', !!player.hasItem);
            }
        });
    }

    updateAI(player, dt) {
        // 简单AI逻辑
        let targetX = player.x;
        let targetY = player.y;
        let shouldAct = false;

        if (!player.hasItem) {
            // 没有物品 - 去食材区
            const ingredientStation = this.kitchenStations.find(
                s => s.type === 'ingredient' && s.team === player.team && s.contents.length > 0
            );
            if (ingredientStation) {
                targetX = ingredientStation.x + ingredientStation.width/2 - 25;
                targetY = ingredientStation.y + ingredientStation.height/2 - 25;
                
                const dist = this.distance(player.x + 25, player.y + 25, 
                    ingredientStation.x + ingredientStation.width/2, 
                    ingredientStation.y + ingredientStation.height/2);
                
                if (dist < 50) {
                    shouldAct = true;
                }
            }
        } else if (player.hasItem.ingredient && !player.hasItem.isChopped) {
            // 有食材但没切 - 去切菜台
            const cuttingStation = this.kitchenStations.find(
                s => s.type === 'cutting' && s.team === player.team
            );
            if (cuttingStation && !cuttingStation.isCutting) {
                targetX = cuttingStation.x + cuttingStation.width/2 - 25;
                targetY = cuttingStation.y + cuttingStation.height/2 - 25;
                
                const dist = this.distance(player.x + 25, player.y + 25,
                    cuttingStation.x + cuttingStation.width/2,
                    cuttingStation.y + cuttingStation.height/2);
                
                if (dist < 50) {
                    shouldAct = true;
                }
            }
        } else if (player.hasItem.isChopped) {
            // 切好了 - 去炉灶
            const stove = this.kitchenStations.find(
                s => s.type === 'stove' && s.team === player.team && !s.isCooking && !s.isOnFire
            );
            if (stove) {
                targetX = stove.x + stove.width/2 - 25;
                targetY = stove.y + stove.height/2 - 25;
                
                const dist = this.distance(player.x + 25, player.y + 25,
                    stove.x + stove.width/2,
                    stove.y + stove.height/2);
                
                if (dist < 50) {
                    shouldAct = true;
                }
            }
        } else if (player.hasItem.dish) {
            // 有做好的菜 - 去上菜
            const servingStation = this.kitchenStations.find(
                s => s.type === 'serving' && s.team === player.team
            );
            if (servingStation) {
                targetX = servingStation.x + servingStation.width/2 - 25;
                targetY = servingStation.y + servingStation.height/2 - 25;
                
                const dist = this.distance(player.x + 25, player.y + 25,
                    servingStation.x + servingStation.width/2,
                    servingStation.y + servingStation.height/2);
                
                if (dist < 50) {
                    shouldAct = true;
                }
            }
        }

        // 检查附近的炉灶是否着火了，优先去灭火
        const fireStove = this.kitchenStations.find(s => {
            if (s.type !== 'stove' || s.team !== player.team || !s.isOnFire) return false;
            const dist = this.distance(player.x + 25, player.y + 25,
                s.x + s.width/2, s.y + s.height/2);
            return dist < 150;
        });
        
        if (fireStove) {
            targetX = fireStove.x + fireStove.width/2 - 25;
            targetY = fireStove.y + fireStove.height/2 - 25;
            
            const dist = this.distance(player.x + 25, player.y + 25,
                fireStove.x + fireStove.width/2,
                fireStove.y + fireStove.height/2);
            
            if (dist < 50) {
                shouldAct = true;
            }
        }

        // 移动向目标
        const dx = targetX - player.x;
        const dy = targetY - player.y;
        const dist = Math.sqrt(dx*dx + dy*dy);

        if (dist > 5) {
            player.vx = dx / dist;
            player.vy = dy / dist;
        } else {
            player.vx = 0;
            player.vy = 0;
            
            if (shouldAct && Math.random() < 0.05) {
                this.playerAction(player);
            }
        }
    }

    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2-x1)*(x2-x1) + (y2-y1)*(y2-y1));
    }

    updateStations(dt) {
        this.kitchenStations.forEach(station => {
            // 更新切菜进度
            if (station.type === 'cutting' && station.isCutting) {
                let speed = 1;
                const player = this.getPlayerAtStation(station);
                if (player && player.character && player.character.skillType === 'cut_speed') {
                    speed += player.character.skillValue;
                }
                station.progress += dt * speed;
                
                if (station.contents && station.progress >= (station.cutTime || station.contents.cutTime || 3)) {
                    station.contents.isChopped = true;
                    station.isCutting = false;
                    station.progress = 0;
                }
                this.updateStationUI(station);
            }

            // 更新烹饪进度
            if (station.type === 'stove' && station.isCooking && !station.isFrozen) {
                let speed = 1;
                const player = this.getPlayerAtStation(station);
                if (player && player.character && player.character.skillType === 'cook_speed') {
                    speed += player.character.skillValue;
                }
                station.progress += dt * speed;

                // 检查是否完成
                if (station.contents && station.progress >= station.contents.cookTime) {
                    station.contents.isCooked = true;
                    station.isCooking = false;
                    station.progress = 0;
                    
                    // 有概率起火
                    if (Math.random() < 0.08 && this.settings.randomEvents) {
                        station.isOnFire = true;
                        station.fireTimer = 8;
                    }
                }

                this.updateStationUI(station);
            }

            // 起火处理
            if (station.type === 'stove' && station.isOnFire) {
                station.fireTimer -= dt;
                if (station.fireTimer <= 0) {
                    station.isOnFire = false;
                    station.contents = null;
                    station.progress = 0;
                    station.isCooking = false;
                    this.addScore(station.team, -15);
                    this.showFloatingText(station.x + station.width/2, station.y, '-15', 'negative');
                }
                this.updateStationUI(station);
            }

            // 冻结倒计时
            if (station.type === 'stove' && station.isFrozen) {
                station.frozenTime -= dt;
                if (station.frozenTime <= 0) {
                    station.isFrozen = false;
                }
            }

            // 更新清洁进度
            if (station.type === 'cleaning' && station.isCleaning) {
                let speed = 1;
                const player = this.getPlayerAtStation(station);
                if (player && player.character && player.character.skillType === 'clean_speed') {
                    speed += player.character.skillValue;
                }
                station.progress += dt * speed;

                if (station.progress >= 2) {
                    station.dirtyDishes = Math.max(0, station.dirtyDishes - 1);
                    station.progress = 0;
                    if (player) player.stats.messCleaned++;
                    if (station.dirtyDishes === 0) {
                        station.isCleaning = false;
                    }
                }
                this.updateStationUI(station);
            }
        });
    }

    getPlayerAtStation(station) {
        return this.players.find(p => {
            const dx = (p.x + 25) - (station.x + station.width/2);
            const dy = (p.y + 25) - (station.y + station.height/2);
            return Math.sqrt(dx*dx + dy*dy) < 60;
        });
    }

    updateStationUI(station) {
        const el = document.getElementById(`station-${station.id}`);
        if (!el) return;

        let progressEl = el.querySelector('.station-progress');
        const showProgress = 
            (station.type === 'stove' && station.isCooking) || 
            (station.type === 'cutting' && station.isCutting) ||
            (station.type === 'cleaning' && station.isCleaning);

        if (showProgress) {
            if (!progressEl) {
                progressEl = document.createElement('div');
                progressEl.className = 'station-progress';
                progressEl.innerHTML = '<div class="station-progress-bar"></div>';
                el.appendChild(progressEl);
            }
            
            const bar = progressEl.querySelector('.station-progress-bar');
            let maxTime = 1;
            if (station.type === 'stove' && station.contents) {
                maxTime = station.contents.cookTime || 5;
            } else if (station.type === 'cutting' && station.contents) {
                maxTime = station.contents.cutTime || 3;
            } else if (station.type === 'cleaning') {
                maxTime = 2;
            }
            
            const progress = Math.min(100, (station.progress / maxTime) * 100);
            bar.style.width = progress + '%';
        } else if (progressEl) {
            progressEl.remove();
        }

        el.classList.toggle('cooking', station.isCooking && !station.isFrozen);
        el.classList.toggle('fire', station.isOnFire);
    }

    updateOrders(dt) {
        let ordersChanged = false;

        this.orders.forEach(order => {
            if (order.isCompleted) return;

            order.timeRemaining -= dt;
            
            if (order.timeRemaining <= 10 && !order.isUrgent) {
                order.isUrgent = true;
                ordersChanged = true;
            }

            if (order.timeRemaining <= 0) {
                order.isCompleted = true;
                const penalty = Math.floor(order.recipe.score * 0.5);
                this.addScore(order.team, -penalty);
                this.showFloatingText(300, 50, `-${penalty}`, 'negative');
                ordersChanged = true;
                
                setTimeout(() => this.spawnOrder(order.team), 2000);
            }
        });

        this.orders = this.orders.filter(o => !o.isCompleted || o.timeRemaining > -2);

        if (ordersChanged) {
            this.renderOrders();
        }
    }

    updateEvents(dt) {
        if (!this.settings.randomEvents) return;

        this.eventTimer -= dt;

        if (this.currentEvent) {
            this.eventDuration -= dt;
            if (this.eventDuration <= 0) {
                this.endEvent();
            }
        } else if (this.eventTimer <= 0) {
            this.triggerRandomEvent();
            this.eventTimer = 20 + Math.random() * 25;
        }
    }

    triggerRandomEvent() {
        const events = ['fire', 'power_out', 'rat'];
        const eventType = events[Math.floor(Math.random() * events.length)];

        switch(eventType) {
            case 'fire':
                const stoves = this.kitchenStations.filter(s => s.type === 'stove' && !s.isOnFire && s.isCooking);
                if (stoves.length > 0) {
                    const stove = stoves[Math.floor(Math.random() * stoves.length)];
                    stove.isOnFire = true;
                    stove.fireTimer = 8;
                    this.currentEvent = 'fire';
                    this.eventDuration = 10;
                    this.showEventBanner('🔥 火警！炉灶起火了！');
                    setTimeout(() => this.hideEventBanner(), 3000);
                }
                break;

            case 'power_out':
                this.currentEvent = 'power_out';
                this.eventDuration = 6;
                const kitchenArea = document.getElementById('kitchen-area');
                if (kitchenArea) kitchenArea.classList.add('power-out');
                this.showEventBanner('💡 停电了！视野变暗！');
                setTimeout(() => this.hideEventBanner(), 3000);
                break;

            case 'rat':
                this.currentEvent = 'rat';
                this.eventDuration = 4;
                this.spawnRat();
                this.showEventBanner('🐀 老鼠出没！小心食材！');
                setTimeout(() => this.hideEventBanner(), 3000);
                break;
        }
    }

    endEvent() {
        const kitchenArea = document.getElementById('kitchen-area');
        
        switch(this.currentEvent) {
            case 'fire':
                this.kitchenStations.forEach(s => {
                    if (s.type === 'stove' && s.isOnFire) {
                        s.isOnFire = false;
                        s.contents = null;
                        s.progress = 0;
                        s.isCooking = false;
                    }
                });
                break;
            case 'power_out':
                if (kitchenArea) kitchenArea.classList.remove('power-out');
                break;
        }

        this.currentEvent = null;
        this.hideEventBanner();
    }

    spawnRat() {
        const kitchenArea = document.getElementById('kitchen-area');
        if (!kitchenArea) return;
        
        const rat = document.createElement('div');
        rat.className = 'rat';
        rat.innerHTML = '🐀';
        rat.style.top = (100 + Math.random() * 150) + 'px';
        kitchenArea.appendChild(rat);

        setTimeout(() => {
            if (this.fallenIngredients.length > 0) {
                const stolen = this.fallenIngredients.pop();
                this.addHighlight('🐀', `老鼠偷走了一份食材！`);
            }
            rat.remove();
        }, 3000);
    }

    updateEffects(dt) {
        this.players.forEach(player => {
            player.effects = player.effects.filter(effect => {
                if (effect.duration === -1) return true;
                effect.duration -= dt;
                return effect.duration > 0;
            });
        });
    }

    handleKeyDown(e) {
        if (this.isSpectating) {
            this.toggleSpectate();
            return;
        }

        if (this.state !== GameState.BATTLE || this.isPaused) return;

        this.players.forEach(player => {
            if (player.isAI) return;
            
            const controls = player.controlScheme;
            
            if (e.code === controls.up) {
                player.vy = -1;
                e.preventDefault();
            } else if (e.code === controls.down) {
                player.vy = 1;
                e.preventDefault();
            } else if (e.code === controls.left) {
                player.vx = -1;
                e.preventDefault();
            } else if (e.code === controls.right) {
                player.vx = 1;
                e.preventDefault();
            } else if (e.code === controls.action) {
                e.preventDefault();
                this.playerAction(player);
            } else if (e.code === controls.useItem && player.inventory.length > 0) {
                e.preventDefault();
                this.useItem(player.id, 0);
            }
        });

        // ESC暂停
        if (e.code === 'Escape') {
            e.preventDefault();
            if (this.state === GameState.BATTLE) {
                this.pauseGame();
            }
        }
    }

    handleKeyUp(e) {
        if (this.state !== GameState.BATTLE) return;

        this.players.forEach(player => {
            if (player.isAI) return;
            
            const controls = player.controlScheme;
            
            if (e.code === controls.up && player.vy < 0) {
                player.vy = 0;
            } else if (e.code === controls.down && player.vy > 0) {
                player.vy = 0;
            } else if (e.code === controls.left && player.vx < 0) {
                player.vx = 0;
            } else if (e.code === controls.right && player.vx > 0) {
                player.vx = 0;
            }
        });
    }

    playerAction(player) {
        // 检测玩家附近的工位
        let nearbyStation = null;
        let minDist = Infinity;

        this.kitchenStations.forEach(s => {
            const dx = (player.x + 25) - (s.x + s.width/2);
            const dy = (player.y + 25) - (s.y + s.height/2);
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 55 && dist < minDist) {
                minDist = dist;
                nearbyStation = s;
            }
        });

        if (!nearbyStation) {
            // 尝试拾取掉落的食材
            const nearbyItemIndex = this.fallenIngredients.findIndex(item => {
                const dx = player.x - item.x;
                const dy = player.y - item.y;
                return Math.sqrt(dx*dx + dy*dy) < 40;
            });
            
            if (nearbyItemIndex > -1 && !player.hasItem) {
                player.hasItem = this.fallenIngredients.splice(nearbyItemIndex, 1)[0];
                this.renderPlayerHUDs();
            }
            return;
        }

        switch(nearbyStation.type) {
            case 'ingredient':
                this.handleIngredientStation(player, nearbyStation);
                break;
            case 'cutting':
                this.handleCuttingStation(player, nearbyStation);
                break;
            case 'stove':
                this.handleStove(player, nearbyStation);
                break;
            case 'serving':
                this.handleServingStation(player, nearbyStation);
                break;
            case 'cleaning':
                this.handleCleaningStation(player, nearbyStation);
                break;
            case 'trash':
                this.handleTrash(player, nearbyStation);
                break;
        }
        
        this.renderPlayerHUDs();
    }

    handleIngredientStation(player, station) {
        if (player.hasItem) return;
        
        if (station.contents.length > 0) {
            const ingredient = station.contents.shift();
            player.hasItem = { ...ingredient, ingredient: true };
            player.stats.ingredientsGathered++;
            
            // 补充食材
            setTimeout(() => {
                if (station.contents.length < 6) {
                    const allIngredients = Object.keys(INGREDIENTS);
                    const randomIng = allIngredients[Math.floor(Math.random() * allIngredients.length)];
                    station.contents.push({
                        id: randomIng,
                        ...INGREDIENTS[randomIng],
                        isChopped: false
                    });
                }
            }, 8000);
        }
    }

    handleCuttingStation(player, station) {
        if (station.isCutting) return;

        if (player.hasItem && player.hasItem.ingredient && !player.hasItem.isChopped) {
            station.contents = { ...player.hasItem };
            station.cutTime = player.hasItem.cutTime || 3;
            station.isCutting = true;
            station.progress = 0;
            player.hasItem = null;
            player.stats.ingredientsChopped++;
        } else if (!player.hasItem && station.contents && station.contents.isChopped) {
            player.hasItem = { ...station.contents };
            station.contents = null;
            station.isCutting = false;
            station.progress = 0;
        }
    }

    handleStove(player, station) {
        // 先灭火
        if (station.isOnFire) {
            station.isOnFire = false;
            station.fireTimer = 0;
            this.addScore(player.team, 5);
            this.showFloatingText(station.x + station.width/2, station.y, '+5', 'positive');
            this.addHighlight('🔥', `${player.name} 扑灭了火灾！`);
            return;
        }

        if (station.isFrozen) {
            this.showFloatingText(player.x, player.y, '炉灶被冻结了！', 'negative');
            return;
        }

        if (!station.isCooking && player.hasItem && player.hasItem.isChopped) {
            // 找一个菜谱
            const recipe = this.todayRecipes[Math.floor(Math.random() * this.todayRecipes.length)];
            station.contents = {
                ...recipe,
                isCooked: false
            };
            station.isCooking = true;
            station.progress = 0;
            player.hasItem = null;
            player.stats.dishesCooked++;
        } else if (station.contents && station.contents.isCooked && !player.hasItem) {
            player.hasItem = { ...station.contents, dish: true };
            station.contents = null;
            station.progress = 0;
        }
    }

    handleServingStation(player, station) {
        if (!player.hasItem || !player.hasItem.dish) return;

        const dish = player.hasItem;
        
        // 检查是否有匹配的订单
        const matchingOrder = this.orders.find(o => 
            o.team === player.team && 
            !o.isCompleted && 
            o.recipe.id === dish.id
        );

        if (matchingOrder) {
            matchingOrder.isCompleted = true;
            
            let score = dish.score;
            let coinReward = dish.coins;

            // 角色技能加成
            if (player.character && player.character.skillType === 'score_bonus') {
                score = Math.floor(score * (1 + player.character.skillValue));
            }

            // 双倍分效果
            const doubleIndex = player.effects.findIndex(e => e.type === 'double_score');
            if (doubleIndex > -1) {
                score *= 2;
                player.effects.splice(doubleIndex, 1);
                this.showFloatingText(player.x, player.y - 20, '双倍!', 'positive');
            }

            // 时间奖励
            if (matchingOrder.timeRemaining > matchingOrder.maxTime * 0.5) {
                score = Math.floor(score * 1.2);
            }

            this.addScore(player.team, score);
            this.coins[player.team] += coinReward;
            player.stats.ordersCompleted++;
            player.stats.dishesServed++;
            
            this.showFloatingText(player.x, player.y, `+${score}`, 'positive');
            this.addHighlight('✅', `${player.name} 完成了 ${dish.name}！+${score}分`);

            player.hasItem = null;
            
            // 产生脏盘子
            const cleaningStation = this.kitchenStations.find(
                s => s.type === 'cleaning' && s.team === player.team
            );
            if (cleaningStation) {
                cleaningStation.dirtyDishes++;
                player.stats.messCreated++;
            }

            setTimeout(() => this.spawnOrder(player.team), 1500);
            
            this.renderOrders();
        } else {
            this.showFloatingText(player.x, player.y, '没有匹配订单!', 'negative');
        }
    }

    handleCleaningStation(player, station) {
        if (station.dirtyDishes > 0 && !station.isCleaning) {
            station.isCleaning = true;
            station.progress = 0;
        }
    }

    handleTrash(player, station) {
        if (player.hasItem) {
            player.hasItem = null;
            player.stats.messCreated++;
        }
    }

    useItem(playerId, itemIndex) {
        const player = this.players.find(p => p.id === playerId);
        if (!player || !player.inventory[itemIndex]) return;
        if (this.state !== GameState.BATTLE || this.isPaused) return;

        const item = player.inventory[itemIndex];
        player.stats.itemsUsed++;

        switch(item.id) {
            case 'freeze_pot':
                const opponentTeam = player.team === 'red' ? 'blue' : 'red';
                const opponentStoves = this.kitchenStations.filter(
                    s => s.type === 'stove' && s.team === opponentTeam
                );
                if (opponentStoves.length > 0) {
                    const target = opponentStoves[Math.floor(Math.random() * opponentStoves.length)];
                    
                    // 检查对手是否有护盾
                    const oppPlayers = this.players.filter(p => p.team === opponentTeam);
                    let blocked = false;
                    oppPlayers.forEach(p => {
                        const shieldIndex = p.effects.findIndex(e => e.type === 'shield');
                        if (shieldIndex > -1) {
                            p.effects.splice(shieldIndex, 1);
                            blocked = true;
                            this.showFloatingText(p.x, p.y, '护盾抵挡!', 'positive');
                        }
                    });
                    
                    if (!blocked) {
                        target.isFrozen = true;
                        target.frozenTime = 3;
                        oppPlayers.forEach(p => p.stats.timesTargeted++);
                        this.showEventBanner(`🧊 ${player.name} 使用了冰冻锅！`);
                        setTimeout(() => this.hideEventBanner(), 2000);
                    }
                    
                    player.stats.offensiveItemsUsed++;
                }
                break;

            case 'speed_shoes':
                player.effects.push({ type: 'speed_boost', duration: 5 });
                this.showFloatingText(player.x, player.y, '加速!', 'positive');
                break;

            case 'swap_order':
                const opponentTeam2 = player.team === 'red' ? 'blue' : 'red';
                const myOrders = this.orders.filter(o => o.team === player.team && !o.isCompleted);
                const oppOrders = this.orders.filter(o => o.team === opponentTeam2 && !o.isCompleted);
                
                if (myOrders.length > 0 && oppOrders.length > 0) {
                    const oppPlayers2 = this.players.filter(p => p.team === opponentTeam2);
                    let blocked = false;
                    oppPlayers2.forEach(p => {
                        const shieldIndex = p.effects.findIndex(e => e.type === 'shield');
                        if (shieldIndex > -1) {
                            p.effects.splice(shieldIndex, 1);
                            blocked = true;
                        }
                    });
                    
                    if (!blocked) {
                        const myOrder = myOrders[Math.floor(Math.random() * myOrders.length)];
                        const oppOrder = oppOrders[Math.floor(Math.random() * oppOrders.length)];
                        
                        const temp = myOrder.recipe;
                        myOrder.recipe = oppOrder.recipe;
                        oppOrder.recipe = temp;
                        
                        myOrder.timeRemaining = myOrder.maxTime;
                        oppOrder.timeRemaining = oppOrder.maxTime;
                        
                        player.stats.offensiveItemsUsed++;
                        oppPlayers2.forEach(p => p.stats.timesTargeted++);
                        
                        this.renderOrders();
                        this.showEventBanner(`📋 ${player.name} 偷换了订单！`);
                        setTimeout(() => this.hideEventBanner(), 2000);
                    }
                }
                break;

            case 'clean_brush':
                const cleanStations = this.kitchenStations.filter(
                    s => s.type === 'cleaning' && s.team === player.team
                );
                cleanStations.forEach(s => {
                    s.dirtyDishes = 0;
                    s.isCleaning = false;
                    s.progress = 0;
                });
                player.stats.messCleaned += 3;
                this.showFloatingText(player.x, player.y, '全部清洁!', 'positive');
                break;

            case 'double_score':
                player.effects.push({ type: 'double_score', duration: -1 });
                this.showFloatingText(player.x, player.y, '双倍分准备!', 'positive');
                break;

            case 'shield':
                player.effects.push({ type: 'shield', duration: -1 });
                this.showFloatingText(player.x, player.y, '获得护盾!', 'positive');
                break;

            case 'time_extend':
                this.orders.filter(o => o.team === player.team && !o.isCompleted).forEach(o => {
                    o.timeRemaining += 10;
                    o.isUrgent = false;
                });
                this.renderOrders();
                this.showFloatingText(player.x, player.y, '+10秒!', 'positive');
                break;

            case 'instant_cook':
                const myStoves = this.kitchenStations.filter(
                    s => s.type === 'stove' && s.team === player.team && s.isCooking
                );
                if (myStoves.length > 0) {
                    const stove = myStoves[0];
                    if (stove.contents) {
                        stove.progress = stove.contents.cookTime;
                        stove.contents.isCooked = true;
                        stove.isCooking = false;
                    }
                    this.showFloatingText(player.x, player.y, '立即完成!', 'positive');
                }
                break;
        }

        player.inventory.splice(itemIndex, 1);
        this.renderPlayerHUDs();
    }

    openShop() {
        if (this.state !== GameState.BATTLE) return;
        this.pauseGame();
        document.getElementById('shop-screen').classList.add('active');
        this.renderShop();
    }

    closeShop() {
        document.getElementById('shop-screen').classList.remove('active');
        this.resumeGame();
    }

    renderShop() {
        const container = document.getElementById('shop-items');
        if (!container) return;
        container.innerHTML = '';

        const firstPlayer = this.players.find(p => !p.isAI);
        if (!firstPlayer) return;

        document.getElementById('shop-coins-display').textContent = this.coins[firstPlayer.team];

        ITEMS.forEach(item => {
            const card = document.createElement('div');
            
            let price = item.price;
            if (firstPlayer.character && firstPlayer.character.skillType === 'shop_discount') {
                price = Math.floor(price * (1 - firstPlayer.character.skillValue));
            }
            const canAfford = this.coins[firstPlayer.team] >= price;
            
            card.className = `shop-item ${canAfford ? '' : 'disabled'}`;
            
            card.innerHTML = `
                <div class="shop-item-icon">${item.emoji}</div>
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-desc">${item.description}</div>
                <div class="shop-item-price">💰 ${price}</div>
            `;
            
            card.addEventListener('click', () => this.buyItem(item));
            container.appendChild(card);
        });
    }

    buyItem(item) {
        const player = this.players.find(p => !p.isAI);
        if (!player) return;

        let price = item.price;
        if (player.character && player.character.skillType === 'shop_discount') {
            price = Math.floor(price * (1 - player.character.skillValue));
        }

        if (this.coins[player.team] >= price) {
            if (player.inventory.length < 3) {
                this.coins[player.team] -= price;
                player.inventory.push({ ...item });
                this.renderShop();
                this.renderPlayerHUDs();
            } else {
                alert('道具栏已满！最多携带3个道具。');
            }
        }
    }

    addScore(team, amount) {
        this.scores[team] = Math.max(0, this.scores[team] + amount);
        this.updateScoreDisplay();
    }

    updateScoreDisplay() {
        const redEl = document.getElementById('red-score');
        const blueEl = document.getElementById('blue-score');
        if (redEl) redEl.textContent = this.scores.red;
        if (blueEl) blueEl.textContent = this.scores.blue;
    }

    updateTimerDisplay() {
        const el = document.getElementById('battle-time');
        if (!el) return;
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = Math.floor(this.timeRemaining % 60);
        el.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    showFloatingText(x, y, text, type = 'positive') {
        const kitchenArea = document.getElementById('kitchen-area');
        if (!kitchenArea) return;
        
        const floatEl = document.createElement('div');
        floatEl.className = `floating-text ${type}`;
        floatEl.textContent = text;
        floatEl.style.left = x + 'px';
        floatEl.style.top = y + 'px';
        
        kitchenArea.appendChild(floatEl);
        
        setTimeout(() => floatEl.remove(), 1000);
    }

    showEventBanner(text) {
        const banner = document.getElementById('event-banner');
        if (banner) {
            banner.textContent = text;
            banner.classList.remove('hidden');
        }
    }

    hideEventBanner() {
        const banner = document.getElementById('event-banner');
        if (banner) {
            banner.classList.add('hidden');
        }
    }

    addHighlight(icon, text) {
        this.highlights.push({ icon, text, time: this.timeRemaining });
        if (this.highlights.length > 10) {
            this.highlights.shift();
        }
    }

    pauseGame() {
        this.isPaused = true;
        document.getElementById('pause-modal').classList.add('active');
    }

    resumeGame() {
        this.isPaused = false;
        document.getElementById('pause-modal').classList.remove('active');
    }

    toggleSpectate() {
        this.isSpectating = !this.isSpectating;
        const overlay = document.getElementById('spectate-overlay');
        if (overlay) {
            overlay.classList.toggle('hidden', !this.isSpectating);
        }
    }

    quitToResult() {
        this.isPaused = false;
        document.getElementById('pause-modal').classList.remove('active');
        this.endBattle();
    }

    endBattle() {
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
            this.gameLoop = null;
        }
        
        // 检查是否加时
        if (this.scores.red === this.scores.blue && this.timeRemaining <= 0) {
            this.timeRemaining = 30;
            this.showEventBanner('🎊 加时赛！平分进入加时！');
            setTimeout(() => {
                this.hideEventBanner();
                this.gameLoop = requestAnimationFrame((t) => this.update(t));
            }, 2000);
            return;
        }

        // 更新连胜
        if (this.scores.red > this.scores.blue) {
            this.winStreak.red++;
            this.winStreak.blue = 0;
        } else if (this.scores.blue > this.scores.red) {
            this.winStreak.blue++;
            this.winStreak.red = 0;
        }

        this.renderResult();
        this.showScreen('result-screen');
    }

    renderResult() {
        const winner = this.scores.red > this.scores.blue ? 'red' : (this.scores.blue > this.scores.red ? 'blue' : 'draw');
        
        document.getElementById('result-title').textContent = '🎉 比赛结束！';
        document.getElementById('winner-display').textContent = 
            winner === 'draw' ? '🤝 平局！' : 
            (winner === 'red' ? '🔴 红队胜利！' : '🔵 蓝队胜利！');
        
        document.getElementById('red-final-score').textContent = this.scores.red;
        document.getElementById('blue-final-score').textContent = this.scores.blue;

        // 玩家统计
        this.renderPlayerStats('red');
        this.renderPlayerStats('blue');

        // 搞笑称号
        this.renderAwards();

        // 连胜信息
        this.renderStreak();

        // 精彩瞬间
        this.renderHighlights();
    }

    renderPlayerStats(team) {
        const container = document.getElementById(`${team}-players-stats`);
        if (!container) return;
        container.innerHTML = '';

        const teamPlayers = this.players.filter(p => p.team === team);
        teamPlayers.forEach(player => {
            const row = document.createElement('div');
            row.className = 'player-stat-row';
            row.innerHTML = `
                <div>
                    <span style="margin-right: 8px;">${player.character ? player.character.emoji : '👤'}</span>
                    <span class="player-stat-name">${player.name}</span>
                </div>
                <div class="player-stat-detail">
                    完成 ${player.stats.ordersCompleted} 单 | 烹饪 ${player.stats.dishesCooked} 道
                </div>
            `;
            container.appendChild(row);
        });
    }

    renderAwards() {
        const container = document.getElementById('awards-list');
        if (!container) return;
        container.innerHTML = '';

        const awards = this.calculateAwards();
        awards.forEach(award => {
            const badge = document.createElement('div');
            badge.className = 'award-badge';
            badge.textContent = award;
            container.appendChild(badge);
        });
    }

    calculateAwards() {
        const awards = [];
        
        // 找各个统计项的极值
        const sortedByOrders = [...this.players].sort((a, b) => b.stats.ordersCompleted - a.stats.ordersCompleted);
        if (sortedByOrders[0].stats.ordersCompleted > 0) {
            awards.push(`⚡ 闪电厨师 - ${sortedByOrders[0].name}`);
        }
        
        const sortedByMess = [...this.players].sort((a, b) => b.stats.messCreated - a.stats.messCreated);
        if (sortedByMess[0].stats.messCreated > 0) {
            awards.push(`🌪️ 混乱制造机 - ${sortedByMess[0].name}`);
        }

        const sortedByClean = [...this.players].sort((a, b) => b.stats.messCleaned - a.stats.messCleaned);
        if (sortedByClean[0].stats.messCleaned > 0) {
            awards.push(`✨ 洁癖达人 - ${sortedByClean[0].name}`);
        }

        const sortedByTargeted = [...this.players].sort((a, b) => b.stats.timesTargeted - a.stats.timesTargeted);
        if (sortedByTargeted[0].stats.timesTargeted > 0) {
            awards.push(`🎯 靶子选手 - ${sortedByTargeted[0].name}`);
        }

        const sortedByOffensive = [...this.players].sort((a, b) => b.stats.offensiveItemsUsed - a.stats.offensiveItemsUsed);
        if (sortedByOffensive[0].stats.offensiveItemsUsed > 0) {
            awards.push(`😈 搞破坏专家 - ${sortedByOffensive[0].name}`);
        }

        const sortedByIdle = [...this.players].sort((a, b) => b.stats.idleTime - a.stats.idleTime);
        if (sortedByIdle[0].stats.idleTime > 5) {
            awards.push(`😴 划水大师 - ${sortedByIdle[0].name}`);
        }

        const sortedByDistance = [...this.players].sort((a, b) => b.stats.distanceMoved - a.stats.distanceMoved);
        if (sortedByDistance[0].stats.distanceMoved > 100) {
            awards.push(`🏃 马拉松选手 - ${sortedByDistance[0].name}`);
        }

        return awards.slice(0, 5);
    }

    renderStreak() {
        const container = document.getElementById('streak-info');
        if (!container) return;
        
        const winner = this.scores.red > this.scores.blue ? 'red' : 'blue';
        const streak = this.winStreak[winner];
        
        if (streak > 1) {
            const bonus = Math.min(streak * 10, 50);
            container.innerHTML = `
                <p>🏆 <span class="streak-number">${streak}</span> 连胜！</p>
                <p style="font-size: 14px; opacity: 0.8; margin-top: 5px;">下局金币奖励 +${bonus}%</p>
            `;
        } else {
            container.innerHTML = '<p style="opacity: 0.6;">连胜记录等待刷新...</p>';
        }
    }

    renderHighlights() {
        const container = document.getElementById('highlights-list');
        if (!container) return;
        container.innerHTML = '';

        const showHighlights = this.highlights.slice(-5).reverse();
        showHighlights.forEach(h => {
            const item = document.createElement('div');
            item.className = 'highlight-item';
            item.innerHTML = `
                <span class="highlight-icon">${h.icon}</span>
                <span class="highlight-text">${h.text}</span>
            `;
            container.appendChild(item);
        });

        if (showHighlights.length === 0) {
            container.innerHTML = '<p style="opacity: 0.6; text-align: center;">暂无精彩瞬间</p>';
        }
    }

    playAgain() {
        // 应用连胜金币奖励
        const winner = this.scores.red > this.scores.blue ? 'red' : 'blue';
        const streak = this.winStreak[winner];
        if (streak > 1) {
            const bonus = Math.min(streak * 10, 50);
            // 可以在这里添加金币奖励逻辑
        }

        this.showScreen('battle-screen');
        this.state = GameState.BATTLE;
        this.isPaused = false;
        setTimeout(() => this.initBattle(), 100);
    }

    backToLobby() {
        this.state = GameState.LOBBY;
        this.showScreen('lobby-screen');
    }

    renderLobby() {
        // 大厅已在HTML中渲染，这里可以添加额外逻辑
    }
}

// 启动游戏
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new KitchenGame();
});