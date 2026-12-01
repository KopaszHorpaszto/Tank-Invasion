const PARTICLE_COUNT = 24;
const FIRE_COLORS = ["#ff3300", "#ff6a00", "#ffb000", "#ffd45a"];
const GUNPOWDER_COLORS = ["#252525", "#39332e", "#514940"];

export class Explosion {
    constructor(x, y) {
        this.particles = Array.from(
            { length: PARTICLE_COUNT },
            (_, index) => {
                const angle = Math.random() * Math.PI * 2;
                const speed = 35 + Math.random() * 120;
                const isSmoke = index < PARTICLE_COUNT / 3;

                return {
                    x,
                    y,
                    velocityX: Math.cos(angle) * speed,
                    velocityY: Math.sin(angle) * speed - (isSmoke ? 20 : 0),
                    age: 0,
                    lifetime: isSmoke
                        ? 0.45 + Math.random() * 0.4
                        : 0.2 + Math.random() * 0.25,
                    size: isSmoke
                        ? 5 + Math.random() * 7
                        : 3 + Math.random() * 5,
                    color: isSmoke
                        ? GUNPOWDER_COLORS[
                            Math.floor(Math.random() * GUNPOWDER_COLORS.length)
                        ]
                        : FIRE_COLORS[
                            Math.floor(Math.random() * FIRE_COLORS.length)
                        ],
                    isSmoke
                };
            }
        );
    }

    update(deltaTime) {
        for (const particle of this.particles) {
            particle.age += deltaTime;
            particle.x += particle.velocityX * deltaTime;
            particle.y += particle.velocityY * deltaTime;
            particle.velocityX *= Math.max(0, 1 - deltaTime * 2);
            particle.velocityY += (particle.isSmoke ? -8 : 45) * deltaTime;
        }

        this.particles = this.particles.filter(
            (particle) => particle.age < particle.lifetime
        );
    }

    draw(ctx) {
        for (const particle of this.particles) {
            const progress = particle.age / particle.lifetime;
            const alpha = 1 - progress;
            const size = particle.isSmoke
                ? particle.size * (1 + progress * 0.8)
                : particle.size * (1 - progress * 0.6);

            ctx.globalAlpha = alpha;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
    }

    get finished() {
        return this.particles.length === 0;
    }
}
