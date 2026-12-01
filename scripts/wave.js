import { game, GAME_STATES, enemies, DIFFICULTY_BALANCE, MAP_BALANCE } from "./gamestate.js";
import { Enemy } from "./enemy.js";
import { updateUI } from "./renderer.js";
import { playUpdateSFX } from "./audiomanager.js";
import { notifyGameActivity } from "./gamenotifications.js";
import { startWaveButton } from "./elements.js";
import { t } from "./i18n/i18n.js";

const lightTank = "lightTank";
const mediumTank = "mediumTank";
const scouter = "scouter";
const tankKiller = "tankKiller";
const rocketTank = "rocketTank";
const rayTank = "rayTank";
const heavyTank = "heavyTank";
const megaTank = "megaTank";

export const WAVES_BALANCE = {
    map1: {
        cycles: 4,
        startingEvolution: 0,
        evolutionIncreasePerCycle: 1,
        amountIncreasePerCycle: 0,
        sequence: [
            { type: lightTank, waves: 3, amount: 5 },
            { type: mediumTank, waves: 3, amount: 5 },
            { type: scouter, waves: 3, amount: 5 },
            { type: tankKiller, waves: 3, amount: 5 },
            { type: rocketTank, waves: 3, amount: 5 },
            { type: rayTank, waves: 3, amount: 5 },
            { type: heavyTank, waves: 3, amount: 5 }
        ],
        finalWave: { type: megaTank, amount: 1, evolution: 3 }
    },
    map2: {
        cycles: 4,
        startingEvolution: 0,
        evolutionIncreasePerCycle: 1,
        amountIncreasePerCycle: 0,
        sequence: [
            { type: lightTank, waves: 3, amount: 8 },
            { type: mediumTank, waves: 3, amount: 8 },
            { type: scouter, waves: 3, amount: 8 },
            { type: tankKiller, waves: 3, amount: 8 },
            { type: rocketTank, waves: 3, amount: 8 },
            { type: rayTank, waves: 3, amount: 8 },
            { type: heavyTank, waves: 3, amount: 8 }
        ],
        finalWave: { type: megaTank, amount: 1, evolution: 3 }
    },
    map3: {
        cycles: 4,
        startingEvolution: 0,
        evolutionIncreasePerCycle: 1,
        amountIncreasePerCycle: 1,
        sequence: [
            { type: lightTank, waves: 3, amount: 5 },
            { type: mediumTank, waves: 3, amount: 5 },
            { type: scouter, waves: 3, amount: 5 },
            { type: tankKiller, waves: 3, amount: 5 },
            { type: rocketTank, waves: 3, amount: 5 },
            { type: rayTank, waves: 3, amount: 5 },
            { type: heavyTank, waves: 3, amount: 5 }
        ],
        finalWave: { type: megaTank, amount: 1, evolution: 3 }
    },
    map4: {
        cycles: 4,
        startingEvolution: 0,
        evolutionIncreasePerCycle: 1,
        amountIncreasePerCycle: 0,
        sequence: [
            { type: lightTank, waves: 3, amount: 9 },
            { type: mediumTank, waves: 3, amount: 9 },
            { type: scouter, waves: 3, amount: 9 },
            { type: tankKiller, waves: 3, amount: 9 },
            { type: rocketTank, waves: 3, amount: 9 },
            { type: rayTank, waves: 3, amount: 9 },
            { type: heavyTank, waves: 3, amount: 9 }
        ],
        finalWave: { type: megaTank, amount: 1, evolution: 3 }
    },
    map5: {
        cycles: 4,
        startingEvolution: 0,
        evolutionIncreasePerCycle: 1,
        amountIncreasePerCycle: 1,
        sequence: [
            { type: lightTank, waves: 3, amount: 8 },
            { type: mediumTank, waves: 3, amount: 8 },
            { type: scouter, waves: 3, amount: 8 },
            { type: tankKiller, waves: 3, amount: 8 },
            { type: rocketTank, waves: 3, amount: 8 },
            { type: rayTank, waves: 3, amount: 8 },
            { type: heavyTank, waves: 3, amount: 8 }
        ],
        finalWave: { type: megaTank, amount: 1, evolution: 3 }
    },
    map6: {
        cycles: 4,
        startingEvolution: 0,
        evolutionIncreasePerCycle: 1,
        amountIncreasePerCycle: 1,
        sequence: [
            { type: lightTank, waves: 3, amount: 8 },
            { type: mediumTank, waves: 3, amount: 8 },
            { type: scouter, waves: 3, amount: 8 },
            { type: tankKiller, waves: 3, amount: 8 },
            { type: rocketTank, waves: 3, amount: 8 },
            { type: rayTank, waves: 3, amount: 8 },
            { type: heavyTank, waves: 3, amount: 8 }
        ],
        finalWave: { type: megaTank, amount: 1, evolution: 3 }
    }
};

