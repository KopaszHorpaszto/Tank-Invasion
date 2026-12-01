export class TankEffect {
    constructor(x, y, palette) {
        this.x = x;
        this.y = y;
        this.palette = palette;
        this.age = 0;
        this.duration = 0.75;
        this.finished = false;
    }

    update(deltaTime) {
        this.age += deltaTime;
        this.finished = this.age >= this.duration;
    }

    draw(ctx) {
        const progress = this.age / this.duration;
        const alpha = Math.max(0, 1 - progress);
        const radius = 10 + progress * 22;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(progress * Math.PI);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.palette.fill;
        ctx.strokeStyle = this.palette.stroke;
        ctx.lineWidth = 2;
        ctx.shadowColor = this.palette.shadow;
        ctx.shadowBlur = 18 * alpha;
        ctx.beginPath();
        for (let point = 0; point < 10; point++) {
            const angle = -Math.PI / 2 + point * Math.PI / 5;
            const pointRadius = point % 2 === 0 ? radius : radius * 0.42;
            const x = Math.cos(angle) * pointRadius;
            const y = Math.sin(angle) * pointRadius;
            if (point === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}