import type { Attack, AttackButton, AttackName, CpuDecision, Direction, Fighter, FighterData, Level } from "./Game.types";

export const MAX_HEALTH = 100;

const BODY_WIDTH = 20;
const STAND_HEIGHT = 140;
const CROUCH_HEIGHT = 90;
const ATTACK_THICKNESS = 12;
const GUARD_DISTANCE = 70;

export const ATTACKS: Record<AttackName, Attack> = {
	leftPunch: { startup: 60, active: 70, recovery: 90, damage: 4, reach: 76, height: 74, guard: "any", stun: 220, push: 180, isKnockdown: false, advance: 0 },
	rightPunch: { startup: 70, active: 80, recovery: 120, damage: 6, reach: 72, height: 79, guard: "any", stun: 260, push: 230, isKnockdown: false, advance: 0 },
	leftKick: { startup: 110, active: 90, recovery: 180, damage: 8, reach: 78, height: 56, guard: "any", stun: 300, push: 260, isKnockdown: false, advance: 0 },
	rightKick: {
		startup: 130,
		active: 100,
		recovery: 220,
		damage: 10,
		reach: 77,
		height: 84,
		guard: "any",
		stun: 340,
		push: 320,
		isKnockdown: false,
		advance: 0,
	},
	chinPunch: {
		startup: 120,
		active: 120,
		recovery: 290,
		damage: 12,
		reach: 56,
		height: 87,
		guard: "any",
		stun: 420,
		push: 200,
		isKnockdown: false,
		advance: 60,
	},
	leapPunch: {
		startup: 170,
		active: 130,
		recovery: 210,
		damage: 10,
		reach: 80,
		height: 82,
		guard: "any",
		stun: 360,
		push: 340,
		isKnockdown: false,
		advance: 330,
	},
	elbowPunch: {
		startup: 90,
		active: 90,
		recovery: 180,
		damage: 9,
		reach: 57,
		height: 66,
		guard: "any",
		stun: 340,
		push: 260,
		isKnockdown: false,
		advance: 120,
	},
	spinPunch: {
		startup: 270,
		active: 110,
		recovery: 290,
		damage: 14,
		reach: 73,
		height: 80,
		guard: "any",
		stun: 900,
		push: 340,
		isKnockdown: true,
		advance: 60,
	},
	lowKick: {
		startup: 100,
		active: 90,
		recovery: 190,
		damage: 6,
		reach: 72,
		height: 20,
		guard: "crouch",
		stun: 280,
		push: 180,
		isKnockdown: false,
		advance: 30,
	},
	sideKick: {
		startup: 160,
		active: 110,
		recovery: 240,
		damage: 11,
		reach: 85,
		height: 67,
		guard: "any",
		stun: 380,
		push: 460,
		isKnockdown: false,
		advance: 130,
	},
	axeKick: {
		startup: 260,
		active: 130,
		recovery: 270,
		damage: 13,
		reach: 72,
		height: 80,
		guard: "stand",
		stun: 460,
		push: 200,
		isKnockdown: false,
		advance: 70,
	},
	roundKick: {
		startup: 210,
		active: 110,
		recovery: 270,
		damage: 13,
		reach: 78,
		height: 106,
		guard: "any",
		stun: 460,
		push: 380,
		isKnockdown: false,
		advance: 40,
	},
	crouchPunch: { startup: 60, active: 80, recovery: 120, damage: 5, reach: 65, height: 65, guard: "any", stun: 240, push: 210, isKnockdown: false, advance: 0 },
	crouchKick: {
		startup: 130,
		active: 100,
		recovery: 280,
		damage: 9,
		reach: 78,
		height: 12,
		guard: "crouch",
		stun: 900,
		push: 260,
		isKnockdown: true,
		advance: 0,
	},
	jumpPunch: { startup: 60, active: 220, recovery: 0, damage: 8, reach: 56, height: 60, guard: "stand", stun: 320, push: 230, isKnockdown: false, advance: 0 },
	jumpKick: { startup: 90, active: 260, recovery: 0, damage: 10, reach: 73, height: 32, guard: "stand", stun: 340, push: 260, isKnockdown: false, advance: 0 },
};

const FORWARD_ATTACKS: Record<AttackButton, AttackName> = { leftPunch: "leapPunch", rightPunch: "chinPunch", leftKick: "sideKick", rightKick: "lowKick" };
const BACKWARD_ATTACKS: Record<AttackButton, AttackName> = { leftPunch: "spinPunch", rightPunch: "elbowPunch", leftKick: "roundKick", rightKick: "axeKick" };

const LEVELS: Record<Level, { blockChance: number; attackRate: number; timeRate: number; isRetreating: boolean }> = {
	easy: { blockChance: 15, attackRate: 0.6, timeRate: 1.7, isRetreating: false },
	normal: { blockChance: 40, attackRate: 1, timeRate: 1, isRetreating: true },
	hard: { blockChance: 70, attackRate: 1.5, timeRate: 0.6, isRetreating: true },
};