export function getAdjustedWaveSequence(waveSetName, totalWavesModifier = 0) {
    const waveSet = WAVES_BALANCE[waveSetName];
    if (!waveSet) {
        return null;
    }

    const modifier = Number.isFinite(totalWavesModifier)
        ? Math.trunc(totalWavesModifier)
        : 0;

    return waveSet.sequence.map((stage) => ({
        ...stage,
        waves: Math.max(0, stage.waves + modifier)
    }));
}

export function getWaveSetTotalCount(waveSetName, totalWavesModifier = 0) {
    const waveSet = WAVES_BALANCE[waveSetName];
    const adjustedSequence = getAdjustedWaveSequence(
        waveSetName,
        totalWavesModifier
    );
    if (!waveSet || !adjustedSequence) {
        return 0;
    }

    const wavesPerCycle = adjustedSequence.reduce(
        (total, stage) => total + stage.waves,
        0
    );
    return wavesPerCycle * waveSet.cycles + (waveSet.finalWave ? 1 : 0);
}

export const WAVE_COUNTDOWN_SECONDS = 80;
const SPAWN_MODES = Object.freeze({
    ONE_AFTER_ANOTHER: "One after another",
    RAPID: "Rapid",
    ASSIGNED: "Assigned"
});
let lastSpawnedEnemies = [];
let waveCountdownRemaining = null;
let displayedCountdownSecond = null;

function updateWaveButtonText() {
    if (game.wave === 0) {
        waveCountdownRemaining = null;
        startWaveButton.textContent = t("game.startwave");
        displayedCountdownSecond = null;
        return;
    }

    if (waveCountdownRemaining === null || isLastWaveCompleted()) {
        startWaveButton.textContent = t("game.startwave");
        displayedCountdownSecond = null;
        return;
    }

    const secondsRemaining = Math.ceil(waveCountdownRemaining);
    if (secondsRemaining === displayedCountdownSecond) {
        return;
    }

    displayedCountdownSecond = secondsRemaining;
    startWaveButton.textContent = t("game.nextwave", {
        time: secondsRemaining
    });
}

document.addEventListener("languagechange", () => {
    displayedCountdownSecond = null;
    updateWaveButtonText();
});

export function resetWaveCountdown() {
    waveCountdownRemaining = null;
    displayedCountdownSecond = null;
    updateWaveButtonText();
}

export function updateWaveCountdown(deltaTime) {
    if (
        game.wave === 0 ||
        game.state !== GAME_STATES.PLAYING ||
        game.gameOver ||
        game.won
    ) {
        return;
    }

    if (isLastWaveCompleted()) {
        waveCountdownRemaining = null;
        updateWaveButtonText();
        return;
    }

    if (waveCountdownRemaining === null) {
        waveCountdownRemaining = WAVE_COUNTDOWN_SECONDS;
    }

    waveCountdownRemaining = Math.max(0, waveCountdownRemaining - deltaTime);
    if (waveCountdownRemaining === 0) {
        if (!startWave(true)) {
            waveCountdownRemaining = WAVE_COUNTDOWN_SECONDS;
            displayedCountdownSecond = null;
            updateWaveButtonText();
        }
    } else {
        updateWaveButtonText();
    }
}

export function getTotalWaveCount() {
    const totalWavesModifier =
        DIFFICULTY_BALANCE[game.difficulty]?.totalWavesModifier ?? 0;
    return getWaveSetTotalCount(game.currentMap.waveSet, totalWavesModifier);
}

export function isLastWaveCompleted() {
    const totalWaves = getTotalWaveCount();
    return totalWaves > 0 && game.wave >= totalWaves;
}

