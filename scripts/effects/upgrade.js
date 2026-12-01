import { subornEffects } from "../gamestate.js";
import { TankEffect } from "./tankeffect.js";

export function addUpgradeEffect(x, y) {
    subornEffects.push(new TankEffect(x, y, {
        fill: "#35b7ed",
        stroke: "#e4fcff",
        shadow: "#1687b8"
    }));
}