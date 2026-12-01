import { canvas, ctx } from "./canvas.js";
import { game, GAME_STATES, enemies, allies, towers, projectiles, drops, subornEffects } from "./gamestate.js";
import { drawBackground } from "./background.js";
import { drawMap, canvasToGrid } from "./map.js";
import { updateEnemyInfo, getSelectedEnemy } from "./enemy.js";
import { mouse } from "./input.js";
import { showVictoryScreen, showDefeatScreen } from "./gameover.js";
import { drawExplosions } from "./effects/explosion.js";
import { drawGameNotifications } from "./gamenotifications.js";
import { TOWER_SPRITE_FLIP, TOWER_SPRITES } from "./sprites/towersprites.js";
import { updateCanvasCursor } from "./animations/allycursor.js";
import { moneyElement, livesElement, waveElement, speedButtons, autoStartButton } from "./elements.js";
import { t } from "./i18n/i18n.js";
import { TOWER_BALANCE, 
    getSelectedTowerType, 
    getSelectedPlacedTower, 
    canPlaceTower, 
    updateTowerButtons, 
    updateTowerInfo } from "./tower.js";

export function draw() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawBackground(
        ctx,
        canvas
    );

    drawMap(ctx);

    const selectedTower =
        getSelectedPlacedTower();
    const selectedTank = getSelectedEnemy();

    for (
        const tower of towers
    ) {
        tower.draw(
            ctx,
            game.showTowerRange || tower === selectedTower
        );
    }

    if (allies.includes(selectedTank)) {
        selectedTank.drawMovementDestination(ctx);
    }

    for (
        const enemy of enemies
    ) {
        enemy.draw(
            ctx,
            enemy === selectedTank,
            selectedTank?.isAllied && selectedTank.followTarget === enemy
        );
    }
    for (const ally of allies) {
        ally.draw(ctx, ally === selectedTank);
    }

    for (const drop of drops) {
        drop.draw(ctx);
    }

    for (const effect of subornEffects) {
        effect.draw(ctx);
    }

    drawExplosions(ctx);

    for (
        const projectile of
        projectiles
    ) {
        projectile.draw(ctx);
    }

    updateEnemyInfo();

    drawTowerPreview(
        ctx,
        mouse,
        getSelectedTowerType()
    );

    drawGameNotifications();

    if (game.state === GAME_STATES.VICTORY) {
        showVictoryScreen();
    } else if (game.state === GAME_STATES.DEFEAT) {
        showDefeatScreen();
    }
}

export function drawTowerPreview(
    ctx,
    mouse,
    selectedTowerType
) {

    const canvas = ctx.canvas;
    const restoreCursor = () => updateCanvasCursor(canvas);

    if (
        !mouse.insideCanvas ||
        game.state !== GAME_STATES.PLAYING ||
        game.gameOver ||
        game.won
    ) {
        restoreCursor();
        return;
    }

    if (!selectedTowerType) {
        restoreCursor();
        return;
    }

    const stats =
        TOWER_BALANCE[
            selectedTowerType
        ];

    if (!stats) {
        return;
    }

    const grid =
        canvasToGrid(
            mouse.x,
            mouse.y
        );

    if (
        grid.x < 0 ||
        grid.x >= game.currentMap.columns ||
        grid.y < 0 ||
        grid.y >= game.currentMap.rows
    ) {
        restoreCursor();
        return;
    }

    canvas.style.cursor = "none";

    const valid =
        canPlaceTower(
            mouse.x,
            mouse.y,
            selectedTowerType
        );

    ctx.save();

    ctx.beginPath();

    ctx.arc(
        mouse.x,
        mouse.y,
        stats.range,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle = "lightgray";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();

    const sprites = TOWER_SPRITES[selectedTowerType];

    if (!sprites) {
        return;
    }

    ctx.globalAlpha = valid ? 0.6 : 0.4;

    ctx.save();

    ctx.translate(
        mouse.x,
        mouse.y
    );

    ctx.drawImage(
        sprites.base,
        -stats.spriteSize / 2,
        -stats.spriteSize / 2,
        stats.spriteSize,
        stats.spriteSize
    );

    if (sprites.turret) {
        ctx.save();

        if (selectedTowerType !== "tesla") {
            ctx.rotate(
                Math.atan2(1, -1) +
                Math.PI / 2 +
                TOWER_SPRITE_FLIP
            );
        }

        ctx.drawImage(
            sprites.turret,
            -stats.spriteSize / 2,
            -stats.spriteSize / 2,
            stats.spriteSize,
            stats.spriteSize
        );

        ctx.restore();
    }

    ctx.restore();

    ctx.globalAlpha = 1;
}

export function updateUI() {

    moneyElement.textContent = game.money;
    livesElement.textContent = game.lives;
    waveElement.textContent = game.wave;

    updateTowerButtons();
    updateTowerInfo();
    
    speedButtons.forEach(
        (button) => {

            button.classList.toggle(
                "active",
                Number(button.dataset.speed) ===
                    game.speedMultiplier
            );
        }
    );

    autoStartButton.textContent =
        t(game.autoStart ? "game.autostart.on" : "game.autostart.off");

    autoStartButton.classList.toggle(
        "enabled",
        game.autoStart
    );
}

document.addEventListener("languagechange", updateUI);