export function startWave(force = false) {

    if (
        game.state !==
        GAME_STATES.PLAYING ||
        game.gameOver ||
        game.won
    ) {
        return false;
    }

    if (
        !force &&
        game.enemiesToSpawn > 0
    ) {
        return false;
    }

    if (!force && !game.waveStacking && enemies.length > 0) {
        return false;
    }

    const validPaths =
        game.currentMap.paths.filter(
            (path) =>
                path.length > 0
        );


    if (
        validPaths.length === 0
    ) {

        console.error(
            "Cannot start wave: " +
            "the current map has no paths."
        );

        return false;
    }


    if (isLastWaveCompleted()) {
        if (game.enemiesToSpawn > 0 || enemies.length > 0) {
            return false;
        }

        game.won = true;
        game.state = GAME_STATES.VICTORY;

        updateUI();

        return true;
    }

    const mapBalance = MAP_BALANCE[game.currentMapId];
    if (
        !Object.values(SPAWN_MODES).includes(mapBalance.spawnMode) ||
        (
            mapBalance.spawnMode === SPAWN_MODES.ASSIGNED &&
            (!Number.isFinite(mapBalance.assignedSpawnInterval) ||
                mapBalance.assignedSpawnInterval <= 0)
        )
    ) {
        console.error(
            "Invalid spawn settings for map:",
            game.currentMapId,
            mapBalance
        );
        return false;
    }

    const nextWave =
        game.wave + 1;


    game.wave =
        nextWave;

    switch (
        game.currentMap.waveType
    ) {

        case 1:
            createPresetWave();
            break;

        case 2:
        case 3:
        case 4:
            createMultiPathWave(game.currentMap.waveType);
            break;

        default:

            console.error(
                "Unknown wave type:",
                game.currentMap.waveType
            );

            game.waveQueue = [];
            game.enemiesToSpawn = 0;

            return false;
    }

    game.spawnTimer = 0;
    game.spawnInterval = mapBalance.assignedSpawnInterval;
    lastSpawnedEnemies = [];
    waveCountdownRemaining = WAVE_COUNTDOWN_SECONDS;
    displayedCountdownSecond = null;
    updateWaveButtonText();

    playUpdateSFX("waveStarted");
    notifyGameActivity("activity.waveStarted");

    updateUI();
    return true;
}

function createPresetWave() {
    const waveGroups = getWaveGroupsForCurrentWave();
    if (!waveGroups) {
        return;
    }

    const path = game.currentMap.paths[0];
    const waveQueue = [];
    for (const group of waveGroups) {
        waveQueue.push({ ...group, path });
    }

    game.waveQueue.push(...waveQueue);
    game.enemiesToSpawn = getTotalEnemiesInQueue();
}

function createMultiPathWave(pathCount) {
    const waveGroups = getWaveGroupsForCurrentWave();
    if (!waveGroups) {
        return;
    }

    const paths = game.currentMap.paths;
    if (paths.length !== pathCount) {
        console.error(`Wave Type ${pathCount} requires exactly ${pathCount} paths.`);

        game.waveQueue = [];
        game.enemiesToSpawn = 0;

        return;
    }


    const waveQueue = [];
    let nextPathIndex = 0;

    for (const group of waveGroups) {
        for (let i = 0; i < group.amount; i += paths.length) {
            const batchSize = Math.min(paths.length, group.amount - i);
            waveQueue.push({
                batch: Array.from({ length: batchSize }, (_, index) => ({
                    type: group.type,
                    path: paths[(nextPathIndex + index) % paths.length],
                    evolution: group.evolution
                }))
            });
            nextPathIndex = (nextPathIndex + batchSize) % paths.length;
        }
    }

    game.waveQueue.push(...waveQueue);
    game.enemiesToSpawn = getTotalEnemiesInQueue();
}

function getWaveGroupsForCurrentWave() {
    const waveSet = WAVES_BALANCE[game.currentMap.waveSet];
    if (!waveSet) {
        console.error("Missing wave balance for map:", game.currentMap.waveSet);
        game.waveQueue = [];
        game.enemiesToSpawn = 0;
        return null;
    }

    const totalWavesModifier =
        DIFFICULTY_BALANCE[game.difficulty]?.totalWavesModifier ?? 0;
    const adjustedSequence = getAdjustedWaveSequence(
        game.currentMap.waveSet,
        totalWavesModifier
    );
    const wavesPerCycle = adjustedSequence.reduce(
        (total, stage) => total + stage.waves,
        0
    );
    const totalWaves = getTotalWaveCount();
    const regularWaveCount = totalWaves - (waveSet.finalWave ? 1 : 0);
    if (game.wave > regularWaveCount) {
        return waveSet.finalWave
            ? [applyDifficultyToWaveGroup({
                ...waveSet.finalWave,
                evolution: waveSet.finalWave.evolution ?? 0
            })]
            : [];
    }

    const regularWaveIndex = game.wave - 1;
    const cycleWave = regularWaveIndex % wavesPerCycle;
    const cycleIndex = Math.floor(regularWaveIndex / wavesPerCycle);
    const evolutionCycleIndex = Math.min(cycleIndex, waveSet.cycles - 1);

    let stageStart = 0;
    for (const stage of adjustedSequence) {
        if (cycleWave < stageStart + stage.waves) {
            return [applyDifficultyToWaveGroup({
                type: stage.type,
                amount: stage.amount + cycleIndex * waveSet.amountIncreasePerCycle,
                evolution: waveSet.startingEvolution +
                    evolutionCycleIndex * waveSet.evolutionIncreasePerCycle
            })];
        }
        stageStart += stage.waves;
    }

    return [];
}

