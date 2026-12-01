import { AUDIO_BALANCE, playAudio, playUpdateSFX } from "./audiomanager.js";
import { enemies, projectiles, game, towers } from "./gamestate.js";
import { TOWER_SPRITE_FLIP, TOWER_SPRITES } from "./sprites/towersprites.js";
import { drawEvolutionIndicators } from "./effects/status.js";
import { Projectile, PROJECTILE_BALANCE } from "./projectile.js";
import { canvasToGrid, gridToCanvas } from "./map.js";
import { updateUI } from "./renderer.js";
import { notifyGameActivity } from "./gamenotifications.js";
import { t } from "./i18n/i18n.js";
import { clearEnemySelection } from "./enemy.js";
import { addUpgradeEffect } from "./effects/upgrade.js";
import { 
    sellPlacedTowerButton, 
    upgradePlacedTowerButton, 
    towerInfoIcon, 
    towerInfoTitle, 
    towerInfoCost, 
    towerInfoDescription, 
    towerInfoDamage, 
    towerInfoLevel, 
    towerInfoFireRate, 
    towerInfoRange, 
    towerInfoSlow, 
    towerInfoSlowContainer, 
    towerInfoShrink, 
    towerInfoShrinkContainer, 
    towerInfoCollect, 
    towerInfoCollectContainer, 
    cancelPlacementButton, 
    upgradeCostPopup, 
    sellValuePopup, 
    towerButtons 
} from "./elements.js";

export const TOWER_UPGRADE_BALANCE = [
	{
		costMultiplier: 0.5,
		damageBonus: 0.1,
		fireRateAddition: 0.1,
		rangeAddition: 5,
		slowValueAddition: 4,
		slowDurationAddition: 0.25,
		shrinkValueAddition: 4,
		shrinkDurationAddition: 0.25,
		collectValueAddition: 2
	},
	{
		costMultiplier: 1.5,
		damageBonus: 0.15,
		fireRateAddition: 0.1,
		rangeAddition: 5,
		slowValueAddition: 4,
		slowDurationAddition: 0.25,
		shrinkValueAddition: 4,
		shrinkDurationAddition: 0.25,
		collectValueAddition: 2
	},
	{
		costMultiplier: 3,
		damageBonus: 0.25,
		fireRateAddition: 0.1,
		rangeAddition: 5,
		slowValueAddition: 4,
		slowDurationAddition: 0.25,
		shrinkValueAddition: 4,
		shrinkDurationAddition: 0.25,
		collectValueAddition: 2
	}
];

export const TOWER_BALANCE = {
	light: {
		name: "Light Tower",
		projectileType: "lightProj",
		spriteSize: 80,
		rotationSpeed: 3,
		cost: 80,
		baseDamage: 22,
		fireRate: 2,
		range: 160,
		canUpgrade: true,
		maxUpgrade: 3,
		description: "tower.light.description"
	},
	medium: {
		name: "Medium Tower",
		projectileType: "mediumProj",
		spriteSize: 90,
		rotationSpeed: 2.5,
		cost: 150,
		baseDamage: 50,
		fireRate: 1.1,
		range: 200,
		canUpgrade: true,
		maxUpgrade: 3,
		description: "tower.medium.description"
	},
	heavy: {
		name: "Heavy Tower",
		projectileType: "heavyProj",
		spriteSize: 90,
		rotationSpeed: 1.5,
		cost: 300,
		baseDamage: 120,
		fireRate: 0.45,
		range: 225,
		canUpgrade: true,
		maxUpgrade: 3,
		description: "tower.heavy.description"
	},
	rocket: {
		name: "Rocket Tower",
		projectileType: "rocketProj",
		spriteSize: 90,
		rotationSpeed: 2,
		cost: 300,
		baseDamage: 60,
		fireRate: 0.75,
		range: 300,
		rocketSpan: 0.3,
		canUpgrade: true,
		maxUpgrade: 3,
		description: "tower.rocket.description"
	},
	tesla: {
		name: "Tesla Tower",
		projectileType: "teslaProj",
		spriteSize: 90,
		rotationSpeed: 0,
		cost: 1000,
		baseDamage: 115,
		fireRate: 0.7,
		range: 250,
		canCollect: true,
		collectValue: 9,
		canUpgrade: true,
		maxUpgrade: 3,
		description: "tower.tesla.description"
	},
	laser: {
		name: "Laser Tower",
		projectileType: "laserProj",
		spriteSize: 90,
		rotationSpeed: 3,
		cost: 900,
		baseDamage: 45,
		fireRate: 1.4,
		range: 250,
		canUpgrade: true,
		maxUpgrade: 3,
		description: "tower.laser.description"
	},
	slowing: {
		name: "Slowing Tower",
		projectileType: "slowingProj",
		spriteSize: 90,
		rotationSpeed: 3.5,
		cost: 200,
		baseDamage: 10,
		fireRate: 1.5,
		range: 150,
		canSlow: true,
		slowValue: 18,
		slowDuration: 2,
		canUpgrade: true,
		maxUpgrade: 3,
		description: "tower.slowing.description"
	},
	shrink: {
		name: "Armor Shrinking Tower",
		projectileType: "shrinkProj",
		spriteSize: 90,
		rotationSpeed: 0,
		cost: 550,
		baseDamage: 8,
		fireRate: 0.7,
		range: 150,
		canShrink: true,
		shrinkValue: 12,
		shrinkDuration: 2,
		canUpgrade: true,
		maxUpgrade: 3,
		description: "tower.shrink.description"
	},
};

