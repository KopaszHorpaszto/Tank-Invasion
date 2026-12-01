import { gridToCanvas } from "./map.js";
import { game, enemies, allies, projectiles, drops, explosions, DIFFICULTY_BALANCE } from "./gamestate.js";
import { getTankSprites, getTankIconPath } from "./sprites/enemysprites.js";
import { AUDIO_BALANCE, playAudio, playUpdateSFX } from "./audiomanager.js";
import { Explosion } from "./explosion.js";
import { Projectile } from "./projectile.js";
import { Drop } from "./drop.js";
import { addEvolutionEffect } from "./effects/evolve.js";
import { drawEvolutionIndicators, drawStatusEffectSprite } from "./effects/status.js";
import { notifyGameActivity } from "./gamenotifications.js";
import { t } from "./i18n/i18n.js";
import { clearPlacedTowerSelection } from "./tower.js";
import { addSubornEffect } from "./effects/suborn.js";
import { updateUI } from "./renderer.js";
import { updateCanvasCursor } from "./animations/allycursor.js";
import { 
    findEnemyDropPosition, 
    getEnemyPathStartPosition, 
    getEnemyPathStartingAngle, 
    updateEnemyPathMovement 
} from "./pathrecognition.js";
import { 
    cancelEnemySelectionButton, 
    enemyInfo, 
    enemyInfoHealthBar, 
    enemyInfoIcon, 
    enemyInfoName, 
    subornEnemyButton, 
    subornCostPopup 
} from "./elements.js";

const TANK_DESTROYED_SFX = Array.from(
    { length: 6 },
    (_, index) => `assets/sounds/tankdestruction/${index + 1}.mp3`
);
const TANK_SHOT_SFX = {
    lightTank: { path: "assets/sounds/shoot/light.mp3", balance: "light" },
    mediumTank: { path: "assets/sounds/shoot/medium.mp3", balance: "medium" },
    scouter: { path: "assets/sounds/shoot/decelarate.mp3", balance: "slowing" },
    tankKiller: { path: "assets/sounds/shoot/medium.mp3", balance: "medium" },
    rocketTank: { path: "assets/sounds/shoot/rocket.mp3", balance: "rocket" },
    rayTank: { path: "assets/sounds/shoot/ray.mp3", balance: "shrink" },
    heavyTank: { path: "assets/sounds/shoot/heavy.mp3", balance: "heavy" },
    megaTank: { path: "assets/sounds/shoot/laser.mp3", balance: "laser" }
};
function refreshGameUI() {
    import("./renderer.js").then(({ updateUI }) => updateUI());
}

function getSpriteOffsetY(offset, spriteSize, image) {
    return offset * spriteSize / image.naturalHeight;
}

function getAngleDifference(
    targetAngle,
    currentAngle
) {

    return Math.atan2(
        Math.sin(targetAngle - currentAngle),
        Math.cos(targetAngle - currentAngle)
    );
}


// This file contains the balance data for the different enemy types in the game. 
// Each enemy type has its own set of properties that define its behavior and characteristics.

// Tank properties include movement, durability, combat, suborn cost, and reward.
// Evolution additions apply cumulatively to enemy tank instances.

export const ENEMY_EVOLUTION_BALANCE = [
	{ speedAddition: 10, defenseAddition: 3, maxHealthAddition: 40, damageMultiplier: 1.15 },
	{ speedAddition: 10, defenseAddition: 3, maxHealthAddition: 40, damageMultiplier: 1.15 },
	{ speedAddition: 10, defenseAddition: 3, maxHealthAddition: 40, damageMultiplier: 1.15 }
];

const hp = {
	tiny: 130,
	small: 180,
	medium: 300,
	big: 400,
	huge: 560
};

const defense = {
	low: 5,
	medium: 15,
	armored: 20,
	heavy: 30,
	extraHeavy: 45 
};

const speed = {
	snail: 75,
	slow: 75,
	belowAverage: 125,
	average: 150,
	aboveAverage: 175,
	fast: 200,
	flying: 225
};

