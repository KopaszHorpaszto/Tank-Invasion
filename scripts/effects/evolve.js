import { subornEffects } from "../gamestate.js";
import { TankEffect } from "./tankeffect.js";

export function addEvolutionEffect(x, y) {
    subornEffects.push(new TankEffect(x, y, {
        fill: "#ffb52e",
        stroke: "#fff2a1",
        shadow: "#ff8c00"
    }));
}


