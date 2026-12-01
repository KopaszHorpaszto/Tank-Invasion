const ALLY_BARRELS = {
    lightTank: "assets/textures/sprites/tanks/lightTank.png",
    mediumTank: "assets/textures/sprites/tanks/mediumTank.png",
    heavyTank: "assets/textures/sprites/tanks/allies/heavyTank.png",
    tankKiller: "assets/textures/sprites/tanks/tankKiller.png",
    megaTank: "assets/textures/sprites/tanks/megaTank.png"
};

export function getAllyBarrelPath(type) {
    return ALLY_BARRELS[type];
}