const TOWER_SHOT_SFX = {
    light: "assets/sounds/shoot/light.mp3",
    medium: "assets/sounds/shoot/medium.mp3",
    slowing: "assets/sounds/shoot/decelarate.mp3",
    heavy: "assets/sounds/shoot/heavy.mp3",
    rocket: "assets/sounds/shoot/rocket.mp3",
    tesla: "assets/sounds/shoot/tesla.mp3",
    laser: "assets/sounds/shoot/laser.mp3",
    shrink: "assets/sounds/shoot/ray.mp3"
};

export class Tower {

    constructor(
        x,
        y,
        type,
        gridX,
        gridY
    ) {

        const stats = TOWER_BALANCE[type];

        this.x = x;
        this.y = y;
        this.gridX = gridX;
        this.gridY = gridY;
        this.type = type;

        this.name = stats.name;
        this.projectileType = stats.projectileType;

        this.spriteSize = stats.spriteSize ?? 90;
        this.rotationSpeed = stats.rotationSpeed ?? 1;

        this.cost = stats.cost ?? 150;
        this.sellValue = Math.round(this.cost * 0.75);

        this.baseDamage = stats.baseDamage ?? 100;
        this.fireRate = stats.fireRate ?? 1;
        this.range = stats.range ?? 500;
        this.rocketSpan = stats.rocketSpan ?? 1;

        this.canSlow = stats.canSlow ?? false;
        this.slowValue = stats.slowValue ?? 0;
        this.slowDuration = stats.slowDuration ?? 0;
        this.canShrink = stats.canShrink ?? false;
        this.shrinkValue = stats.shrinkValue ?? 0;
        this.shrinkDuration = stats.shrinkDuration ?? 0;
        this.canCollect = stats.canCollect ?? false;
        this.collectValue = stats.collectValue ?? 0;
        this.collectedTowers = [];
        this.collectedBy = null;

        if (stats.canSlow) {
            this.canSlow = stats.canSlow;
            this.slowValue = stats.slowValue;
            this.slowDuration = stats.slowDuration;
        }

        this.canUpgrade = stats.canUpgrade ?? true;
        this.maxUpgrade = stats.maxUpgrade ?? 3;
        this.upgradeLevel = 0;

        this.totalInvestment = this.cost;
        this.description = stats.description;
        this.shootSound = TOWER_SHOT_SFX[type] || null;
        this.fireCooldown = 0;
        this.target = null;
        this.focusTarget = null;
        this.barrelRotation = Math.atan2(1, -1) + Math.PI / 2;
        this.rocketSecondShotTimer = null;
        this.rocketSecondShotTarget = null;
        this.rocketCurveDirection = 1;
    }

    getNextUpgradeCost() {
        const upgradeStep = TOWER_UPGRADE_BALANCE[this.upgradeLevel];

        return upgradeStep === undefined
            ? null
            : Math.round(this.cost * upgradeStep.costMultiplier);
    }

    getNextUpgradeStats() {
        const nextStep = TOWER_UPGRADE_BALANCE[this.upgradeLevel];
        if (
            !this.canUpgrade ||
            this.upgradeLevel >= this.maxUpgrade ||
            !nextStep
        ) {
            return null;
        }

        const cumulativeDamageBonus = TOWER_UPGRADE_BALANCE
            .slice(0, this.upgradeLevel + 1)
            .reduce((total, step) => total + step.damageBonus, 0);

        const additions = TOWER_UPGRADE_BALANCE
            .slice(0, this.upgradeLevel + 1)
            .reduce((total, step) => ({
                fireRate: total.fireRate + step.fireRateAddition,
                range: total.range + step.rangeAddition,
                slowValue: total.slowValue + step.slowValueAddition,
                slowDuration: total.slowDuration + step.slowDurationAddition,
                shrinkValue: total.shrinkValue + step.shrinkValueAddition,
                shrinkDuration: total.shrinkDuration + step.shrinkDurationAddition,
                collectValue: total.collectValue + step.collectValueAddition
            }), {
                fireRate: 0,
                range: 0,
                slowValue: 0,
                slowDuration: 0,
                shrinkValue: 0,
                shrinkDuration: 0,
                collectValue: 0
            });

        const baseStats = TOWER_BALANCE[this.type];
        return {
            baseDamage: Math.round(
                (baseStats.baseDamage ?? 100) * (1 + cumulativeDamageBonus)
            ),
            fireRate: (baseStats.fireRate ?? 1) + additions.fireRate,
            range: (baseStats.range ?? 500) + additions.range,
            slowValue: (baseStats.slowValue ?? 0) + additions.slowValue,
            slowDuration: (baseStats.slowDuration ?? 0) + additions.slowDuration,
            shrinkValue: (baseStats.shrinkValue ?? 0) + additions.shrinkValue,
            shrinkDuration: (baseStats.shrinkDuration ?? 0) + additions.shrinkDuration,
            collectValue: (baseStats.collectValue ?? 0) + additions.collectValue,
            upgradeLevel: this.upgradeLevel + 1
        };
    }