const reward = {
	tiny: 15,
	small: 20,
	medium: 30,
	big: 50,
	huge: 75,
	bomb: 125
}

const drop = {
	uncommon: 1,
	common: 5,
	rare: 10,
	epic: 15,
	legendary: 20
};

const combat = {
	support: {
		damage: 20,
		range: 200,
		fireRate: 0.5
	},
	scout: {
		damage: 35,
		range: 200,
		fireRate: 1.5
	},
	assault: {
		damage: 50,
		range: 250,
		fireRate: 1
	},
	sniper: {
		damage: 60,
		range: 400,
		fireRate: 1
	},
	jackofalltrades: {
		damage: 500,
		range: 300,
		fireRate: 1
	}
};

const maneuverability = {
	high: {
		turnSpeed: Math.PI * 3,
		rotationSpeed: 2.5
	},
	balanced: {
		turnSpeed: Math.PI * 1.5,
		rotationSpeed: 1.25
	},
	low: {
		turnSpeed: Math.PI * 1,
		rotationSpeed: 0.85
	}
};

const supportrole = {
	decelater: {
		canSlow: true,
		slowValue: 15,
		slowDuration: 2
	},
	shrinker: {
		canShrink: true,
		shrinkValue: 10,
		shrinkDuration: 2,
	}
}

export const ENEMY_BALANCE = {
	// Light Tank properties
	lightTank: {
		name: "Light Tank",
		projectileType: "lightProj",

		spriteSize: 50,
		spriteAngleOffset: 90,

		maxHealth: hp.small,
		defense: defense.low,
		baseSpeed: speed.aboveAverage,

		reward: reward.tiny,
		dropChance: drop.uncommon,

		...combat.scout,

		...maneuverability.high,

		subornCost: 100,
	},

	// Medium Tank properties
	mediumTank: {
		name: "Medium Tank",
		projectileType: "mediumProj",

		spriteSize: 70,
		spriteAngleOffset: 90,

		maxHealth: hp.medium,
		defense: defense.medium,
		baseSpeed: speed.belowAverage,

		reward: reward.small,
		dropChance: drop.common,

		...combat.assault,

		...maneuverability.balanced,

		subornCost: 200,
	},

	// Scouter properties
	scouter: {
		name: "Scouter",
		projectileType: "slowingProj",

		spriteSize: 35,
		spriteAngleOffset: 90,

		maxHealth: hp.tiny,
		defense: defense.low,
		baseSpeed: speed.flying,

		reward: reward.medium,
		dropChance: drop.common,

		...combat.support,

		...supportrole.decelater,

		...maneuverability.high,

		subornCost: 150,
	},

	// Tank Killer properties
	tankKiller: {
		name: "Tank Killer",
		projectileType: "mediumProj",

		spriteSize: 90,
		spriteAngleOffset: 90,

		maxHealth: hp.big,
		defense: defense.armored,
		baseSpeed: speed.slow,

		reward: reward.big,
		dropChance: drop.rare,

		...combat.sniper,

		...maneuverability.low,

		subornCost: 500,
	},

	// Rocket Tank properties
	rocketTank: {
		name: "Rocket Tank",
		projectileType: "rocketProj",

		spriteSize: 80,
		spriteAngleOffset: 90,

		maxHealth: hp.medium,
		defense: defense.armored,
		baseSpeed: speed.belowAverage,

		reward: reward.big,
		dropChance: drop.rare,

		...combat.sniper,

		...maneuverability.balanced,

		subornCost: 400,
	},

	// Ray Tank properties
	rayTank: {
		name: "Ray Tank",
		projectileType: "shrinkProj",

		spriteSize: 75,
		spriteAngleOffset: 90,

		maxHealth: hp.medium,
		defense: defense.medium,
		baseSpeed: speed.average,

		reward: reward.huge,
		dropChance: drop.epic,

		...combat.support,

		...supportrole.shrinker,

		...maneuverability.high,

		subornCost: 300,
	},

	// Heavy Tank properties
	heavyTank: {
		name: "Heavy Tank",
		projectileType: "heavyProj",

		spriteSize: 80,
		spriteAngleOffset: 90,

		maxHealth: hp.huge,
		defense: defense.heavy,
		baseSpeed: speed.slow,

		reward: reward.bomb,
		dropChance: drop.legendary,

		...combat.assault,

		...maneuverability.low,

		subornCost: 300,
	},

	// Mega Tank properties
	megaTank: {
		name: "Mega Tank",
		projectileType: "laserProj",

		spriteSize: 100,
		spriteAngleOffset: 90,

		maxHealth: hp.huge,
		defense: defense.extraHeavy,
		baseSpeed: speed.snail - 50,

		reward: reward.bomb,
		dropChance: drop.legendary,

		...combat.jackofalltrades,

		...maneuverability.low,
	}
};

