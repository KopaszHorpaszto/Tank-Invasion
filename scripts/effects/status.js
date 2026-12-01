import { PROJECTILE_BALANCE } from "../projectile.js";

const tintedSprites = new WeakMap();
const EVOLUTION_SHAPES = new Map(
    [1, 2, 3].map((level) => {
        const image = new Image();
        const path = `assets/textures/shapes/evolve${level}.png`;
        image.src = path;
        image.onerror = () =>
            console.error("Failed to load evolution shape:", path);
        return [level, image];
    })
);
const EVOLUTION_SHAPE_SIZE = 24;
const EVOLUTION_SHAPE_SPACING = 10;
const spriteBottomRatios = new WeakMap();
const SHRINK_COLOR = PROJECTILE_BALANCE.shrinkProj.color.match(/[a-f\d]{2}/gi)
    .map((channel) => parseInt(channel, 16));

function getTintedSprite(image, isSlowed, isArmorShrunk) {
    let spriteVariants = tintedSprites.get(image);
    if (!spriteVariants) {
        spriteVariants = new Map();
        tintedSprites.set(image, spriteVariants);
    }

    const variantKey = `${isSlowed}:${isArmorShrunk}`;
    if (spriteVariants.has(variantKey)) {
        return spriteVariants.get(variantKey);
    }

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("Unable to create a canvas context for tank status effects.");
    }

    context.drawImage(image, 0, 0);
    const sprite = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let index = 0; index < sprite.data.length; index += 4) {
        for (let channel = 0; channel < 3; channel++) {
            let value = sprite.data[index + channel];
            if (isSlowed) {
                value *= 0.6;
            }
            if (isArmorShrunk) {
                value += (SHRINK_COLOR[channel] - value) * 0.35;
            }
            sprite.data[index + channel] = value;
        }
    }
    context.putImageData(sprite, 0, 0);
    spriteVariants.set(variantKey, canvas);
    return canvas;
}

export function drawStatusEffectSprite(
    ctx,
    image,
    x,
    y,
    width,
    height,
    isSlowed,
    isArmorShrunk
) {
    const sprite = isSlowed || isArmorShrunk
        ? getTintedSprite(image, isSlowed, isArmorShrunk)
        : image;
    ctx.drawImage(sprite, x, y, width, height);
}

function getVisibleSpriteBottomRatio(image) {
    if (spriteBottomRatios.has(image)) {
        return spriteBottomRatios.get(image);
    }

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("Unable to create a canvas context for evolution indicators.");
    }

    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let bottom = 0;
    for (let row = canvas.height - 1; row >= 0 && bottom === 0; row--) {
        for (let column = 0; column < canvas.width; column++) {
            if (pixels[(row * canvas.width + column) * 4 + 3] > 0) {
                bottom = row + 1;
                break;
            }
        }
    }

    const ratio = bottom / canvas.height;
    spriteBottomRatios.set(image, ratio);
    return ratio;
}

export function drawEvolutionIndicators(
    ctx,
    upgradeLevel,
    x,
    y,
    spriteSize,
    spriteImage = null
) {
    if (upgradeLevel < 1 || upgradeLevel > 3) {
        return;
    }

    const shapes = upgradeLevel === 2
        ? [EVOLUTION_SHAPES.get(1), EVOLUTION_SHAPES.get(1)]
        : [EVOLUTION_SHAPES.get(upgradeLevel)];
    if (!shapes.every((shape) => shape?.complete && shape.naturalWidth > 0)) {
        return;
    }

    const totalWidth = EVOLUTION_SHAPE_SIZE +
        (shapes.length - 1) * EVOLUTION_SHAPE_SPACING;
    const visibleBottom = spriteImage
        ? (getVisibleSpriteBottomRatio(spriteImage) - 0.5) * spriteSize
        : spriteSize / 2;
    const shapeY = y + visibleBottom + 3;
    shapes.forEach((shape, index) => {
        ctx.drawImage(
            shape,
            x - totalWidth / 2 + index * EVOLUTION_SHAPE_SPACING,
            shapeY,
            EVOLUTION_SHAPE_SIZE,
            EVOLUTION_SHAPE_SIZE
        );
    });
}