    upgrade() {
        const upgradeCost = this.getNextUpgradeCost();

        const nextStats = this.getNextUpgradeStats();
        if (!nextStats || upgradeCost === null) {
            return false;
        }

        this.upgradeLevel++;
        this.baseDamage = nextStats.baseDamage;
        this.fireRate = nextStats.fireRate;
        this.range = nextStats.range;
        this.slowValue = nextStats.slowValue;
        this.slowDuration = nextStats.slowDuration;
        this.shrinkValue = nextStats.shrinkValue;
        this.shrinkDuration = nextStats.shrinkDuration;
        this.collectValue = nextStats.collectValue;
        this.totalInvestment += upgradeCost;
        this.sellValue =
            Math.round(this.totalInvestment * 0.75);

        return true;
    }

    update(deltaTime) {

        this.fireCooldown -= deltaTime;

        if (
            this.focusTarget &&
            (
                !enemies.includes(this.focusTarget) ||
                this.focusTarget.destroyed ||
                this.focusTarget.reachedEnd
            )
        ) {
            if (this.target === this.focusTarget) {
                this.target = null;
            }
            this.focusTarget = null;
        }

        if (this.target) {

            const dx =
                this.target.x - this.x;

            const dy =
                this.target.y - this.y;

            const distance =
                Math.sqrt(
                    dx * dx +
                    dy * dy
                );

            if (
                !enemies.includes(this.target) ||
                this.target.destroyed ||
                this.target.reachedEnd ||
                distance > this.range
            ) {
                this.target = null;
            }
        }

        const focusTargetInRange = this.focusTarget &&
            !this.focusTarget.destroyed &&
            !this.focusTarget.reachedEnd &&
            Math.hypot(this.focusTarget.x - this.x, this.focusTarget.y - this.y) <= this.range;
        if (focusTargetInRange) {
            this.target = this.focusTarget;
        } else if (!this.target) {
            this.target =
                this.findTarget();
        }

        if (this.target && this.type !== "tesla") {
            const targetRotation =
                Math.atan2(
                    this.target.y - this.y,
                    this.target.x - this.x
                ) + Math.PI / 2;

            const rotationDifference =
                Math.atan2(
                    Math.sin(targetRotation - this.barrelRotation),
                    Math.cos(targetRotation - this.barrelRotation)
                );

            const maxRotation =
                this.rotationSpeed * deltaTime;

            const barrelAligned =
                Math.abs(rotationDifference) <= maxRotation;

            this.barrelRotation +=
                Math.max(
                    -maxRotation,
                    Math.min(rotationDifference, maxRotation)
                );

            this.barrelAligned = barrelAligned;
        }
        else if (this.target) {
            this.barrelAligned = true;
        }
        else {
            this.barrelAligned = false;
        }

        if (this.rocketSecondShotTimer !== null) {
            this.rocketSecondShotTimer -= deltaTime;
            if (this.rocketSecondShotTimer <= 0) {
                if (enemies.includes(this.rocketSecondShotTarget)) {
                    this.shoot(this.rocketSecondShotTarget);
                }

                this.rocketSecondShotTimer = null;
                this.rocketSecondShotTarget = null;
                this.fireCooldown = Math.max(this.fireCooldown, 1 / this.fireRate);
            }
        }
    }

    setFocusTarget(target) {
        if (!enemies.includes(target)) {
            return false;
        }
        this.focusTarget = target;
        this.target = target;
        return true;
    }

    fireIfReady() {
        if (this.target && !enemies.includes(this.target)) {
            this.target = null;
        }

        const focusTargetInRange = this.focusTarget &&
            enemies.includes(this.focusTarget) &&
            !this.focusTarget.destroyed &&
            !this.focusTarget.reachedEnd &&
            Math.hypot(this.focusTarget.x - this.x, this.focusTarget.y - this.y) <= this.range;
        const targets = focusTargetInRange
            ? [this.focusTarget]
            : this.type === "shrink"
            ? this.findTargetsInRange()
            : this.target && enemies.includes(this.target)
                ? [this.target]
                : [];

        if (
            !this.collectedBy &&
            targets.length > 0 &&
            (this.type === "tesla" || this.type === "shrink" || this.barrelAligned) &&
            (this.type !== "rocket" || this.rocketSecondShotTimer === null) &&
            this.fireCooldown <= 0
        ) {
            if (this.type === "shrink") {
                targets.forEach((target, index) => {
                    this.shoot(target, index === 0);
                });
            }
            else if (this.type === "rocket") {
                this.shoot(this.target);
                this.rocketSecondShotTarget = this.target;
                this.rocketSecondShotTimer = this.rocketSpan;
            }
            else {
                this.shoot(this.target);
            }

            this.fireCooldown =
                1 / this.fireRate;

            if (this.type === "tesla") {
                for (const tower of this.collectedTowers) {
                    tower.fireCooldown = Math.max(
                        tower.fireCooldown,
                        this.fireCooldown
                    );
                }
            }
        }
    }

