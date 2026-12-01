import { game } from "./gamestate.js";
import { getMapOffsetX, getMapOffsetY, getUnitWidth, getUnitHeight } from "./map.js";
import { GAME_HEIGHT, GAME_WIDTH } from "./canvas.js";
import { t } from "./i18n/i18n.js";

const ACTIVITY_DRIFT_DURATION = 2;
const ACTIVITY_FADE_DURATION = 1;
const ACTIVITY_DURATION = ACTIVITY_DRIFT_DURATION + ACTIVITY_FADE_DURATION;
const ACTIVITY_DRIFT_DISTANCE = 36;
const ACTIVITY_LINE_HEIGHT = 24;
const TIP_FADE_START = 5;
const TIP_FADE_DURATION = 3;
const TIP_DURATION = TIP_FADE_START + TIP_FADE_DURATION;
const TIP_INTERVAL = 20;
const ACTIVITY_COLORS = {
    "activity.moneyGained": "#f1c40f",
    "activity.moneyLost": "#ff9f43",
    "activity.notEnoughMoney": "#ff3333",
    "activity.towerUpgraded": "#f39c12",
    "activity.evolution": "#f8d568",
    "activity.livesLost": "#e74c3c",
    "activity.waveStarted": "#c0392b",
    "activity.towerPlaced": "#58d68d",
    "activity.dropCollected": "#2ecc71",
    "activity.enemySuborned": "#5dade2"
};
const TIP_KEYS = [
    "tips.suborning",
    "tips.evolution",
    "tips.upgrading",
    "tips.disable",
    "tips.diversity",
    "tips.stacking",
    "tips.languages",
    "tips.tesla",
    "tips.descriptions",
    "tips.apple"
];

const activities = [];
const notificationCanvas = document.getElementById("gameNotificationCanvas");
notificationCanvas.width = GAME_WIDTH;
notificationCanvas.height = GAME_HEIGHT;
const notificationCtx = notificationCanvas.getContext("2d");
let tipElapsed = 0;
let currentTip = null;
let currentTipElapsed = 0;

export function notifyGameActivity(key, replacements = {}) {
    if (!game.realTimeStatUpdate) {
        return;
    }

    activities.push({ key, replacements, elapsed: 0 });
    if (activities.length > 6) {
        activities.shift();
    }
}

export function updateGameNotifications(realDeltaTime) {
    if (game.state !== "playing") {
        return;
    }

    for (const activity of activities) {
        activity.elapsed += realDeltaTime;
    }
    while (activities.length && activities[0].elapsed >= ACTIVITY_DURATION) {
        activities.shift();
    }

    if (currentTip) {
        currentTipElapsed += realDeltaTime;
        if (currentTipElapsed >= TIP_DURATION) {
            currentTip = null;
        }
    }

    tipElapsed += realDeltaTime;
    if (tipElapsed >= TIP_INTERVAL) {
        tipElapsed %= TIP_INTERVAL;
        if (game.showTips) {
            currentTip = TIP_KEYS[Math.floor(Math.random() * TIP_KEYS.length)];
            currentTipElapsed = 0;
        }
    }
}

export function drawGameNotifications() {
    notificationCtx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    if (!game.realTimeStatUpdate && !game.showTips) {
        return;
    }

    const mapX = getMapOffsetX();
    const mapY = getMapOffsetY();
    const mapWidth = game.currentMap.columns * getUnitWidth();
    const mapHeight = game.currentMap.rows * getUnitHeight();

    notificationCtx.save();
    notificationCtx.beginPath();
    notificationCtx.rect(mapX, mapY, mapWidth, mapHeight);
    notificationCtx.clip();

    if (game.realTimeStatUpdate) {
        notificationCtx.font = '16px "Segoe Print", cursive';
        notificationCtx.textAlign = "left";
        notificationCtx.textBaseline = "top";
        notificationCtx.lineWidth = 3;
        notificationCtx.strokeStyle = "rgba(0, 0, 0, 0.8)";

        for (let index = activities.length - 1; index >= 0; index--) {
            const activity = activities[index];
            const row = activities.length - 1 - index;
            const fadeProgress = Math.max(
                0,
                (activity.elapsed - ACTIVITY_DRIFT_DURATION) /
                    ACTIVITY_FADE_DURATION
            );
            const message = t(activity.key, activity.replacements);
            const driftProgress = Math.min(
                1,
                activity.elapsed / ACTIVITY_DRIFT_DURATION
            );
            const x = mapX + 8;
            const y = mapY + 8 + row * ACTIVITY_LINE_HEIGHT +
                driftProgress * ACTIVITY_DRIFT_DISTANCE;

            notificationCtx.globalAlpha = 1 - fadeProgress;
            notificationCtx.strokeText(message, x, y, mapWidth - 16);
            notificationCtx.fillStyle =
                ACTIVITY_COLORS[activity.key] ?? "#f1c40f";
            notificationCtx.fillText(message, x, y, mapWidth - 16);
        }
    }

    if (game.showTips && currentTip) {
        const fadeProgress = Math.max(
            0,
            (currentTipElapsed - TIP_FADE_START) / TIP_FADE_DURATION
        );
        notificationCtx.globalAlpha = 1 - fadeProgress;
        notificationCtx.font = '20px "Segoe Print", cursive';
        notificationCtx.textAlign = "left";
        notificationCtx.textBaseline = "bottom";
        notificationCtx.lineWidth = 3;
        notificationCtx.strokeStyle = "rgba(0, 0, 0, 0.85)";
        notificationCtx.fillStyle = "#c65b5b";
        const message = t(currentTip);
        const x = mapX + 8;
        const y = mapY + mapHeight - 8;
        notificationCtx.strokeText(message, x, y, mapWidth - 16);
        notificationCtx.fillText(message, x, y, mapWidth - 16);
    }

    notificationCtx.restore();
}