export class Enemy {

    constructor(type, path) {

        const stats = ENEMY_BALANCE[type];

        this.type = type;
        this.name = stats.name;
        this.color = stats.color;
        this.projectileType = stats.projectileType;

        this.path = path;

        const startPosition = getEnemyPathStartPosition(this.path);

        this.x = startPosition.x;
        this.y = startPosition.y;

        this.pathIndex = 0;

        const difficultyBalance = DIFFICULTY_BALANCE[game.difficulty] || {};
        const healthIncrease = difficultyBalance.tankHealthIncrease ?? 0;
        const defenseIncrease = difficultyBalance.tankDefenseIncrease ?? 0;
        const speedIncrease = difficultyBalance.tankSpeedIncrease ?? 0;
        const subornCostIncreasePercent =
            difficultyBalance.subornCostIncreasePercent ?? 0;

        this.baseSpeed = stats.baseSpeed + speedIncrease;
        this.radius = 15;
        this.spriteSize = stats.spriteSize;

        this.spriteAngleOffset =
            (stats.spriteAngleOffset || 0) *
            Math.PI /
            180;

        this.maxHealth = stats.maxHealth + healthIncrease;
        this.health = this.maxHealth;

        this.defense = stats.defense + defenseIncrease;
        this.baseDefense = this.defense;
        this.reward = stats.reward;
        this.dropChance = stats.dropChance;
        this.baseMaxHealth = this.maxHealth;
        this.baseDamage = stats.damage;
        this.damage = stats.damage;
        this.rotationSpeed = stats.rotationSpeed;
        this.range = stats.range;
        this.fireRate = stats.fireRate;
        this.subornCost = Number.isFinite(stats.subornCost)
            ? Math.round(stats.subornCost * (1 + subornCostIncreasePercent / 100))
            : stats.subornCost;
        this.canSlow = stats.canSlow ?? false;
        this.slowValue = stats.slowValue ?? 0;
        this.slowEffectDuration = stats.slowDuration ?? 0;
        this.canShrink = stats.canShrink ?? false;
        this.shrinkValue = stats.shrinkValue ?? 0;
        this.shrinkEffectDuration = stats.shrinkDuration ?? 0;
        this.upgradeLevel = 0;
        this.isAllied = false;
        this.fireCooldown = 0;
        this.barrelAligned = false;

        this.destroyed = false;
        this.reachedEnd = false;

        this.slowAmount = 0;
        this.slowDuration = 0;
        this.shrinkAmount = 0;
        this.shrinkDuration = 0;

        this.angle = getEnemyPathStartingAngle(this.path);

            this.barrelRotation = this.angle;
            this.isTurning = false;
            this.turnTargetAngle = this.angle;
            this.turnSpeed = stats.turnSpeed;
    }

    get speed() {

        return Math.max(
            0,
            this.baseSpeed -
            this.slowAmount
        );
    }

    applySlow(amount, duration) {

        if (
            amount <= 0 ||
            duration <= 0
        ) {
            return;
        }

        this.slowAmount =
            Math.max(
                this.slowAmount,
                amount
            );

        this.slowDuration =
            Math.max(
                this.slowDuration,
                duration
            );
    }

