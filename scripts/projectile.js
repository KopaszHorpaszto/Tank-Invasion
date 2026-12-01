import { enemies } from "./gamestate.js";

const fieryColors = ["#fff176", "#ff9800", "#e53935"];
const teslaColors = ["#35b7ed", "#83e8ff", "#e4fcff"];

export const PROJECTILE_BALANCE = {
	lightProj: {
		velocity: 1000,
		spriteSize: 10,
		colors: fieryColors
	},
	mediumProj: {
		velocity: 900,
		spriteSize: 10,
		colors: fieryColors
	},
	heavyProj: {
		velocity: 900,
		spriteSize: 10,
		colors: fieryColors
	},
	rocketProj: {
		velocity: 600,
		spriteSize: 20,
		canAOE: true,
		aoeRadius: 150,
		aoeDamage: 25,
		colors: fieryColors
	},
	teslaProj: {
		velocity: 0,
		instant: true,
		spriteSize: 10,
		color: teslaColors[1],
		colors: teslaColors,
		beamDuration: 0.1
	},
	laserProj: {
		velocity: 0,
		instant: true,
		spriteSize: 10,
		canBounce: true,
		bounceValue: 3,
		color: "#d0dabd",
		beamDuration: 0.1
	},
	slowingProj: {
		velocity: 0,
		instant: true,
		canPen: true,
		penValue: 3,
		spriteSize: 10,
		color: "#ff2020",
		beamDuration: 0.1
	},
	shrinkProj: {
		velocity: 0,
		instant: true,
		spriteSize: 10,
		color: "#41d846",
		beamDuration: 0.1
	},
};

function distanceToSegmentSquared(pointX, pointY, startX, startY, endX, endY) {
    const segmentX = endX - startX;
    const segmentY = endY - startY;
    const segmentLengthSquared =
        segmentX * segmentX + segmentY * segmentY;

    if (segmentLengthSquared === 0) {
        const dx = pointX - startX;
        const dy = pointY - startY;
        return dx * dx + dy * dy;
    }

    const projection = Math.max(
        0,
        Math.min(
            1,
            ((pointX - startX) * segmentX +
                (pointY - startY) * segmentY) /
                segmentLengthSquared
        )
    );
    const closestX = startX + projection * segmentX;
    const closestY = startY + projection * segmentY;
    const dx = pointX - closestX;
    const dy = pointY - closestY;

    return dx * dx + dy * dy;
}

export class Projectile {

    constructor(
        x,
        y,
        target,
        damage,
        canSlow,
        slowValue,
        slowDuration,
        projectileType = "lightProj",
        range = 0,
        canShrink = false,
        shrinkValue = 0,
        shrinkDuration = 0,
        curveDirection = 1,
        targetArray = enemies,
        attacker = null
    ) {

        this.x = x;
        this.y = y;

        this.target = target;
        this.targetArray = targetArray;
        this.attacker = attacker;

        this.damage = damage;
        this.canSlow = canSlow;
        this.slowValue = slowValue;
        this.slowDuration = slowDuration;
        this.canShrink = canShrink;
        this.shrinkValue = shrinkValue;
        this.shrinkDuration = shrinkDuration;

        const balance =
            PROJECTILE_BALANCE[projectileType] ||
            PROJECTILE_BALANCE.lightProj;

        this.projectileType = projectileType;
        this.velocity = balance.velocity ?? 400;
        this.canPen = balance.canPen ?? false;
        this.penValue = balance.penValue ?? 0;
        this.canBounce = balance.canBounce ?? false;
        this.bounceValue = balance.bounceValue ?? 0;
        this.canAOE = balance.canAOE ?? false;
        this.aoeRadius = balance.aoeRadius ?? 0;
        this.aoeDamage = balance.aoeDamage ?? 0;
        this.spriteSize = balance.spriteSize ?? 10;
        this.colors = balance.colors;
        this.color = balance.color;
        this.isLightning = projectileType === "teslaProj";
        this.instant = balance.instant ?? false;
        this.beamDuration = balance.beamDuration ?? 0.1;
        this.range = range;
        this.curveDirection = curveDirection;
        this.elliptical = projectileType === "rocketProj";
        this.startX = x;
        this.startY = y;
        this.flightDistance = target
            ? Math.hypot(target.x - x, target.y - y)
            : 0;
        this.flightProgress = 0;
        this.curveAmplitude = Math.min(70, this.flightDistance * 0.2);

        this.radius = this.spriteSize / 2;
        this.beamAge = 0;
        this.beamEndX = target?.x ?? x;
        this.beamEndY = target?.y ?? y;
        this.beamSegments = [];

        this.dead = false;

        if (this.instant) {
            if (this.canBounce) {
                this.resolveBounce();
            }
            else if (this.canPen) {
                this.resolvePenetration();
            }
            else {
                this.resolveSingleHit();
            }
        }
    }

