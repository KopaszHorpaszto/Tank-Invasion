import { explosions } from "../gamestate.js";

export function drawExplosions(ctx) {
    for (const explosion of explosions) {
        explosion.draw(ctx);
    }
}