    findTarget() {

        let closestEnemy = null;
        let closestDistance = Infinity;

        for (const enemy of enemies) {
            if (enemy.destroyed || enemy.reachedEnd) {
                continue;
            }

            const dx =
                enemy.x - this.x;

            const dy =
                enemy.y - this.y;

            const distance =
                Math.sqrt(
                    dx * dx +
                    dy * dy
                );

            if (
                distance <= this.range &&
                distance < closestDistance
            ) {

                closestEnemy = enemy;
                closestDistance = distance;
            }
        }

        return closestEnemy;
    }

    findTargetsInRange() {
        return enemies.filter((enemy) =>
            !enemy.destroyed &&
            !enemy.reachedEnd &&
            Math.hypot(enemy.x - this.x, enemy.y - this.y) <= this.range
        );
    }

    shoot(target = this.target, playShotSound = true) {

        if (!target || !enemies.includes(target)) {
            return;
        }

        if (playShotSound && this.shootSound) {
            playAudio(
                this.shootSound,
                AUDIO_BALANCE.towerShots[this.type]
            );
        }

        const projectile = new Projectile(
                this.x,
                this.y,
                target,
                this.baseDamage + this.collectedTowers.reduce(
                    (total, tower) => total + tower.baseDamage * 0.5,
                    0
                ),
                this.canSlow,
                this.slowValue,
                this.slowDuration,
                this.projectileType,
                this.range,
                this.canShrink,
                this.shrinkValue,
                this.shrinkDuration,
                this.type === "rocket" ? this.rocketCurveDirection : 1
            );
        projectiles.push(projectile);
        if (this.type === "rocket") {
            this.rocketCurveDirection *= -1;
        }
    }

