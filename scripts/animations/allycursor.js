const FRAME_COUNT = 3;
const FRAME_DURATION = 350;
const PING_PONG_FRAME_COUNT = FRAME_COUNT * 2 - 2;
const TARGET_FRAME_START = 4;
const CURSOR_HOTSPOT = 16;

export function getAllyCursor(targeting = false, now = performance.now()) {
    const frameStep = Math.floor(now / FRAME_DURATION) % PING_PONG_FRAME_COUNT;
    const animatedFrame = frameStep < FRAME_COUNT
        ? frameStep + 1
        : PING_PONG_FRAME_COUNT - frameStep + 1;
    const frame = targeting
        ? TARGET_FRAME_START + animatedFrame - 1
        : animatedFrame;
    return `url("assets/textures/frames/crosshair/ally/${frame}.png") ${CURSOR_HOTSPOT} ${CURSOR_HOTSPOT}, crosshair`;
}

export function updateCanvasCursor(canvas, now = performance.now()) {
    const allySelected = canvas.dataset.allySelected === "true";
    const towerSelected = canvas.dataset.towerSelected === "true";
    const hoveringEnemy = canvas.dataset.enemyHovered === "true";
    const hoveringPath = canvas.dataset.pathHovered === "true";
    const canUseAllyCursor = allySelected && (hoveringEnemy || hoveringPath);
    const targeting = hoveringEnemy && (allySelected || towerSelected);
    canvas.style.cursor = canUseAllyCursor || targeting
        ? getAllyCursor(targeting, now)
        : "";
}
