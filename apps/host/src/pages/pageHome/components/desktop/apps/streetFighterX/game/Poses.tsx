import type { AttackName, Fighter, Pose } from "./Game.types";

const STAND: Pose = {
	torso: 172,
	armFrontUpper: 35,
	armFrontLower: 125,
	armBackUpper: 12,
	armBackLower: 112,
	legFrontUpper: 28,
	legFrontLower: -8,
	legBackUpper: -14,
	legBackLower: -40,
};

const CROUCH: Pose = { ...STAND, torso: 162, legFrontUpper: 88, legFrontLower: -8, legBackUpper: 50, legBackLower: -70 };

const JUMP: Pose = { ...STAND, torso: 166, armFrontUpper: 60, armFrontLower: 140, legFrontUpper: 80, legFrontLower: -20, legBackUpper: 35, legBackLower: -65 };

export const POSES = {
	stand: STAND,
	crouch: CROUCH,
	jump: JUMP,
	hit: {
		...STAND,
		torso: 206,
		armFrontUpper: -30,
		armFrontLower: 40,
		armBackUpper: -50,
		armBackLower: 15,
		legFrontUpper: 22,
		legFrontLower: 0,
		legBackUpper: -25,
		legBackLower: -38,
	},
	block: { ...STAND, torso: 182, armFrontUpper: 72, armFrontLower: 168, armBackUpper: 58, armBackLower: 160 },
	down: {
		torso: 270,
		armFrontUpper: -85,
		armFrontLower: -95,
		armBackUpper: -60,
		armBackLower: -80,
		legFrontUpper: 98,
		legFrontLower: 84,
		legBackUpper: 88,
		legBackLower: 92,
	},
	win: {
		torso: 180,
		armFrontUpper: 160,
		armFrontLower: 178,
		armBackUpper: -35,
		armBackLower: 45,
		legFrontUpper: 12,
		legFrontLower: 8,
		legBackUpper: -12,
		legBackLower: -8,
	},
} satisfies Record<string, Pose>;

const ATTACK_POSES: Record<AttackName, { windup: Pose; strike: Pose; rest: Pose }> = {
	standPunch: {
		windup: { ...STAND, torso: 180, armFrontUpper: -30, armFrontLower: 100 },
		strike: {
			...STAND,
			torso: 160,
			armFrontUpper: 88,
			armFrontLower: 91,
			armBackUpper: -15,
			armBackLower: 100,
			legFrontUpper: 36,
			legBackUpper: -28,
			legBackLower: -44,
		},
		rest: STAND,
	},
	standKick: {
		windup: { ...STAND, torso: 186, legFrontUpper: 95, legFrontLower: -20 },
		strike: {
			...STAND,
			torso: 204,
			armFrontUpper: 15,
			armBackUpper: -30,
			armBackLower: 70,
			legFrontUpper: 102,
			legFrontLower: 100,
			legBackUpper: -4,
			legBackLower: -10,
		},
		rest: STAND,
	},
	crouchPunch: {
		windup: { ...CROUCH, armFrontUpper: -30, armFrontLower: 100 },
		strike: { ...CROUCH, torso: 156, armFrontUpper: 88, armFrontLower: 91 },
		rest: CROUCH,
	},
	crouchKick: {
		windup: CROUCH,
		strike: { ...CROUCH, torso: 198, armBackUpper: -40, armBackLower: -10, legFrontUpper: 84, legFrontLower: 80, legBackUpper: 72, legBackLower: -68 },
		rest: CROUCH,
	},
	jumpPunch: {
		windup: { ...JUMP, armFrontUpper: -20, armFrontLower: 110 },
		strike: { ...JUMP, torso: 152, armFrontUpper: 62, armFrontLower: 56 },
		rest: JUMP,
	},
	jumpKick: {
		windup: JUMP,
		strike: { ...JUMP, torso: 182, legFrontUpper: 72, legFrontLower: 66, legBackUpper: 42, legBackLower: -75 },
		rest: JUMP,
	},
};

const getWalkPose = (fighter: Fighter): Pose => {
	const step = Math.sin((fighter.actionTime / 1000) * 11) * 26;

	return { ...STAND, legFrontUpper: 8 + step, legFrontLower: step - 14, legBackUpper: 8 - step, legBackLower: -step - 14 };
};

export const getTargetPose = (fighter: Fighter, startup: number, active: number): Pose => {
	switch (fighter.action) {
		case "attack": {
			const { windup, strike, rest } = ATTACK_POSES[fighter.attack ?? "standPunch"];

			if (fighter.actionTime < startup * 0.6) {
				return windup;
			}

			return fighter.actionTime < startup + active ? strike : rest;
		}
		case "walk":
			return getWalkPose(fighter);
		case "block":
			return fighter.isCrouching ? { ...CROUCH, armFrontUpper: 72, armFrontLower: 168, armBackUpper: 58, armBackLower: 160 } : POSES.block;
		case "stand": {
			const breath = Math.sin(fighter.actionTime / 220) * 3;

			return { ...STAND, torso: STAND.torso + breath, armFrontLower: STAND.armFrontLower + breath * 2, armBackLower: STAND.armBackLower - breath * 2 };
		}
		default:
			return POSES[fighter.action];
	}
};

export const blendPose = (from: Pose, to: Pose, amount: number): Pose => {
	const pose = { ...from };

	for (const key of Object.keys(pose) as (keyof Pose)[]) {
		pose[key] += (to[key] - pose[key]) * amount;
	}

	return pose;
};
