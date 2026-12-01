const DROP_DURATION = 26;
const STATIONARY_DURATION = 20;
const ANIMATION_FRAME_DURATION = 2 / 3;
const ANIMATION_FRAME_COUNT = 9;
const DROP_SIZE = 35;
const DROP_FRAME_PATHS = [1, 2, 3, 4].map(
    (frame) => `assets/textures/frames/drop/${frame}.png`
);
const dropFrames = DROP_FRAME_PATHS.map((path) => {
    const image = new Image();
    image.src = path;
    image.onerror = () => console.error("Failed to load drop frame:", path);
    return image;
});

export class Drop {
    constructor(x, y, path, gridX, gridY) {
        this.x = x;
        this.y = y;
        this.path = path;
        this.gridX = gridX;
        this.gridY = gridY;
        this.radius = 12;
        this.age = 0;
        this.animationAge = 0;
        this.expired = false;
    }

    update(realDeltaTime, animationSpeed = 1) {
        this.age += realDeltaTime;
        if (this.age > STATIONARY_DURATION) {
            this.animationAge += Math.min(
                realDeltaTime,
                this.age - STATIONARY_DURATION
            ) * animationSpeed;
        }
        this.expired = this.age >= DROP_DURATION;
    }

    draw(ctx) {
        const animationStep = Math.min(
            ANIMATION_FRAME_COUNT - 1,
            Math.floor((this.animationAge + 1e-9) / ANIMATION_FRAME_DURATION)
        );
        const frameIndex = this.age < STATIONARY_DURATION
            ? 0
            : 1 + animationStep % 3;
        const frame = dropFrames[frameIndex];
        if (!frame.complete || frame.naturalWidth === 0) {
            return;
        }

        ctx.drawImage(
            frame,
            this.x - DROP_SIZE / 2,
            this.y - DROP_SIZE / 2,
            DROP_SIZE,
            DROP_SIZE
        );
    }
}
