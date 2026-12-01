import { map1 } from "./map.js";

export const DIFFICULTY_BALANCE = {
	normal: {
		startingMoneyModifier: 0,
		startingLivesModifier: 0,
		totalWavesModifier: 0,
		rewardModifier: 0,
		dropChanceModifier: 0,
		enemiesPerPathModifier: 0,
		tankHealthIncrease: 0,
		tankDefenseIncrease: 0,
		tankSpeedIncrease: 0,
		subornCostIncreasePercent: 0
	},
	easy: {
		startingMoneyModifier: 200,
		startingLivesModifier: 3,
		totalWavesModifier: -1,
		rewardModifier: 5,
		dropChanceModifier: 5,
		enemiesPerPathModifier: -1,
		tankHealthIncrease: 0,
		tankDefenseIncrease: 0,
		tankSpeedIncrease: 0,
		subornCostIncreasePercent: 0
	},
	hard: {
		startingMoneyModifier: -200,
		startingLivesModifier: -3,
		totalWavesModifier: 1,
		rewardModifier: -5,
		dropChanceModifier: -2,
		enemiesPerPathModifier: 1,
		tankHealthIncrease: 0,
		tankDefenseIncrease: 0,
		tankSpeedIncrease: 0,
		subornCostIncreasePercent: 0
	}
};

export const MAP_BALANCE = {
	1: {
		money: 800,
		lives: 10,
		spawnMode: "One after another",
		assignedSpawnInterval: 0.7
	},
	2: {
		money: 1500,
		lives: 20,
		spawnMode: "One after another",
		assignedSpawnInterval: 0.7
	},
	3: {
		money: 1300,
		lives: 15,
		spawnMode: "One after another",
		assignedSpawnInterval: 1.2
	},
	4: {
		money: 800,
		lives: 15,
		spawnMode: "One after another",
		assignedSpawnInterval: 0.7
	},
	5: {
		money: 1200,
		lives: 10,
		spawnMode: "One after another",
		assignedSpawnInterval: 0.7
	},
	6: {
		money: 800,
		lives: 10,
		spawnMode: "One after another",
		assignedSpawnInterval: 0.7
	}
};

const STORAGE_KEY = "game-advanced-settings";

const DEFAULTS = Object.freeze({
    showTankHealthBars: false,
    realTimeStatUpdate: false,
    waveStacking: false,
    autoStartDefault: "off",
    showTips: false,
    pauseWhenUnfocused: true
});

function loadSettings() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
        return { ...DEFAULTS };
    }

    try {
        const parsed = JSON.parse(stored);
        const loaded = { ...DEFAULTS };

        for (const key of Object.keys(DEFAULTS)) {
            const value = parsed[key];
            if (typeof value === typeof DEFAULTS[key]) {
                loaded[key] = key === "autoStartDefault"
                    ? (value === "on" ? "on" : "off")
                    : value;
            }
        }

        return loaded;
    } catch (error) {
        console.error("Could not load advanced settings:", error);
        return { ...DEFAULTS };
    }
}

export const advancedSettings = loadSettings();

export function updateAdvancedSetting(key, value) {
    if (
        !Object.hasOwn(DEFAULTS, key) ||
        typeof value !== typeof DEFAULTS[key] ||
        (key === "autoStartDefault" && value !== "on" && value !== "off")
    ) {
        console.error("Invalid advanced setting:", key, value);
        return;
    }

    advancedSettings[key] = value;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(advancedSettings));
}

export const GAME_STATES = Object.freeze({

    MAIN_MENU: "mainMenu",
    MAP_SELECTION: "mapSelection",
    GAME_TWEAKS: "gameTweaks",
    PLAYING: "playing",
    PAUSED: "paused",
    VICTORY: "victory",
    DEFEAT: "defeat"
});

export const game = {
    state: GAME_STATES.MAIN_MENU,

    gameOver: false,
    won: false,

    speedMultiplier: 1,
    autoStart: advancedSettings.autoStartDefault === "on",
    autoStartDefault: advancedSettings.autoStartDefault,
    showTankHealthBars: advancedSettings.showTankHealthBars,
    showTowerRange: false,
    realTimeStatUpdate: advancedSettings.realTimeStatUpdate,
    waveStacking: advancedSettings.waveStacking,
    showTips: advancedSettings.showTips,
    pauseWhenUnfocused: advancedSettings.pauseWhenUnfocused,
    difficulty: "normal",

    money: MAP_BALANCE[1].money,
    lives: MAP_BALANCE[1].lives,
    wave: 0,
    tanksDestroyed: 0,
    moneyEarned: 0,
    towersPlaced: 0,
    moneySpent: 0,
    elapsedTime: 0,

    enemiesToSpawn: 0,
    spawnTimer: 0,
    spawnInterval: 1,
    waveQueue: [],

    currentMap: map1,
    currentMapId: 1
};

export function setGameState(newState) {
    const validStates = Object.values(GAME_STATES);

    if (!validStates.includes(newState)) {
        console.error("Invalid game state:", newState);
        return;
    }

    game.state = newState;
}

export function resetGame() {

    const mapBalance = MAP_BALANCE[game.currentMapId];

    const difficultyBalance = DIFFICULTY_BALANCE[game.difficulty] ?? {};
    game.money = Math.max(
        0,
        mapBalance.money + (difficultyBalance.startingMoneyModifier ?? 0)
    );
    game.lives = Math.max(
        1,
        mapBalance.lives + (difficultyBalance.startingLivesModifier ?? 0)
    );
    game.wave = 0;
    game.tanksDestroyed = 0;
    game.moneyEarned = 0;
    game.towersPlaced = 0;
    game.moneySpent = 0;
    game.elapsedTime = 0;

    game.enemiesToSpawn = 0;
    game.spawnTimer = 0;
    game.spawnInterval =
        mapBalance.assignedSpawnInterval;
    game.waveQueue = [];

    game.speedMultiplier = 1;
    game.autoStartDefault = advancedSettings.autoStartDefault;
    game.autoStart = game.autoStartDefault === "on";
    game.showTankHealthBars = advancedSettings.showTankHealthBars;
    game.showTowerRange = false;
    game.realTimeStatUpdate = advancedSettings.realTimeStatUpdate;
    game.waveStacking = advancedSettings.waveStacking;
    game.showTips = advancedSettings.showTips;
    game.pauseWhenUnfocused = advancedSettings.pauseWhenUnfocused;

    game.gameOver = false;
    game.won = false;

    enemies.length = 0;
    allies.length = 0;
    towers.length = 0;
    projectiles.length = 0;
    explosions.length = 0;
    drops.length = 0;
    subornEffects.length = 0;
}

export const enemies = [];
export const allies = [];
export const towers = [];
export const projectiles = [];
export const explosions = [];
export const drops = [];
export const subornEffects = [];