const CPU_ATTACKS: { limit: number; x: -1 | 0 | 1; y: 0 | 1; button: AttackButton }[] = [
	{ limit: 8, x: 0, y: 0, button: "leftPunch" },
	{ limit: 15, x: 0, y: 0, button: "rightPunch" },
	{ limit: 19, x: 0, y: 0, button: "leftKick" },
	{ limit: 23, x: 0, y: 0, button: "rightKick" },
	{ limit: 27, x: 0, y: 1, button: "rightPunch" },
	{ limit: 30, x: 0, y: 1, button: "rightKick" },
	{ limit: 33, x: 1, y: 0, button: "rightPunch" },
	{ limit: 37, x: 1, y: 0, button: "rightKick" },
	{ limit: 40, x: 1, y: 0, button: "leftKick" },
	{ limit: 43, x: -1, y: 0, button: "rightPunch" },
	{ limit: 45, x: -1, y: 0, button: "leftPunch" },
	{ limit: 47, x: -1, y: 0, button: "rightKick" },
	{ limit: 49, x: -1, y: 0, button: "leftKick" },
];

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const createFighter = (data: FighterData, x: number, facing: 1 | -1): Fighter => ({
	data,
	x,
	y: 0,
	vx: 0,
	vy: 0,
	facing,
	action: "stand",
	actionTime: 0,
	isCrouching: false,
	attack: null,
	hasHit: false,
	stun: 0,
	safeTime: 0,
	health: MAX_HEALTH,
	direction: { x: 0, y: 0 },
	button: null,
	buttonTime: 0,
	attackButton: null,
	isHolding: false,
});

export const isOnGround = (fighter: Fighter) => fighter.y === 0 && fighter.vy <= 0;

export const isFree = (fighter: Fighter) => fighter.action === "stand" || fighter.action === "walk" || fighter.action === "crouch";

export const getAttackName = (fighter: Fighter, button: AttackButton): AttackName => {
	const isPunch = button === "leftPunch" || button === "rightPunch";

	if (!isOnGround(fighter)) {
		return isPunch ? "jumpPunch" : "jumpKick";
	}

	if (fighter.direction.y === 1) {
		return isPunch ? "crouchPunch" : "crouchKick";
	}

	if (fighter.direction.x === 0) {
		return button;
	}

	return fighter.direction.x === fighter.facing ? FORWARD_ATTACKS[button] : BACKWARD_ATTACKS[button];
};

export const isHitting = (attacker: Fighter, defender: Fighter) => {
	if (attacker.action !== "attack" || !attacker.attack || attacker.hasHit || defender.action === "down" || defender.safeTime > 0) {
		return false;
	}

	const attack = ATTACKS[attacker.attack];

	if (attacker.actionTime < attack.startup || attacker.actionTime > attack.startup + attack.active) {
		return false;
	}

	const distance = (defender.x - attacker.x) * attacker.facing;
	const height = attacker.y + attack.height;
	const defenderHeight = defender.isCrouching ? CROUCH_HEIGHT : STAND_HEIGHT;

	return (
		distance > -BODY_WIDTH &&
		distance - BODY_WIDTH < attack.reach &&
		height + ATTACK_THICKNESS > defender.y &&
		height - ATTACK_THICKNESS < defender.y + defenderHeight
	);
};

export const isBlocking = (defender: Fighter, attack: Attack) => {
	const canBlock = isOnGround(defender) && (isFree(defender) || defender.action === "block");
	const isHoldingBack = defender.direction.x === -defender.facing;
	const isGuardRight = attack.guard === "any" || (attack.guard === "crouch") === defender.isCrouching;

	return canBlock && isHoldingBack && isGuardRight;
};

export const isGuarding = (fighter: Fighter, rival: Fighter) => {
	if (rival.action !== "attack" || !rival.attack || rival.hasHit || fighter.direction.x !== -fighter.facing || fighter.direction.y === -1) {
		return false;
	}

	const { startup, active, reach } = ATTACKS[rival.attack];

	return rival.actionTime < startup + active && Math.abs(rival.x - fighter.x) < reach + GUARD_DISTANCE;
};

export const getRoundWinner = (healthPlayer: number, healthOpponent: number) => {
	if (healthPlayer === healthOpponent) {
		return null;
	}

	return healthPlayer > healthOpponent ? 0 : 1;
};

const chooseCpuDecision = (cpu: Fighter, rival: Fighter, roll: number, level: Level): CpuDecision => {
	const { blockChance, attackRate, isRetreating } = LEVELS[level];
	const distance = Math.abs(rival.x - cpu.x);
	const forward = cpu.facing;
	const back = -cpu.facing as Direction["x"];

	if (!isOnGround(cpu)) {
		return { direction: { x: forward, y: 0 }, button: distance < 110 ? "rightKick" : null, time: 150 };
	}

	if (rival.action === "attack" && rival.attack && distance < 130 && roll < blockChance) {
		return { direction: { x: back, y: ATTACKS[rival.attack].guard === "crouch" ? 1 : 0 }, button: null, time: 320 };
	}

	if (distance > 190) {
		return { direction: { x: forward, y: roll > 88 ? -1 : 0 }, button: null, time: 250 };
	}

	if (distance > 105) {
		if (roll < 55) {
			return { direction: { x: forward, y: 0 }, button: null, time: 180 };
		}

		if (roll < 70) {
			return { direction: { x: back, y: 0 }, button: null, time: 250 };
		}

		if (roll < 80) {
			return { direction: { x: forward, y: -1 }, button: null, time: 220 };
		}

		return { direction: { x: forward, y: 0 }, button: roll < 90 ? "leftKick" : "leftPunch", time: 480 };
	}

	const attack = CPU_ATTACKS.find(({ limit }) => roll < limit * attackRate);

	if (attack) {
		const x = attack.x === 0 ? 0 : attack.x === 1 ? forward : back;

		return { direction: { x, y: attack.y }, button: attack.button, time: 420 };
	}

	return { direction: { x: isRetreating ? back : 0, y: 0 }, button: null, time: 300 };
};

export const getCpuDecision = (cpu: Fighter, rival: Fighter, roll: number, level: Level): CpuDecision => {
	const decision = chooseCpuDecision(cpu, rival, roll, level);

	return { ...decision, time: decision.time * LEVELS[level].timeRate };
};
