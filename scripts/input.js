import { canvas } from "./canvas.js";
import { game, GAME_STATES, enemies, allies } from "./gamestate.js";
import { clearEnemySelection, selectEnemy, getSelectedEnemy } from "./enemy.js";
import { canvasToGrid } from "./map.js";
import { 
    placeTower, 
    getTowerAt, 
    selectPlacedTower, 
    clearPlacedTowerSelection, 
    getSelectedTowerType, 
    getSelectedPlacedTower, 
    updateTowerInfo 
} from "./tower.js";

export const mouse = {
    x: 0,
    y: 0,
    insideCanvas: false
};

canvas.addEventListener(
    "mousemove",
    (event) => {

        const rect =
            canvas.getBoundingClientRect();

        const scaleX =
            canvas.width /
            rect.width;

        const scaleY =
            canvas.height /
            rect.height;

        mouse.x =
            (event.clientX - rect.left) *
            scaleX;

        mouse.y =
            (event.clientY - rect.top) *
            scaleY;

        mouse.insideCanvas = true;
        const hoveringEnemy = Boolean(getEnemyAt(mouse.x, mouse.y));
        canvas.dataset.enemyHovered = hoveringEnemy ? "true" : "false";
        const grid = canvasToGrid(mouse.x, mouse.y);
        const hoveringPath =
            !hoveringEnemy &&
            grid.x >= 0 &&
            grid.x < game.currentMap.columns &&
            grid.y >= 0 &&
            grid.y < game.currentMap.rows &&
            (
                game.currentMap.paths.some((path) =>
                    path.some((cell) => cell.x === grid.x && cell.y === grid.y)
                ) ||
                (game.currentMap.cpath || []).some(
                    (cell) => cell.x === grid.x && cell.y === grid.y
                )
            );
        canvas.dataset.pathHovered = hoveringPath ? "true" : "false";
    }
);


canvas.addEventListener(
    "mouseleave",
    () => {

        mouse.insideCanvas =
            false;
        canvas.dataset.enemyHovered = "false";
        canvas.dataset.pathHovered = "false";
    }
);


canvas.addEventListener(
    "click",
    () => {

        if (
            game.state !== GAME_STATES.PLAYING ||
            game.gameOver ||
            game.won
        ) {
            return;
        }

        const selected =
            getSelectedTowerType();

        if (selected) {

            placeTower(
                mouse.x,
                mouse.y,
                selected
            );

            updateTowerInfo();

            return;
        }

        const tower =
            getTowerAt(
                mouse.x,
                mouse.y
            );

        if (tower) {

            selectPlacedTower(
                tower
            );
        }
        else {
            const ally = getAllyAt(mouse.x, mouse.y);
            if (ally) {
                selectEnemy(ally);
                return;
            }
            const enemy =
                getEnemyAt(
                    mouse.x,
                    mouse.y
                );

            if (enemy) {
                selectEnemy(enemy);
            } else {
                clearPlacedTowerSelection();
                clearEnemySelection();
            }
        }
    }
);

canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    if (game.state !== GAME_STATES.PLAYING || game.gameOver || game.won) {
        return;
    }
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    const enemy = getEnemyAt(x, y);
    const selectedTower = getSelectedPlacedTower();
    if (selectedTower && !getSelectedTowerType()) {
        if (enemy) {
            selectedTower.setFocusTarget(enemy);
        }
        return;
    }

    const selected = getSelectedEnemy();
    if (!selected || !allies.includes(selected) || getSelectedTowerType()) {
        return;
    }
    if (enemy) {
        selected.setFollowTarget(enemy);
        return;
    }

    const grid = canvasToGrid(x, y);
    if (
        grid.x < 0 || grid.x >= game.currentMap.columns ||
        grid.y < 0 || grid.y >= game.currentMap.rows
    ) {
        return;
    }
    selected.moveTo(grid.x, grid.y);
});

function getEnemyAt(x, y) {
    for (let index = enemies.length - 1; index >= 0; index--) {
        const enemy = enemies[index];
        const hitboxRadius = Math.max(enemy.radius, enemy.spriteSize / 2);
        if (Math.hypot(enemy.x - x, enemy.y - y) <= hitboxRadius) {
            return enemy;
        }
    }

    return null;
}

function getAllyAt(x, y) {
    for (let index = allies.length - 1; index >= 0; index--) {
        const ally = allies[index];
        if (Math.hypot(ally.x - x, ally.y - y) <= ally.radius) {
            return ally;
        }
    }
    return null;
}