    applyShrink(amount, duration) {
        if (amount <= 0 || duration <= 0) {
            return;
        }

        this.shrinkAmount = Math.max(this.shrinkAmount, amount);
        this.shrinkDuration = Math.max(this.shrinkDuration, duration);
        this.defense = Math.max(0, this.baseDefense - this.shrinkAmount);
    }

    update(deltaTime) {
        this.updateStatus(deltaTime);
        this.updateMovement(deltaTime);
        this.updateCombat(deltaTime);
    }

    updateStatus(deltaTime) {
        this.fireCooldown = Math.max(0, this.fireCooldown - deltaTime);
        if (this.slowDuration > 0 && (this.slowDuration -= deltaTime) <= 0) {
            this.slowDuration = 0;
            this.slowAmount = 0;
        }
        if (this.shrinkDuration > 0 && (this.shrinkDuration -= deltaTime) <= 0) {
            this.shrinkDuration = 0;
            this.shrinkAmount = 0;
            this.defense = this.baseDefense;
        }
    }

    updateMovement(deltaTime) {
        updateEnemyPathMovement(this, deltaTime, () => {
            if (!this.isAllied) {
                game.lives--;
                playUpdateSFX("lifeLost");
                notifyGameActivity("activity.livesLost", { value: 1 });
                refreshGameUI();
            }
        });
    }

    getOpposingTanks() {
        return this.isAllied ? enemies : allies;
    }

    updateCombat(deltaTime) {
        const opponents = this.getOpposingTanks();
        const trackedTarget = this.isAllied &&
            this.followTarget &&
            opponents.includes(this.followTarget) &&
            !this.followTarget.destroyed &&
            !this.followTarget.reachedEnd
            ? this.followTarget
            : null;
        if (
            trackedTarget &&
            Math.hypot(trackedTarget.x - this.x, trackedTarget.y - this.y) <= this.range
        ) {
            this.target = trackedTarget;
        } else if (this.target && (
            !opponents.includes(this.target) ||
            this.target.destroyed ||
            this.target.reachedEnd ||
            Math.hypot(this.target.x - this.x, this.target.y - this.y) > this.range
        )) {
            this.target = null;
        }

        if (!this.target) {
            let nearestDistance = Infinity;
            for (const opponent of opponents) {
                if (opponent.destroyed || opponent.reachedEnd) {
                    continue;
                }
                const distance = Math.hypot(opponent.x - this.x, opponent.y - this.y);
                if (distance <= this.range && distance < nearestDistance) {
                    this.target = opponent;
                    nearestDistance = distance;
                }
            }
        }

        if (!this.target) {
            const difference = getAngleDifference(this.angle, this.barrelRotation);
            const maximumRotation = this.rotationSpeed * deltaTime;
            this.barrelRotation += Math.max(-maximumRotation, Math.min(difference, maximumRotation));
            this.barrelAligned = Math.abs(difference) <= maximumRotation + 0.04;
            return;
        }

        const targetAngle = Math.atan2(this.target.y - this.y, this.target.x - this.x);
        const difference = getAngleDifference(targetAngle, this.barrelRotation);
        const maximumRotation = this.rotationSpeed * deltaTime;
        this.barrelRotation += Math.max(-maximumRotation, Math.min(difference, maximumRotation));
        this.barrelAligned = Math.abs(difference) <= maximumRotation + 0.04;
        if (
            this.barrelAligned &&
            this.fireCooldown <= 0 &&
            Math.hypot(this.target.x - this.x, this.target.y - this.y) <= this.range
        ) {
            const projectile = new Projectile(
                this.x, this.y, this.target, this.damage,
                this.canSlow, this.slowValue, this.slowEffectDuration,
                this.projectileType, this.range,
                this.canShrink, this.shrinkValue, this.shrinkEffectDuration,
                1, opponents, this
            );
            const shotSound = TANK_SHOT_SFX[this.type];
            if (shotSound) {
                playAudio(
                    shotSound.path,
                    AUDIO_BALANCE.tankShots[shotSound.balance]
                );
            }
            projectiles.push(projectile);
            this.fireCooldown = 1 / this.fireRate;
        }
    }