    draw(ctx, showRange = false) {
        if (this.collectedBy) {
            const colors = PROJECTILE_BALANCE.teslaProj.colors;
            const startX = this.x;
            const startY = this.y;
            const endX = this.collectedBy.x;
            const endY = this.collectedBy.y;
            const segmentX = endX - startX;
            const segmentY = endY - startY;
            const segmentLength = Math.hypot(segmentX, segmentY);
            const normalX = segmentLength > 0 ? -segmentY / segmentLength : 0;
            const normalY = segmentLength > 0 ? segmentX / segmentLength : 0;
            const points = Array.from({ length: 8 }, (_, index) => {
                const progress = index / 7;
                const offset = index === 0 || index === 7
                    ? 0
                    : (index % 2 ? 1 : -1) * 7;
                return {
                    x: startX + segmentX * progress + normalX * offset,
                    y: startY + segmentY * progress + normalY * offset
                };
            });

            ctx.save();
            for (const [index, color] of colors.entries()) {
                ctx.beginPath();
                ctx.moveTo(points[0].x, points[0].y);
                for (const point of points.slice(1)) {
                    ctx.lineTo(point.x, point.y);
                }
                ctx.strokeStyle = color;
                ctx.lineWidth = 6 - index * 1.5;
                ctx.shadowColor = colors[1];
                ctx.shadowBlur = 14 - index * 3;
                ctx.stroke();
            }
            ctx.restore();
        }

        if (showRange) {
            ctx.save();

            ctx.beginPath();

            ctx.arc(
                this.x,
                this.y,
                this.range,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle = "lightgray";
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.restore();
        }


        const sprites = TOWER_SPRITES[this.type];

        if (!sprites) {
            return;
        }

        const baseSprite =
            this.upgradeLevel > 0
                ? sprites.upgradedBases[
                    Math.min(this.upgradeLevel, sprites.upgradedBases.length) - 1
                ]
                : sprites.base;

        ctx.save();

        ctx.translate(
            this.x,
            this.y
        );

        ctx.drawImage(
            baseSprite,
            -this.spriteSize / 2,
            -this.spriteSize / 2,
            this.spriteSize,
            this.spriteSize
        );

        if (sprites.turret) {
            ctx.save();

            if (this.type !== "tesla") {
                ctx.rotate(
                    this.barrelRotation +
                    TOWER_SPRITE_FLIP
                );
            }

            ctx.drawImage(
                sprites.turret,
                -this.spriteSize / 2,
                -this.spriteSize / 2,
                this.spriteSize,
                this.spriteSize
            );

            ctx.restore();
        }

        ctx.restore();
        drawEvolutionIndicators(
            ctx,
            this.upgradeLevel,
            this.x,
            this.y,
            this.spriteSize,
            baseSprite
        );
    }
}

export function updateTowerCollections(towers) {
    for (const tower of towers) {
        tower.collectedTowers = [];
        tower.collectedBy = null;
    }

    const teslaTowers = towers.filter((tower) => tower.type === "tesla");
    const teslasByGridCell = new Map(
        teslaTowers.map((tower) => [`${tower.gridX},${tower.gridY}`, tower])
    );
    const collectors = towers.filter(
        (tower) =>
            tower.type === "tesla" &&
            tower.canCollect &&
            tower.target &&
            enemies.includes(tower.target)
    );

    const getConnectedTowersWithinTwoCells = (collector) => {
        const connectedTowers = new Set();
        const visited = new Set([collector]);
        let frontier = [collector];

        for (let distance = 1; distance <= 2; distance++) {
            const nextFrontier = [];

            for (const tower of frontier) {
                for (let xOffset = -1; xOffset <= 1; xOffset++) {
                    for (let yOffset = -1; yOffset <= 1; yOffset++) {
                        if (xOffset === 0 && yOffset === 0) {
                            continue;
                        }

                        const neighbor = teslasByGridCell.get(
                            `${tower.gridX + xOffset},${tower.gridY + yOffset}`
                        );

                        if (neighbor && !visited.has(neighbor)) {
                            visited.add(neighbor);
                            connectedTowers.add(neighbor);
                            nextFrontier.push(neighbor);
                        }
                    }
                }
            }

            frontier = nextFrontier;
        }

        return connectedTowers;
    };

    const targetDistance = (tower, target) =>
        Math.hypot(target.x - tower.x, target.y - tower.y);
    collectors.sort((first, second) =>
        targetDistance(first, first.target) -
        targetDistance(second, second.target)
    );

    for (const collector of collectors) {
        if (collector.collectedBy) {
            continue;
        }

        const collectorDistance = targetDistance(collector, collector.target);
        const connectedTowers = getConnectedTowersWithinTwoCells(collector);
        const nearbyTowers = towers
            .filter((tower) =>
                connectedTowers.has(tower) &&
                !tower.collectedBy &&
                collectorDistance < targetDistance(tower, collector.target)
            )
            .sort((first, second) =>
                Math.hypot(first.x - collector.x, first.y - collector.y) -
                Math.hypot(second.x - collector.x, second.y - collector.y)
            )
            .slice(0, collector.collectValue);

        for (const tower of nearbyTowers) {
            tower.collectedBy = collector;
            tower.fireCooldown = Math.max(
                tower.fireCooldown,
                Math.max(0, collector.fireCooldown)
            );
            collector.collectedTowers.push(tower);
        }
    }
}

export function placeTower(
    x,
    y,
    type
) {

    const stats =
        TOWER_BALANCE[type];

    if (!stats) {
        return;
    }

    if (
        game.money <
        stats.cost
    ) {
        playUpdateSFX("unaffordable");
        notifyGameActivity("activity.notEnoughMoney");
        return;
    }

    const grid =
        canvasToGrid(x, y);

    if (
        grid.x < 0 ||
        grid.x >= game.currentMap.columns ||
        grid.y < 0 ||
        grid.y >= game.currentMap.rows
    ) {
        return;
    }

    if (
        isPathCell(
            grid.x,
            grid.y
        )
    ) {
        return;
    }

    if (
        isLabelCell(
            grid.x,
            grid.y
        )
    ) {
        return;
    }

    if (
        getTowerAtGrid(
            grid.x,
            grid.y
        )
    ) {
        return;
    }

    const position =
        gridToCanvas(
            grid.x,
            grid.y
        );

    towers.push(
        new Tower(
            position.x,
            position.y,
            type,
            grid.x,
            grid.y
        )
    );

    playUpdateSFX("towerPlace");

    game.money -=
        stats.cost;
    notifyGameActivity("activity.moneyLost", {
        value: `$${stats.cost}`
    });
    notifyGameActivity("activity.towerPlaced", {
        type: t(`tower.${type}.name`)
    });

    game.towersPlaced++;
    game.moneySpent += stats.cost;

    clearPlacedTowerSelection();

    updateUI();
}

export function isPathCell(
    x,
    y
) {

    return (
        game.currentMap.paths.some(
            (path) => path.some(
                (cell) =>
                    cell.x === x &&
                    cell.y === y
            )
        ) ||
        (game.currentMap.cpath || []).some(
            (cell) => cell.x === x && cell.y === y
        )
    );
}

export function isLabelCell(
    x,
    y
) {

    return (game.currentMap.labelCells || []).some(
        (cell) => cell.x === x && cell.y === y
    );
}

export function getTowerAtGrid(
    x,
    y
) {

    for (const tower of towers) {

        if (
            tower.gridX === x &&
            tower.gridY === y
        ) {
            return tower;
        }
    }

    return null;
}

export function canPlaceTower(
    x,
    y,
    selectedTowerType
) {

    const grid =
        canvasToGrid(x, y);


    if (
        grid.x < 0 ||
        grid.x >= game.currentMap.columns ||
        grid.y < 0 ||
        grid.y >= game.currentMap.rows
    ) {
        return false;
    }


    if (
        isPathCell(
            grid.x,
            grid.y
        )
    ) {
        return false;
    }

    if (
        isLabelCell(
            grid.x,
            grid.y
        )
    ) {
        return false;
    }


    if (
        getTowerAtGrid(
            grid.x,
            grid.y
        )
    ) {
        return false;
    }


    const stats =
        TOWER_BALANCE[
            selectedTowerType
        ];


    if (!stats) {
        return false;
    }


    if (
        game.money <
        stats.cost
    ) {
        return false;
    }


    return true;
}

export function getTowerAt(
    x,
    y
) {

    for (
        let i = towers.length - 1;
        i >= 0;
        i--
    ) {

        const tower = towers[i];

        const dx =
            tower.x - x;

        const dy =
            tower.y - y;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );

        if (distance <= 20) {
            return tower;
        }
    }

