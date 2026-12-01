import { allies, drops, game } from "./gamestate.js";
import { Enemy, ENEMY_BALANCE, ENEMY_EVOLUTION_BALANCE } from "./enemy.js";
import { AUDIO_BALANCE, playAudio } from "./audiomanager.js";
import { addSubornEffect } from "./effects/suborn.js";
import { notifyGameActivity } from "./gamenotifications.js";
import { t } from "./i18n/i18n.js";
import { moveAllyToPathCell, updateAllyPathMovement } from "./pathrecognition.js";
import { addDropPickupEffect } from "./effects/drop.js";

const ALLIED_BALANCE = Object.fromEntries(
    Object.entries(ENEMY_BALANCE)
        .filter(([type]) => type !== "megaTank")
        .map(([type, stats]) => [type, { ...stats, reward: 0, dropChance: 0 }])
);

export class Ally extends Enemy {
    constructor(type, path, source = null) {
        super(type, path);
        const stats = ALLIED_BALANCE[type];
        const sourceHealthRatio = source
            ? Math.max(0, Math.min(1, source.health / source.maxHealth))
            : 1;
        this.isAllied = true;
        this.name = `Allied ${stats.name}`;
        this.spriteSize = stats.spriteSize;
        this.spriteAngleOffset = stats.spriteAngleOffset * Math.PI / 180;
        this.x = source?.x ?? this.x;
        this.y = source?.y ?? this.y;
        this.angle = source?.angle ?? this.angle;
        this.barrelRotation = source?.barrelRotation ?? this.angle;
        this.baseSpeed = stats.baseSpeed;
        this.baseDefense = stats.defense;
        this.defense = stats.defense;
        this.maxHealth = stats.maxHealth;
        this.health = this.maxHealth * sourceHealthRatio;
        this.baseMaxHealth = stats.maxHealth;
        this.damage = stats.damage;
        this.baseDamage = stats.damage;
        this.rotationSpeed = stats.rotationSpeed;
        this.turnSpeed = stats.turnSpeed;
        this.subornCost = stats.subornCost;
        this.range = stats.range;
        this.fireRate = stats.fireRate;
        this.projectileType = stats.projectileType;
        this.canSlow = stats.canSlow ?? false;
        this.slowValue = stats.slowValue ?? 0;
        this.slowEffectDuration = stats.slowDuration ?? 0;
        this.canShrink = stats.canShrink ?? false;
        this.shrinkValue = stats.shrinkValue ?? 0;
        this.shrinkEffectDuration = stats.shrinkDuration ?? 0;
        this.upgradeLevel = 0;
        this.slowAmount = source?.slowAmount ?? 0;
        this.slowDuration = source?.slowDuration ?? 0;
        this.slowEffectDuration = source?.slowEffectDuration ?? this.slowEffectDuration;
        this.shrinkAmount = source?.shrinkAmount ?? 0;
        this.shrinkDuration = source?.shrinkDuration ?? 0;
        this.shrinkEffectDuration = source?.shrinkEffectDuration ?? this.shrinkEffectDuration;
        this.route = [];
        this.routeIndex = 0;
        this.followTarget = null;
        this.movementStopped = false;
        this.collectedDrops = 0;
        for (let level = 0; level < (source?.upgradeLevel ?? 0); level++) {
            if (!ENEMY_EVOLUTION_BALANCE[level]) {
                break;
            }
            this.evolve(false);
        }
    }

    updateMovement(deltaTime) {
        updateAllyPathMovement(this, deltaTime);
    }

    update(deltaTime) {
        super.update(deltaTime);
        for (let index = drops.length - 1; index >= 0; index--) {
            const drop = drops[index];
            if (Math.hypot(drop.x - this.x, drop.y - this.y) <= this.radius + drop.radius) {
                drops.splice(index, 1);
                addDropPickupEffect(drop.x, drop.y);
                this.collectedDrops++;
                playAudio("assets/sounds/pickup.mp3", AUDIO_BALANCE.pickup);
                notifyGameActivity("activity.dropCollected");
                this.collectDrop(drop);
            }
        }
    }

    collectDrop(drop) {
        const perkRoll = Math.random();
        if (perkRoll < 0.5) {
            const moneyReward = Math.random() < 0.7 ? 200 : 350;
            game.money += moneyReward;
            game.moneyEarned += moneyReward;
            notifyGameActivity("activity.moneyGained", {
                value: `$${moneyReward}`
            });
            import("./renderer.js").then(({ updateUI }) => updateUI());
        } else if (perkRoll < 0.85) {
            if (this.evolve()) {
                notifyGameActivity("activity.evolution", {
                    team: t("activity.team.ally"),
                    type: t(`enemy.${this.type}`),
                    level: this.upgradeLevel
                });
            }
            this.health = this.maxHealth;
            import("./renderer.js").then(({ updateUI }) => updateUI());
        } else {
            this.spawnRandomAlly(drop);
        }
    }

    spawnRandomAlly(drop) {
        const subornableTypes = Object.entries(ALLIED_BALANCE)
            .filter(([, stats]) => Number.isFinite(stats.subornCost))
            .map(([type]) => type);
        if (subornableTypes.length === 0) {
            console.error("Cannot spawn reward ally: no subornable allied tank types are configured.");
            return;
        }

        const type = subornableTypes[Math.floor(Math.random() * subornableTypes.length)];
        const spawnedAlly = new Ally(type, this.path);
        spawnedAlly.x = drop.x;
        spawnedAlly.y = drop.y;
        spawnedAlly.angle = this.angle;
        spawnedAlly.barrelRotation = this.angle;
        allies.push(spawnedAlly);
        addSubornEffect(spawnedAlly.x, spawnedAlly.y);
    }

    setFollowTarget(target) {
        this.followTarget = target;
        this.followRouteCellKey = null;
        this.movementStopped = false;
    }

    moveTo(gridX, gridY) {
        return moveAllyToPathCell(this, gridX, gridY);
    }
}