    evolve(showEffect = true) {
        const evolutionBalance = ENEMY_EVOLUTION_BALANCE;
        const step = evolutionBalance[this.upgradeLevel];
        if (!step) {
            return false;
        }
        this.upgradeLevel++;
        this.baseSpeed += step.speedAddition;
        this.baseDefense += step.defenseAddition;
        this.defense += step.defenseAddition;
        this.maxHealth += step.maxHealthAddition;
        this.health += step.maxHealthAddition;
        this.baseMaxHealth += step.maxHealthAddition;
        this.baseDamage *= step.damageMultiplier;
        this.damage = Math.round(this.baseDamage);
        if (showEffect) {
            addEvolutionEffect(this.x, this.y);
        }
        return true;
    }

    takeDamage(amount, attacker = null) {

        if (this.destroyed) {
            return;
        }

        const actualDamage =
            Math.max(
                0,
                amount - this.defense
            );

        this.health -= actualDamage;

        if (this.health <= 0) {
            this.destroy(attacker);
        }
    }

    destroy(attacker = null) {

        if (this.destroyed) {
            return;
        }

        this.destroyed = true;

        explosions.push(new Explosion(this.x, this.y));

        const soundIndex =
            Math.floor(Math.random() * TANK_DESTROYED_SFX.length);
        playAudio(
            TANK_DESTROYED_SFX[soundIndex],
            AUDIO_BALANCE.tankDestroyed
        );

        if (!this.isAllied) {
            const rewardModifier =
                DIFFICULTY_BALANCE[game.difficulty]?.rewardModifier ?? 0;
            const reward = Math.max(0, this.reward + rewardModifier);
            game.money += reward;
            game.tanksDestroyed++;
            game.moneyEarned += reward;
            notifyGameActivity("activity.moneyGained", {
                value: `$${reward}`
            });
            this.createDrop();
        }

        if (
            attacker &&
            attacker.isAllied !== this.isAllied &&
            typeof attacker.evolve === "function" &&
            Math.random() < 0.2
        ) {
            if (attacker.evolve()) {
                notifyGameActivity("activity.evolution", {
                    team: t(attacker.isAllied
                        ? "activity.team.ally"
                        : "activity.team.enemy"),
                    type: t(`enemy.${attacker.type}`),
                    level: attacker.upgradeLevel
                });
            }
        }

        const faction = this.isAllied ? allies : enemies;
        const index = faction.indexOf(this);
        if (index !== -1) faction.splice(index, 1);

        refreshGameUI();
    }

    createDrop() {
        const dropChanceModifier =
            DIFFICULTY_BALANCE[game.difficulty]?.dropChanceModifier ?? 0;
        const dropChance = Math.max(
            0,
            Math.min(100, this.dropChance + dropChanceModifier)
        );
        if (Math.random() * 100 >= dropChance) {
            return;
        }

        const occupiedCells = new Set(
            drops
                .map((drop) => `${drop.gridX},${drop.gridY}`)
        );
        const dropPosition = findEnemyDropPosition(
            this.path,
            this.x,
            this.y,
            occupiedCells
        );
        if (dropPosition) {
            const { cell, position } = dropPosition;
            drops.push(new Drop(position.x, position.y, this.path, cell.x, cell.y));
            return;
        }

        console.warn("Cannot spawn drop: every cell on this path already has a drop.");
    }