    return null;
}

export function selectPlacedTower(tower) {

    if (!tower) {
        return;
    }

    setSelectedPlacedTower(tower);
    document.getElementById("gameCanvas").dataset.towerSelected = "true";
    clearEnemySelection();

    updateTowerInfo();
}

export function clearPlacedTowerSelection() {

    setSelectedPlacedTower(null);
    delete document.getElementById("gameCanvas").dataset.towerSelected;

    updateTowerInfo();
}

export function sellSelectedTower() {

    const tower = getSelectedPlacedTower();

    if (!tower) {
        return;
    }

    const index = towers.indexOf(tower);

    if (index === -1) {

        clearPlacedTowerSelection();

        return;
    }

    game.money += tower.sellValue;
    notifyGameActivity("activity.moneyGained", {
        value: `$${tower.sellValue}`
    });

    towers.splice(
        index,
        1
    );

    playUpdateSFX("towerSold");

    clearPlacedTowerSelection();

    updateUI();
}

sellPlacedTowerButton.addEventListener(
    "click",
    (event) => {

        event.stopPropagation();

        sellSelectedTower();
    }
);

export function upgradeSelectedTower() {
    const tower = getSelectedPlacedTower();

    if (
        !tower ||
        !towers.includes(tower) ||
        !tower.canUpgrade ||
        tower.upgradeLevel >= tower.maxUpgrade
    ) {
        return;
    }

    const upgradeCost = tower.getNextUpgradeCost();

    if (upgradeCost === null) {
        return;
    }

    if (game.money < upgradeCost) {
        playUpdateSFX("unaffordable");
        notifyGameActivity("activity.notEnoughMoney");
        return;
    }

    if (!tower.upgrade()) {
        return;
    }

    game.money -= upgradeCost;
    game.moneySpent += upgradeCost;
    notifyGameActivity("activity.moneyLost", {
        value: `$${upgradeCost}`
    });
    notifyGameActivity("activity.towerUpgraded", {
        type: t(`tower.${tower.type}.name`),
        level: tower.upgradeLevel
    });

    addUpgradeEffect(tower.x, tower.y);
    playUpdateSFX("towerUpgrade");

    updateTowerInfo();
    updateUI();
}

upgradePlacedTowerButton.addEventListener(
    "click",
    (event) => {
        event.stopPropagation();
        upgradeSelectedTower();
    }
);

let selectedTowerType = null;
let selectedPlacedTower = null;
let upgradePreviewActive = false;

const towerInfoPanel = document.getElementById("tower-info");
const towerInfoDragHandle = document.getElementById("tower-info-drag-handle");
const gameStage = document.getElementById("game-stage");
const gameCanvas = document.getElementById("gameCanvas");

towerInfoDragHandle.addEventListener("pointerdown", (event) => {
	event.preventDefault();
	towerInfoDragHandle.setPointerCapture(event.pointerId);
	towerInfoDragHandle.classList.add("dragging");

	const startX = event.clientX;
	const startY = event.clientY;
	const startLeft = towerInfoPanel.offsetLeft;
	const startTop = towerInfoPanel.offsetTop;
	const stageScaleX =
		gameStage.getBoundingClientRect().width / gameStage.offsetWidth;
	const stageScaleY =
		gameStage.getBoundingClientRect().height / gameStage.offsetHeight;

	const movePanel = (moveEvent) => {
		const maxLeft = Math.max(0, gameCanvas.width - towerInfoPanel.offsetWidth);
		const maxTop = Math.max(0, gameCanvas.height - towerInfoPanel.offsetHeight);
		const left = startLeft + (moveEvent.clientX - startX) / stageScaleX;
		const top = startTop + (moveEvent.clientY - startY) / stageScaleY;

		towerInfoPanel.style.left = `${Math.max(0, Math.min(left, maxLeft))}px`;
		towerInfoPanel.style.top = `${Math.max(0, Math.min(top, maxTop))}px`;
	};

	const stopDragging = () => {
		towerInfoDragHandle.classList.remove("dragging");
		towerInfoDragHandle.removeEventListener("pointermove", movePanel);
		towerInfoDragHandle.removeEventListener("pointerup", stopDragging);
		towerInfoDragHandle.removeEventListener("pointercancel", stopDragging);
	};

	towerInfoDragHandle.addEventListener("pointermove", movePanel);
	towerInfoDragHandle.addEventListener("pointerup", stopDragging);
	towerInfoDragHandle.addEventListener("pointercancel", stopDragging);
});

