import { subornEffects } from "../gamestate.js";
import { TankEffect } from "./tankeffect.js";

export function addSubornEffect(x, y) {
    subornEffects.push(new TankEffect(x, y, {
        fill: "#ff4d00",
        stroke: "#ffe066",
        shadow: "#b00000"
    }));
}