    draw(ctx, isSelected = false, showFollowTarget = false) {

        const sprites = getTankSprites(this.type, this.upgradeLevel, this.isAllied);
        const spriteSize = this.spriteSize;
        if (sprites.single?.complete && sprites.single.naturalWidth > 0) {
            ctx.save();
            ctx.translate(this.x, this.y);
            if (isSelected) {
                this.drawSelectionHighlight(ctx);
            }
            ctx.rotate(this.angle + this.spriteAngleOffset);
            const offsetY = getSpriteOffsetY(
                sprites.singleOffsetY,
                spriteSize,
                sprites.single
            );
            drawStatusEffectSprite(
                ctx,
                sprites.single,
                -spriteSize / 2,
                -spriteSize / 2 + offsetY,
                spriteSize,
                spriteSize,
                this.slowDuration > 0,
                this.shrinkDuration > 0
            );
            ctx.restore();
        } else if (sprites.barrel?.complete && sprites.barrel.naturalWidth > 0) {
            ctx.save();
            ctx.translate(this.x, this.y);

            if (isSelected) {
                this.drawSelectionHighlight(ctx);
            }

            if (sprites.base?.complete && sprites.base.naturalWidth > 0) {
                ctx.save();
                ctx.rotate(this.angle + this.spriteAngleOffset);
                const offsetY = getSpriteOffsetY(
                    sprites.baseOffsetY,
                    spriteSize,
                    sprites.base
                );
                drawStatusEffectSprite(
                    ctx,
                    sprites.base,
                    -spriteSize / 2,
                    -spriteSize / 2 + offsetY,
                    spriteSize,
                    spriteSize,
                    this.slowDuration > 0,
                    this.shrinkDuration > 0
                );
                ctx.restore();
            }
            const turret = sprites.upgradedBody?.complete && sprites.upgradedBody.naturalWidth > 0
                ? sprites.upgradedBody
                : sprites.barrel;
            ctx.save();
            ctx.rotate(this.barrelRotation + this.spriteAngleOffset);
            const offsetY = getSpriteOffsetY(
                sprites.barrelOffsetY,
                spriteSize,
                turret
            );
            drawStatusEffectSprite(
                ctx,
                turret,
                -spriteSize / 2,
                -spriteSize / 2 + offsetY,
                spriteSize,
                spriteSize,
                this.slowDuration > 0,
                this.shrinkDuration > 0
            );
            ctx.restore();
            ctx.restore();
        }

        drawEvolutionIndicators(
            ctx,
            this.upgradeLevel,
            this.x,
            this.y,
            spriteSize
        );

        const barWidth = 35;
        const barHeight = 5;

        if (isSelected || game.showTankHealthBars) {
            const healthPercentage = Math.max(
                0,
                Math.min(1, this.health / this.maxHealth)
            );
            const healthColor = healthPercentage >= 0.5
                ? "#2ecc71"
                : healthPercentage >= 0.25
                    ? "#f39c12"
                    : "#e74c3c";

            ctx.fillStyle = "#111";
            ctx.fillRect(
                this.x - barWidth / 2,
                this.y - 25,
                barWidth,
                barHeight
            );
            ctx.fillStyle = healthColor;
            ctx.fillRect(
                this.x - barWidth / 2,
                this.y - 25,
                barWidth * healthPercentage,
                barHeight
            );
        }

        if (!this.isAllied && showFollowTarget) {
            ctx.save();
            const markerX = this.x;
            const markerY = this.y - this.radius - 5;
            ctx.font = "bold 30px Arial, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.lineJoin = "round";
            ctx.lineWidth = 4;
            ctx.strokeStyle = "#4d1010";
            ctx.fillStyle = "#a51f1f";
            ctx.strokeText("!", markerX, markerY);
            ctx.fillText("!", markerX, markerY);
            ctx.restore();
        }
    }