    update(deltaTime) {

        if (this.instant) {
            this.beamAge += deltaTime;
            this.dead = this.beamAge >= this.beamDuration;
            return;
        }

        if (
            !this.target ||
            !this.targetArray.includes(this.target)
        ) {

            this.dead = true;

            return;
        }

        if (this.elliptical) {
            this.updateElliptical(deltaTime);
            return;
        }

        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;

        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );

        if (distance === 0) {
            this.dead = true;
            return;
        }

        const travelDistance = Math.min(
            distance,
            this.velocity * deltaTime
        );
        const nextX =
            this.x + (dx / distance) * travelDistance;
        const nextY =
            this.y + (dy / distance) * travelDistance;

        const hitRadius =
            (this.target.radius ?? 0) + this.radius;
        const hit =
            distanceToSegmentSquared(
                this.target.x,
                this.target.y,
                this.x,
                this.y,
                nextX,
                nextY
            ) <= hitRadius * hitRadius;

        this.x = nextX;
        this.y = nextY;

        if (hit) {
            this.applyHit(this.target);
            this.applyAOE(this.target);
            this.dead = true;
            return;
        }

        if (travelDistance >= distance) {
            this.dead = true;
        }
    }

    draw(ctx) {

        if (this.instant) {
            ctx.save();
            ctx.lineCap = "round";
            const colors = this.colors ?? [this.color];
            for (let index = colors.length - 1; index >= 0; index--) {
                ctx.strokeStyle = colors[index];
                ctx.lineWidth = this.spriteSize *
                    (this.isLightning ? 1.8 - index * 0.55 : 1);
                ctx.shadowColor = colors[index];
                ctx.shadowBlur = this.spriteSize * 1.5;
                for (const segment of this.beamSegments) {
                    ctx.beginPath();
                    ctx.moveTo(segment.startX, segment.startY);
                    ctx.lineTo(segment.endX, segment.endY);
                    ctx.stroke();
                }
            }
            ctx.restore();
            return;
        }

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.spriteSize / 2,
            0,
            Math.PI * 2
        );

        const radius = this.spriteSize / 2;
        const gradient = ctx.createRadialGradient(
            this.x - radius * 0.2,
            this.y - radius * 0.2,
            0,
            this.x,
            this.y,
            radius
        );
        const colors = this.colors || ["#fff176", "#ff9800", "#e53935"];
        gradient.addColorStop(0, colors[0]);
        gradient.addColorStop(0.55, colors[1]);
        gradient.addColorStop(1, colors[2]);
        ctx.fillStyle = gradient;

        ctx.fill();
    }

    applyHit(enemy, damage = this.damage) {
        enemy.takeDamage(damage, this.attacker);

        if (this.canSlow && this.slowValue > 0) {
            enemy.applySlow(this.slowValue, this.slowDuration);
        }

        if (this.canShrink && this.shrinkValue > 0) {
            enemy.applyShrink(this.shrinkValue, this.shrinkDuration);
        }
    }

    updateElliptical(deltaTime) {
        if (this.flightDistance <= 0) {
            this.impactRocket();
            return;
        }

        const previousX = this.x;
        const previousY = this.y;
        this.flightProgress = Math.min(
            1,
            this.flightProgress + this.velocity * deltaTime / this.flightDistance
        );

        const targetX = this.target.x;
        const targetY = this.target.y;
        const directionX = targetX - this.startX;
        const directionY = targetY - this.startY;
        const directionLength = Math.hypot(directionX, directionY) || 1;
        const curve = Math.sin(Math.PI * this.flightProgress) *
            this.curveAmplitude * this.curveDirection;
        this.x = this.startX + directionX * this.flightProgress -
            directionY / directionLength * curve;
        this.y = this.startY + directionY * this.flightProgress +
            directionX / directionLength * curve;

        const hitRadius = (this.target.radius ?? 0) + this.radius;
        if (
            distanceToSegmentSquared(
                this.target.x,
                this.target.y,
                previousX,
                previousY,
                this.x,
                this.y
            ) <= hitRadius * hitRadius
        ) {
            this.impactRocket();
        }
        else if (this.flightProgress >= 1) {
            this.dead = true;
        }
    }

    impactRocket() {
        if (!this.target || !this.targetArray.includes(this.target)) {
            this.dead = true;
            return;
        }

        this.applyHit(this.target);
        this.applyAOE(this.target);
        this.dead = true;
    }

    resolveSingleHit() {
        if (!this.target || !this.targetArray.includes(this.target)) {
            this.dead = true;
            return;
        }

        this.beamEndX = this.target.x;
        this.beamEndY = this.target.y;
        const directionX = this.beamEndX - this.x;
        const directionY = this.beamEndY - this.y;
        const length = Math.hypot(directionX, directionY);
        const normalX = length > 0 ? -directionY / length : 0;
        const normalY = length > 0 ? directionX / length : 0;
        const points = this.isLightning
            ? Array.from({ length: 8 }, (_, index) => {
                const progress = index / 7;
                const offset = index === 0 || index === 7
                    ? 0
                    : (index % 2 ? 1 : -1) * 6;
                return {
                    x: this.x + directionX * progress + normalX * offset,
                    y: this.y + directionY * progress + normalY * offset
                };
            })
            : [
                { x: this.x, y: this.y },
                { x: this.beamEndX, y: this.beamEndY }
            ];
        for (let index = 0; index < points.length - 1; index++) {
            this.beamSegments.push({
                startX: points[index].x,
                startY: points[index].y,
                endX: points[index + 1].x,
                endY: points[index + 1].y
            });
        }
        this.applyHit(this.target);
    }

    resolveBounce() {
        if (!this.target || !this.targetArray.includes(this.target)) {
            this.dead = true;
            return;
        }

        let currentEnemy = this.target;
        let previousX = this.x;
        let previousY = this.y;
        let damage = this.damage;
        const hitEnemies = new Set();

        for (let bounce = 0; currentEnemy && bounce <= this.bounceValue; bounce++) {
            this.beamSegments.push({
                startX: previousX,
                startY: previousY,
                endX: currentEnemy.x,
                endY: currentEnemy.y
            });
            this.applyHit(currentEnemy, damage);
            hitEnemies.add(currentEnemy);

            previousX = currentEnemy.x;
            previousY = currentEnemy.y;
            damage *= 0.75;

            if (bounce === this.bounceValue) {
                break;
            }

            currentEnemy = this.targetArray
                .filter((enemy) =>
                    !hitEnemies.has(enemy) &&
                    Math.hypot(enemy.x - previousX, enemy.y - previousY) <= this.range
                )
                .sort((first, second) =>
                    Math.hypot(first.x - previousX, first.y - previousY) -
                    Math.hypot(second.x - previousX, second.y - previousY)
                )[0] ?? null;
        }

        const lastSegment = this.beamSegments[this.beamSegments.length - 1];
        this.beamEndX = lastSegment.endX;
        this.beamEndY = lastSegment.endY;
    }

    resolvePenetration() {
        if (!this.target || !this.targetArray.includes(this.target)) {
            this.dead = true;
            return;
        }

        const directionX = this.target.x - this.x;
        const directionY = this.target.y - this.y;
        const directionLength = Math.hypot(directionX, directionY);

        if (directionLength === 0 || this.penValue <= 0) {
            this.beamEndX = this.target.x;
            this.beamEndY = this.target.y;
            this.beamSegments.push({
                startX: this.x,
                startY: this.y,
                endX: this.beamEndX,
                endY: this.beamEndY
            });
            return;
        }

        const unitX = directionX / directionLength;
        const unitY = directionY / directionLength;
        const beamLength = this.range || directionLength;

        this.beamEndX = this.x + unitX * beamLength;
        this.beamEndY = this.y + unitY * beamLength;
        this.beamSegments.push({
            startX: this.x,
            startY: this.y,
            endX: this.beamEndX,
            endY: this.beamEndY
        });

        const hits = this.targetArray
            .map((enemy) => {
                const enemyX = enemy.x - this.x;
                const enemyY = enemy.y - this.y;
                const alongBeam = enemyX * unitX + enemyY * unitY;
                const acrossBeam = Math.abs(
                    enemyX * unitY - enemyY * unitX
                );
                const hitRadius =
                    (enemy.radius ?? 0) + this.spriteSize / 2;

                return { enemy, alongBeam, acrossBeam, hitRadius };
            })
            .filter(({ alongBeam, acrossBeam, hitRadius }) =>
                alongBeam >= 0 &&
                alongBeam <= beamLength &&
                acrossBeam <= hitRadius
            )
            .sort((first, second) => first.alongBeam - second.alongBeam)
            .slice(0, this.penValue);

        for (const { enemy } of hits) {
            this.applyHit(enemy);
        }
    }

    applyAOE(primaryTarget) {
        if (!this.canAOE || this.aoeRadius <= 0 || this.aoeDamage <= 0) {
            return;
        }

        for (const enemy of [...this.targetArray]) {
            if (
                enemy !== primaryTarget &&
                Math.hypot(enemy.x - primaryTarget.x, enemy.y - primaryTarget.y) <= this.aoeRadius
            ) {
                enemy.takeDamage(this.aoeDamage, this.attacker);
            }
        }
    }
}
