import { enemies, game } from "./gamestate.js";
import { gridToCanvas } from "./map.js";

function getAngleDifference(targetAngle, currentAngle) {
    return Math.atan2(
        Math.sin(targetAngle - currentAngle),
        Math.cos(targetAngle - currentAngle)
    );
}

function getAllPathCells() {
    const allPathCells = new Map();
    for (const path of [...game.currentMap.paths, game.currentMap.cpath || []]) {
        for (const cell of path) {
            allPathCells.set(`${cell.x},${cell.y}`, cell);
        }
    }
    return allPathCells;
}

export function updateAllyPathMovement(ally, deltaTime) {
    if (ally.followTarget) {
        if (
            !enemies.includes(ally.followTarget) ||
            ally.followTarget.destroyed ||
            ally.followTarget.reachedEnd
        ) {
            ally.followTarget = null;
            ally.followRouteCellKey = null;
            ally.route = [];
            ally.routeIndex = 0;
            ally.target = null;
            ally.movementStopped = true;
        } else {
            const path = ally.followTarget.path;
            const pathIndex = Math.min(ally.followTarget.pathIndex, path.length - 1);
            const targetCell = getNearestAllyPathCell(
                path,
                ally.followTarget.x,
                ally.followTarget.y,
                pathIndex,
                Math.min(pathIndex + 2, path.length)
            );
            if (targetCell) {
                const targetCellKey = `${targetCell.x},${targetCell.y}`;
                if (targetCellKey !== ally.followRouteCellKey) {
                    if (setAllyRouteToCell(ally, targetCell)) {
                        ally.followRouteCellKey = targetCellKey;
                    } else {
                        console.error("Cannot follow enemy: no path to target cell.", targetCell);
                        ally.followTarget = null;
                    }
                }
            }
        }
    }

    if (ally.movementStopped || ally.routeIndex >= ally.route.length) {
        return;
    }
    const target = gridToCanvas(
        ally.route[ally.routeIndex].x,
        ally.route[ally.routeIndex].y
    );
    const dx = target.x - ally.x;
    const dy = target.y - ally.y;
    const distance = Math.hypot(dx, dy);
    moveAllyToward(ally, dx, dy, distance, deltaTime, target);
}

function moveAllyToward(ally, dx, dy, distance, deltaTime, target = null) {
    const moveDistance = Math.min(distance, ally.speed * deltaTime);
    if (distance > 0) {
        const targetAngle = Math.atan2(dy, dx);
        const angleDifference = getAngleDifference(targetAngle, ally.angle);
        const maximumTurn = ally.turnSpeed * deltaTime;
        if (Math.abs(angleDifference) > 0.01) {
            const turn = Math.min(Math.abs(angleDifference), maximumTurn);
            ally.angle += Math.sign(angleDifference) * turn;
            if (turn >= Math.abs(angleDifference)) {
                ally.angle = targetAngle;
            }
            return;
        }
        ally.angle = targetAngle;
    }

    if (target && distance <= moveDistance) {
        ally.x = target.x;
        ally.y = target.y;
        ally.routeIndex++;
    } else if (distance > 0) {
        ally.x += dx / distance * moveDistance;
        ally.y += dy / distance * moveDistance;
    }
}

export function moveAllyToPathCell(ally, gridX, gridY) {
    ally.followTarget = null;
    ally.followRouteCellKey = null;
    const allPathCells = getAllPathCells();
    const target = allPathCells.get(`${gridX},${gridY}`);
    if (!target) {
        return false;
    }

    const routeSet = setAllyRouteToCell(ally, target, allPathCells);
    if (routeSet) {
        ally.movementStopped = false;
    }
    return routeSet;
}

function getNearestAllyPathCell(path, x, y, startIndex = 0, endIndex = path.length) {
    let nearestCell = null;
    let nearestDistance = Infinity;
    for (let index = startIndex; index < endIndex; index++) {
        const cell = path[index];
        const position = gridToCanvas(cell.x, cell.y);
        const distance = Math.hypot(position.x - x, position.y - y);
        if (distance < nearestDistance) {
            nearestCell = cell;
            nearestDistance = distance;
        }
    }
    return nearestCell;
}