    drawMovementDestination(ctx) {
        if (
            !this.isAllied ||
            this.followTarget ||
            this.movementStopped ||
            this.route.length === 0
        ) {
            return;
        }

        const destination = gridToCanvas(
            this.route[this.route.length - 1].x,
            this.route[this.route.length - 1].y
        );
        ctx.save();
        ctx.beginPath();
        ctx.arc(destination.x, destination.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = "#a8f28a";
        ctx.fill();
        ctx.strokeStyle = "#e6ffd9";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
    }

    drawSelectionHighlight(ctx) {
        const color = this.isAllied ? "#39b7ff" : "#ffb52e";
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.restore();
    }
}

let selectedEnemy = null;
const canvas = document.getElementById("gameCanvas");

let subornPopupTimeout = null;
subornEnemyButton.addEventListener("mouseenter", () => {
    if (subornCostPopup.style.display === "none") {
        return;
    }

    clearTimeout(subornPopupTimeout);
    subornPopupTimeout = setTimeout(() => {
        subornCostPopup.style.visibility = "visible";
    }, 500);
});
subornEnemyButton.addEventListener("mouseleave", () => {
    clearTimeout(subornPopupTimeout);
    subornCostPopup.style.visibility = "hidden";
});

export function getSelectedEnemy() {
    return selectedEnemy;
}

export function selectEnemy(enemy) {
    if (!enemy) {
        return;
    }

    clearPlacedTowerSelection();
    selectedEnemy = enemy;
    if (allies.includes(enemy)) {
        canvas.dataset.allySelected = "true";
    } else {
        delete canvas.dataset.allySelected;
    }
    updateCanvasCursor(canvas);
    updateEnemyInfo();
}

export function clearEnemySelection() {
    selectedEnemy = null;
    delete canvas.dataset.allySelected;
    updateCanvasCursor(canvas);
    updateEnemyInfo();
}

export function updateEnemyInfo() {
    if (!selectedEnemy || (!enemies.includes(selectedEnemy) && !allies.includes(selectedEnemy))) {
        selectedEnemy = null;
        delete canvas.dataset.allySelected;
        updateCanvasCursor(canvas);
        enemyInfo.style.display = "none";
        subornCostPopup.style.display = "none";
        subornCostPopup.style.visibility = "hidden";
        return;
    }

    enemyInfoName.textContent = t(`enemy.${selectedEnemy.type}`);
    enemyInfoIcon.src = getTankIconPath(selectedEnemy.type);

    const healthPercentage = Math.max(
        0,
        Math.min(1, selectedEnemy.health / selectedEnemy.maxHealth)
    );

    enemyInfoHealthBar.style.width = `${healthPercentage * 100}%`;
    enemyInfoHealthBar.style.backgroundColor = healthPercentage >= 0.5
        ? "#2ecc71"
        : healthPercentage >= 0.25
            ? "#f39c12"
            : "#e74c3c";
    enemyInfo.style.display = "block";
    const isAlly = allies.includes(selectedEnemy);
    subornEnemyButton.style.display = isAlly ? "none" : "flex";
    subornCostPopup.style.display = isAlly ? "none" : "block";
    if (!isAlly) {
        subornCostPopup.textContent = `$${selectedEnemy.subornCost}`;
        subornEnemyButton.disabled = game.money < selectedEnemy.subornCost;
    }
}

document.addEventListener("languagechange", updateEnemyInfo);

subornEnemyButton.addEventListener("click", async (event) => {
    event.stopPropagation();
    if (!selectedEnemy || !enemies.includes(selectedEnemy)) {
        return;
    }
    if (game.money < selectedEnemy.subornCost) {
        playUpdateSFX("unaffordable");
        notifyGameActivity("activity.notEnoughMoney");
        return;
    }
    const enemy = selectedEnemy;
    const subornCost = enemy.subornCost;
    const { Ally } = await import("./ally.js");
    if (selectedEnemy !== enemy || !enemies.includes(enemy)) {
        return;
    }
    if (game.money < subornCost) {
        playUpdateSFX("unaffordable");
        notifyGameActivity("activity.notEnoughMoney");
        return;
    }
    const ally = new Ally(enemy.type, enemy.path, enemy);
    const index = enemies.indexOf(enemy);
    if (index !== -1) {
        enemies.splice(index, 1);
    }
    allies.push(ally);
    playAudio("assets/sounds/suborn.mp3", AUDIO_BALANCE.suborn);
    game.money -= subornCost;
    game.moneySpent += subornCost;
    notifyGameActivity("activity.moneyLost", {
        value: `$${subornCost}`
    });
    notifyGameActivity("activity.enemySuborned", {
        type: t(`enemy.${ally.type}`),
        level: ally.upgradeLevel
    });
    addSubornEffect(ally.x, ally.y);
    selectEnemy(ally);
    updateUI();
});

cancelEnemySelectionButton.addEventListener(
    "click",
    (event) => {
        event.stopPropagation();
        clearEnemySelection();
    }
);