const TOWER_ICON_PATHS = {
    light: "assets/textures/sprites/towers/lightTowerIcon.png",
    medium: "assets/textures/sprites/towers/MediumTowerIcon.png",
    slowing: "assets/textures/sprites/towers/slowingTowerIcon.png",
    heavy: "assets/textures/sprites/towers/heavyTowerIcon.png",
    rocket: "assets/textures/sprites/towers/rocketTowerIcon.png",
    tesla: "assets/textures/sprites/towers/teslaTowerIcon.png",
    laser: "assets/textures/sprites/towers/laserTowerIcon.png",
    shrink: "assets/textures/sprites/towers/shrinkTowerIcon.png"
};

function setupAmountPopupHover(button, popup) {
    let showTimeout = null;

    button.addEventListener("mouseenter", () => {
        if (popup.style.display === "none") {
            return;
        }

        clearTimeout(showTimeout);
        showTimeout = setTimeout(() => {
            popup.style.visibility = "visible";
        }, 500);
    });

    button.addEventListener("mouseleave", () => {
        clearTimeout(showTimeout);
        popup.style.visibility = "hidden";
    });
}

setupAmountPopupHover(
    upgradePlacedTowerButton,
    upgradeCostPopup
);

upgradePlacedTowerButton.addEventListener("mouseenter", () => {
    upgradePreviewActive = true;
    updateTowerInfo();
});
upgradePlacedTowerButton.addEventListener("mouseleave", () => {
    upgradePreviewActive = false;
    updateTowerInfo();
});
upgradePlacedTowerButton.addEventListener("focus", () => {
    upgradePreviewActive = true;
    updateTowerInfo();
});
upgradePlacedTowerButton.addEventListener("blur", () => {
    upgradePreviewActive = false;
    updateTowerInfo();
});
setupAmountPopupHover(
    sellPlacedTowerButton,
    sellValuePopup
);

export function getSelectedTowerType() {
    return selectedTowerType;
}

export function setSelectedTowerType(type) {
    selectedTowerType = type;
}

export function getSelectedPlacedTower() {
    return selectedPlacedTower;
}

export function setSelectedPlacedTower(tower) {
    selectedPlacedTower = tower;
}

export function showTowerInfo(type) {

    const stats =
        TOWER_BALANCE[type];

    if (!stats) {
        return;
    }

    towerInfoIcon.src = TOWER_ICON_PATHS[type];
    towerInfoIcon.alt = t(`tower.${type}.name`);
    towerInfoTitle.textContent = t(`tower.${type}.name`);
    towerInfoCost.textContent = `$${stats.cost}`;
    towerInfoDescription.textContent = t(`tower.${type}.description`);
    towerInfoDamage.textContent = stats.baseDamage ?? 100;
    towerInfoLevel.textContent = t("game.level.base");
    towerInfoFireRate.textContent = stats.fireRate ?? 1;
    towerInfoRange.textContent = stats.range ?? 500;
    towerInfoSlow.textContent = stats.slowValue ?? 0;
    towerInfoDamage.classList.remove("upgrade-preview");
    towerInfoLevel.classList.remove("upgrade-preview");

    towerInfoSlowContainer.style.display =
        stats.canSlow && (stats.slowValue ?? 0) > 0
            ? "flex"
            : "none";
    towerInfoShrink.textContent = stats.shrinkValue ?? 0;
    towerInfoShrinkContainer.style.display =
        stats.canShrink && (stats.shrinkValue ?? 0) > 0
            ? "flex"
            : "none";
    towerInfoCollect.textContent = stats.collectValue ?? 0;
    towerInfoCollectContainer.style.display =
        stats.canCollect && (stats.collectValue ?? 0) > 0
            ? "flex"
            : "none";
}

export function showPlacedTowerInfo(tower) {
    if (!tower) {
        return;
    }

    towerInfoIcon.src = TOWER_ICON_PATHS[tower.type];
    towerInfoIcon.alt = t(`tower.${tower.type}.name`);
    towerInfoTitle.textContent = t(`tower.${tower.type}.name`);
    towerInfoCost.textContent = `$${tower.cost}`;
    towerInfoDescription.textContent = t(`tower.${tower.type}.description`);
    const nextUpgradeStats = upgradePreviewActive
        ? tower.getNextUpgradeStats()
        : null;
    const formatLevel = (level) => level === 0
        ? t("game.level.base")
        : level >= tower.maxUpgrade
            ? t("game.level.max")
            : t("game.level.number", { level });
    const showUpgradeValue = (current, next) =>
        nextUpgradeStats && current !== next
            ? t("game.level.next", { current, next })
            : current;
    towerInfoDamage.textContent = nextUpgradeStats
        ? `${tower.baseDamage} -> ${nextUpgradeStats.baseDamage}`
        : tower.baseDamage;
    towerInfoLevel.textContent = nextUpgradeStats
        ? t("game.level.next", {
            current: formatLevel(tower.upgradeLevel),
            next: formatLevel(nextUpgradeStats.upgradeLevel)
        })
        : formatLevel(tower.upgradeLevel);
    towerInfoFireRate.textContent = showUpgradeValue(
        tower.fireRate,
        nextUpgradeStats?.fireRate
    );
    towerInfoRange.textContent = showUpgradeValue(
        tower.range,
        nextUpgradeStats?.range
    );
    towerInfoSlow.textContent = showUpgradeValue(
        tower.slowValue ?? 0,
        nextUpgradeStats?.slowValue
    );
    towerInfoShrink.textContent = showUpgradeValue(
        tower.shrinkValue ?? 0,
        nextUpgradeStats?.shrinkValue
    );
    towerInfoCollect.textContent = showUpgradeValue(
        tower.collectValue ?? 0,
        nextUpgradeStats?.collectValue
    );
    towerInfoDamage.classList.toggle(
        "upgrade-preview",
        Boolean(nextUpgradeStats)
    );
    towerInfoLevel.classList.toggle(
        "upgrade-preview",
        Boolean(nextUpgradeStats)
    );
    for (const element of [
        towerInfoFireRate,
        towerInfoRange,
        towerInfoSlow,
        towerInfoShrink,
        towerInfoCollect
    ]) {
        element.classList.toggle("upgrade-preview", Boolean(nextUpgradeStats));
    }
    towerInfoSlowContainer.style.display =
        tower.canSlow && tower.slowValue > 0
            ? "flex"
            : "none";
    towerInfoShrinkContainer.style.display =
        tower.canShrink && tower.shrinkValue > 0
            ? "flex"
            : "none";
    towerInfoCollectContainer.style.display =
        tower.canCollect && tower.collectValue > 0
            ? "flex"
            : "none";
    
    sellValuePopup.textContent = `$${tower.sellValue}`;
}

