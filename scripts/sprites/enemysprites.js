import { getAllyBarrelPath } from "./allysprites.js";
const spriteCache = new Map();
const UNROTATED_TANKS = new Set(["rayTank", "scouter", "rocketTank"]);
const TANK_TYPES = [
    "lightTank", "mediumTank", "scouter", "tankKiller",
    "rocketTank", "rayTank", "heavyTank", "megaTank"
];
const UPGRADED_BASE_TANKS = new Set([
    "lightTank", "mediumTank", "heavyTank", "tankKiller"
]);

const SPRITE_CENTERING_OFFSETS = {
    lightTank: { baseY: 1, barrelY: 1 },
    mediumTank: { baseY: -4, barrelY: -4 },
    tankKiller: { baseY: -17.5, barrelY: -17.5 },
    heavyTank: { baseY: -8, barrelY: -8 },
    megaTank: { baseY: -13, barrelY: -13 },
    scouter: { singleY: 1 },
    rocketTank: { singleY: -4 }
};

function createSprite(path) {
    if (!spriteCache.has(path)) {
        const image = new Image();
        image.src = path;
        spriteCache.set(path, image);
    }
    return spriteCache.get(path);
}

export function getEnemySprite(type) {
    return createSprite(`assets/textures/sprites/tanks/enemies/${type}.png`);
}

export function getTankSprites(type, upgradeLevel = 0, isAllied = false) {
    const folder = isAllied ? "allies" : "enemies";
    const tankPath = `assets/textures/sprites/tanks/${folder}/${type}`;
    const upgradeName = upgradeLevel === 3 ? "Max" : upgradeLevel;

    if (UNROTATED_TANKS.has(type)) {
        const bodyPath = upgradeLevel > 0
            ? `${tankPath}Upgraded${upgradeName}.png`
            : `${tankPath}.png`;
        return {
            single: createSprite(bodyPath),
            singleOffsetY: SPRITE_CENTERING_OFFSETS[type]?.singleY ?? 0,
            base: null,
            barrel: null
        };
    }

    const barrelPath = isAllied
        ? getAllyBarrelPath(type)
        : `assets/textures/sprites/tanks/enemies/${type}.png`;
    const baseUpgradeLevel = upgradeLevel > 0 && UPGRADED_BASE_TANKS.has(type)
        ? upgradeLevel
        : 0;
    const basePath = `${tankPath}Base${baseUpgradeLevel > 0
        ? `Upgraded${baseUpgradeLevel === 3 ? "Max" : baseUpgradeLevel}`
        : ""}.png`;

    return {
        single: null,
        base: createSprite(basePath),
        baseOffsetY: SPRITE_CENTERING_OFFSETS[type]?.baseY ?? 0,
        barrel: createSprite(barrelPath),
        barrelOffsetY: SPRITE_CENTERING_OFFSETS[type]?.barrelY ?? 0
    };
}

export function getTankIconPath(type) {
    if (!TANK_TYPES.includes(type)) {
        console.error("Unknown tank type:", type);
        return "";
    }
    return `assets/textures/sprites/tanks/enemies/${type}Icon.png`;
}

export function isUnrotatedTank(type) {
    return UNROTATED_TANKS.has(type);
}
