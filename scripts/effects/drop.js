import { subornEffects } from "../gamestate.js";
import { TankEffect } from "./tankeffect.js";

export function addDropPickupEffect(x, y) {
    subornEffects.push(new TankEffect(x, y, {
        fill: "#38d66b",
        stroke: "#d8ffe3",
        shadow: "#159447"
    }));
}