export function updateTowerInfo() {

    if (selectedPlacedTower) {
        showPlacedTowerInfo(
            selectedPlacedTower
        );
    }

    else if (selectedTowerType) {
        showTowerInfo(
            selectedTowerType
        );
    }

    else {

        towerInfoIcon.removeAttribute("src");
        towerInfoIcon.alt = "";
        towerInfoTitle.textContent = "";
        towerInfoCost.textContent = "";
        towerInfoDescription.textContent = t("game.towerdescription.empty");
        towerInfoDamage.textContent = "-";
        towerInfoLevel.textContent = "-";
        towerInfoFireRate.textContent = "-";
        towerInfoRange.textContent = "-";
        towerInfoSlow.textContent = "-";
        towerInfoDamage.classList.remove("upgrade-preview");
        towerInfoLevel.classList.remove("upgrade-preview");

        towerInfoSlowContainer.style.display = "none";
        towerInfoShrinkContainer.style.display = "none";
        towerInfoCollectContainer.style.display = "none";
    }

    document.getElementById(
        "tower-info"
    ).style.display =
        selectedTowerType ||
        selectedPlacedTower
            ? "grid"
            : "none";

    towerButtons.forEach(
        (button) => {

            button.classList.toggle(
                "selected",
                button.dataset.tower ===
                    selectedTowerType
            );
        }
    );

    sellPlacedTowerButton.style.display =
        selectedPlacedTower
            ? "flex"
            : "none";
    sellValuePopup.style.display =
        selectedPlacedTower
            ? "block"
            : "none";

    const nextUpgradeCost =
        selectedPlacedTower?.getNextUpgradeCost();
    const canShowUpgradeButton =
        selectedPlacedTower?.canUpgrade &&
        selectedPlacedTower.upgradeLevel < selectedPlacedTower.maxUpgrade &&
        nextUpgradeCost !== null &&
        nextUpgradeCost !== undefined;

    upgradePlacedTowerButton.style.display =
        canShowUpgradeButton
            ? "flex"
            : "none";
    upgradeCostPopup.style.display =
        canShowUpgradeButton
            ? "block"
            : "none";

    if (canShowUpgradeButton) {
        upgradeCostPopup.textContent =
            `$${nextUpgradeCost}`;
        upgradePlacedTowerButton.classList.toggle(
            "unaffordable",
            game.money < nextUpgradeCost
        );
    }

    updateCancelButton();
}

function updateCancelButton() {

    cancelPlacementButton.style.display =
        selectedTowerType
            ? "block"
            : "none";
}

export function cancelPlacement() {

    selectedTowerType = null;
    selectedPlacedTower = null;

    updateTowerInfo();
}

export function selectTower(type) {

    const stats =
        TOWER_BALANCE[type];

    if (!stats) {
        return;
    }

    if (getSelectedTowerType() === type) {
        cancelPlacement();
        return;
    }

    setSelectedTowerType(type);

    clearEnemySelection();
    clearPlacedTowerSelection();

    updateTowerInfo();
}


towerButtons.forEach(
    (button) => {

        button.addEventListener(
            "click",
            () => {

                selectTower(
                    button.dataset.tower
                );
            }
        );

        button.addEventListener(
            "mouseenter",
            () => {

                if (getSelectedPlacedTower() || getSelectedTowerType()) {
                    return;
                }

                showTowerInfo(
                    button.dataset.tower
                );
            }
        );

        button.addEventListener(
            "mouseleave",
            () => {

                updateTowerInfo();
            }
        );
    }
);


export function updateTowerButtons() {

    towerButtons.forEach(
        (button) => {

            const type =
                button.dataset.tower;

            const stats =
                TOWER_BALANCE[type];

            if (!stats) {
                return;
            }

            button.classList.toggle(
                "unaffordable",
                game.money <
                    stats.cost
            );
        }
    );
}
