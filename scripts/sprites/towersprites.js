function createSprite(path) {
	const image = new Image();
	image.src = path;
	return image;
}

export const TOWER_SPRITE_FLIP = Math.PI;

export const TOWER_SPRITES = {
	light: {
		base: createSprite("assets/textures/sprites/towers/lightTowerBase.png"),
		upgradedBases: [
			createSprite("assets/textures/sprites/towers/lightTowerBaseUpgraded1.png"),
			createSprite("assets/textures/sprites/towers/lightTowerBaseUpgraded2.png"),
			createSprite("assets/textures/sprites/towers/lightTowerBaseUpgradedMax.png")
		],
		turret: createSprite("assets/textures/sprites/towers/lightTower.png")
	},
	medium: {
		base: createSprite("assets/textures/sprites/towers/mediumTowerBase.png"),
		upgradedBases: [
			createSprite("assets/textures/sprites/towers/mediumTowerBaseUpgraded1.png"),
			createSprite("assets/textures/sprites/towers/mediumTowerBaseUpgraded2.png"),
			createSprite("assets/textures/sprites/towers/mediumTowerBaseUpgradedMax.png")
		],
		turret: createSprite("assets/textures/sprites/towers/mediumTower.png")
	},
	slowing: {
		base: createSprite("assets/textures/sprites/towers/slowingTowerBase.png"),
		upgradedBases: [
			createSprite("assets/textures/sprites/towers/slowingTowerBaseUpgraded1.png"),
			createSprite("assets/textures/sprites/towers/slowingTowerBaseUpgraded2.png"),
			createSprite("assets/textures/sprites/towers/slowingTowerBaseUpgradedMax.png")
		],
		turret: createSprite("assets/textures/sprites/towers/slowingTower.png")
	},
	heavy: {
		base: createSprite("assets/textures/sprites/towers/heavyTowerBase.png"),
		upgradedBases: [
			createSprite("assets/textures/sprites/towers/heavyTowerBaseUpgraded1.png"),
			createSprite("assets/textures/sprites/towers/heavyTowerBaseUpgraded2.png"),
			createSprite("assets/textures/sprites/towers/heavyTowerBaseUpgradedMax.png")
		],
		turret: createSprite("assets/textures/sprites/towers/heavyTower.png")
	},
	rocket: {
		base: createSprite("assets/textures/sprites/towers/rocketTowerBase.png"),
		upgradedBases: [
			createSprite("assets/textures/sprites/towers/rocketTowerBaseUpgraded1.png"),
			createSprite("assets/textures/sprites/towers/rocketTowerBaseUpgraded2.png"),
			createSprite("assets/textures/sprites/towers/rocketTowerBaseUpgradedMax.png")
		],
		turret: createSprite("assets/textures/sprites/towers/rocketTower.png")
	},
	tesla: {
		base: createSprite("assets/textures/sprites/towers/teslaTowerBase.png"),
		upgradedBases: [
			createSprite("assets/textures/sprites/towers/teslaTowerBaseUpgraded1.png"),
			createSprite("assets/textures/sprites/towers/teslaTowerBaseUpgraded2.png"),
			createSprite("assets/textures/sprites/towers/teslaTowerBaseUpgradedMax.png")
		],
		turret: createSprite("assets/textures/sprites/towers/teslaTowerIcon.png")
	},
	laser: {
		base: createSprite("assets/textures/sprites/towers/laserTowerBase.png"),
		upgradedBases: [
			createSprite("assets/textures/sprites/towers/laserTowerBaseUpgraded1.png"),
			createSprite("assets/textures/sprites/towers/laserTowerBaseUpgraded2.png"),
			createSprite("assets/textures/sprites/towers/laserTowerBaseUpgradedMax.png")
		],
		turret: createSprite("assets/textures/sprites/towers/laserTower.png")
	},
	shrink: {
		base: createSprite("assets/textures/sprites/towers/shrinkTowerBase.png"),
		upgradedBases: [
			createSprite("assets/textures/sprites/towers/shrinkTowerBaseUpgraded1.png"),
			createSprite("assets/textures/sprites/towers/shrinkTowerBaseUpgraded2.png"),
			createSprite("assets/textures/sprites/towers/shrinkTowerBaseUpgradedMax.png")
		],
		turret: null
	}
};