function setAllyRouteToCell(ally, target, allPathCells = null) {
    if (!allPathCells) {
        allPathCells = new Map();
    }
    if (allPathCells.size === 0) {
        allPathCells = getAllPathCells();
    }

    let start = ally.route[ally.routeIndex];
    if (!start || !allPathCells.has(`${start.x},${start.y}`)) {
        start = null;
        let nearestDistance = Infinity;
        for (const cell of allPathCells.values()) {
            const cellPosition = gridToCanvas(cell.x, cell.y);
            const distance = Math.hypot(cellPosition.x - ally.x, cellPosition.y - ally.y);
            if (distance < nearestDistance) {
                start = cell;
                nearestDistance = distance;
            }
        }
    }
    if (!start) {
        return false;
    }

    const queue = [start];
    const previous = new Map([[`${start.x},${start.y}`, null]]);
    while (queue.length > 0 && !previous.has(`${target.x},${target.y}`)) {
        const current = queue.shift();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const neighbor = allPathCells.get(`${current.x + dx},${current.y + dy}`);
            if (!neighbor) {
                continue;
            }
            const key = `${neighbor.x},${neighbor.y}`;
            if (!previous.has(key)) {
                previous.set(key, current);
                queue.push(neighbor);
            }
        }
    }
    if (!previous.has(`${target.x},${target.y}`)) {
        return false;
    }

    const route = [];
    let cell = target;
    while (cell) {
        route.push(cell);
        cell = previous.get(`${cell.x},${cell.y}`);
    }
    ally.route = route.reverse();
    ally.routeIndex = 0;
    return true;
}

export function getEnemyPathStartPosition(path) {
    return gridToCanvas(path[0].x, path[0].y);
}

export function getEnemyPathStartingAngle(path) {
    const nextGrid = path[1];
    return nextGrid
        ? Math.atan2(nextGrid.y - path[0].y, nextGrid.x - path[0].x)
        : 0;
}

export function startEnemyPathTurn(enemy) {
    const currentGrid = enemy.path[enemy.pathIndex];
    const nextGrid = enemy.path[enemy.pathIndex + 1];
    if (!nextGrid) {
        return;
    }

    const targetAngle = Math.atan2(
        nextGrid.y - currentGrid.y,
        nextGrid.x - currentGrid.x
    );
    const angleDifference = Math.atan2(
        Math.sin(targetAngle - enemy.angle),
        Math.cos(targetAngle - enemy.angle)
    );

    if (Math.abs(angleDifference) < 0.01) {
        enemy.angle = targetAngle;
        return;
    }

    enemy.turnTargetAngle = targetAngle;
    enemy.isTurning = true;
}

export function updateEnemyPathMovement(enemy, deltaTime, onReachedEnd) {
    if (enemy.reachedEnd || enemy.destroyed) {
        return;
    }

    if (enemy.isTurning) {
        const difference = Math.atan2(
            Math.sin(enemy.turnTargetAngle - enemy.angle),
            Math.cos(enemy.turnTargetAngle - enemy.angle)
        );
        const turn = Math.min(
            Math.abs(difference),
            enemy.turnSpeed * deltaTime
        );
        enemy.angle += Math.sign(difference) * turn;
        if (turn >= Math.abs(difference)) {
            enemy.angle = enemy.turnTargetAngle;
            enemy.isTurning = false;
        }
        return;
    }

    const targetGrid = enemy.path[enemy.pathIndex + 1];
    if (!targetGrid) {
        enemy.reachedEnd = true;
        onReachedEnd();
        return;
    }

    const target = gridToCanvas(targetGrid.x, targetGrid.y);
    const dx = target.x - enemy.x;
    const dy = target.y - enemy.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= enemy.speed * deltaTime) {
        enemy.x = target.x;
        enemy.y = target.y;
        enemy.pathIndex++;
        startEnemyPathTurn(enemy);
    } else if (distance > 0) {
        enemy.x += dx / distance * enemy.speed * deltaTime;
        enemy.y += dy / distance * enemy.speed * deltaTime;
    }
}

export function findEnemyDropPosition(path, x, y, occupiedCells) {
    let deathPathIndex = -1;
    let nearestDistance = Infinity;
    for (let index = 0; index < path.length; index++) {
        const cell = path[index];
        const position = gridToCanvas(cell.x, cell.y);
        const distance = Math.hypot(position.x - x, position.y - y);
        if (distance < nearestDistance) {
            deathPathIndex = index;
            nearestDistance = distance;
        }
    }

    for (let distance = 0; distance < path.length; distance++) {
        const candidateIndexes = distance === 0
            ? [deathPathIndex]
            : [deathPathIndex - distance, deathPathIndex + distance];
        for (const index of candidateIndexes) {
            const cell = path[index];
            if (!cell || occupiedCells.has(`${cell.x},${cell.y}`)) {
                continue;
            }
            return {
                cell,
                position: index === deathPathIndex
                    ? { x, y }
                    : gridToCanvas(cell.x, cell.y)
            };
        }
    }

    return null;
}