function applyDifficultyToWaveGroup(group) {
    const modifier =
        DIFFICULTY_BALANCE[game.difficulty]?.enemiesPerPathModifier ?? 0;
    const pathCount = Math.max(1, game.currentMap.paths.length);
    return {
        ...group,
        amount: Math.max(1, group.amount + modifier * pathCount)
    };
}


function getTotalEnemiesInQueue() {

    let total = 0;

    for (
        const group of game.waveQueue
    ) {

        if (group.batch) {

            total += group.batch.length;
        }

        else {

            total += group.amount;
        }
    }

    return total;
}

export function getNextEnemyBatch() {

    if (
        game.waveQueue.length === 0
    ) {
        return null;
    }

    const next = game.waveQueue[0];

    // Map 2 batch
    if (next.batch) {
        
        game.waveQueue.shift();

        return next.batch;
    }

    return null;
}

export function getNextEnemy() {

    for (
        const group of game.waveQueue
    ) {

        if (
            group.amount > 0
        ) {

            group.amount--;

            return {

                type: group.type,

                path: group.path,

                evolution: group.evolution
            };
        }
    }


    return null;
}

export function spawnEnemies(deltaTime) {

    if (
        game.enemiesToSpawn <= 0
    ) {
        return;
    }

    const spawnMode = MAP_BALANCE[game.currentMapId].spawnMode;
    if (!Object.values(SPAWN_MODES).includes(spawnMode)) {
        console.error(
            "Unknown spawn mode:",
            spawnMode,
            "for map:",
            game.currentMapId
        );
        return;
    }

    if (
        spawnMode === SPAWN_MODES.ONE_AFTER_ANOTHER ||
        spawnMode === SPAWN_MODES.RAPID
    ) {
        const pathCellsToPass =
            spawnMode === SPAWN_MODES.ONE_AFTER_ANOTHER ? 2 : 1;
        const previousEnemiesHavePassedCells = lastSpawnedEnemies.every(
            (enemy) =>
                enemy.destroyed ||
                enemy.reachedEnd ||
                enemy.pathIndex >= Math.min(
                    pathCellsToPass,
                    enemy.path.length - 1
                )
        );
        if (!previousEnemiesHavePassedCells) {
            return;
        }
    } else {
        game.spawnTimer -= deltaTime;
        if (game.spawnTimer > 0) {
            return;
        }
    }

    if ([2, 3, 4].includes(game.currentMap.waveType)) {

        const batch = getNextEnemyBatch();

        if (!batch) {
            
            game.enemiesToSpawn = 0;

            return;
        }

        lastSpawnedEnemies = [];
        for (
            const enemyData of batch
        ) {
            const enemy = createWaveEnemy(
                enemyData.type,
                enemyData.path,
                enemyData.evolution
            );
            enemies.push(enemy);
            lastSpawnedEnemies.push(enemy);

            game.enemiesToSpawn--;
        }

        if (spawnMode === SPAWN_MODES.ASSIGNED) {
            game.spawnTimer = game.spawnInterval;
        }

        return;
    }

    const enemyData = getNextEnemy();


    if (
        !enemyData
    ) {

        game.enemiesToSpawn = 0;

        return;
    }


    const enemy = createWaveEnemy(
        enemyData.type,
        enemyData.path,
        enemyData.evolution
    );
    enemies.push(enemy);
    lastSpawnedEnemies = [enemy];


    game.enemiesToSpawn--;


    if (spawnMode === SPAWN_MODES.ASSIGNED) {
        game.spawnTimer = game.spawnInterval;
    }
}

function createWaveEnemy(type, path, evolution = 0) {
    const enemy = new Enemy(type, path);
    for (let level = 0; level < evolution; level++) {
        if (!enemy.evolve(false)) {
            console.error("Wave requests an unavailable enemy evolution:", type, evolution);
            break;
        }
    }
    return enemy;
}
