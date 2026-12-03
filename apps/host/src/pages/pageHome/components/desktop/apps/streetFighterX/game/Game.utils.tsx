import type { Attack, AttackButton, AttackName, CpuDecision, Direction, Fighter, FighterData } from "./Game.types";
import { POSES } from "./Poses";

export const MAX_HEALTH = 100;

const BODY_WIDTH = 20;
const STAND_HEIGHT = 140;
const CROUCH_HEIGHT = 100;
const ATTACK_THICKNESS = 12;

export const ATTACKS: Record<AttackName, Attack> = {
	standPunch: { startup: 70, active: 80, recovery: 120, damage: 6, reach: 74, height: 112, guard: "any", stun: 260, push: 230, isKnockdown: false },
	standKick: { startup: 130, active: 100, recovery: 220, damage: 10, reach: 88, height: 92, guard: "any", stun: 340, push: 320, isKnockdown: false },
	crouchPunch: { startup: 60, active: 80, recovery: 120, damage: 5, reach: 70, height: 80, guard: "any", stun: 240, push: 210, isKnockdown: false },
	crouchKick: { startup: 130, active: 100, recovery: 280, damage: 9, reach: 88, height: 14, guard: "crouch", stun: 900, push: 260, isKnockdown: true },
	jumpPunch: { startup: 60, active: 220, recovery: 0, damage: 8, reach: 60, height: 60, guard: "stand", stun: 320, push: 230, isKnockdown: false },
	jumpKick: { startup: 90, active: 260, recovery: 0, damage: 10, reach: 76, height: 30, guard: "stand", stun: 340, push: 260, isKnockdown: false },
};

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
	pose: { ...POSES.stand },
});

export const isOnGround = (fighter: Fighter) => fighter.y === 0 && fighter.vy <= 0;

export const isFree = (fighter: Fighter) => fighter.action === "stand" || fighter.action === "walk" || fighter.action === "crouch";

export const getAttackName = (fighter: Fighter, button: AttackButton): AttackName => {
	if (!isOnGround(fighter)) {
		return button === "punch" ? "jumpPunch" : "jumpKick";
	}

	if (fighter.direction.y === 1) {
		return button === "punch" ? "crouchPunch" : "crouchKick";
	}

	return button === "punch" ? "standPunch" : "standKick";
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

export const getRoundWinner = (healthPlayer: number, healthOpponent: number) => {
	if (healthPlayer === healthOpponent) {
		return null;
	}

	return healthPlayer > healthOpponent ? 0 : 1;
};

export const getCpuDecision = (cpu: Fighter, rival: Fighter, roll: number): CpuDecision => {
	const distance = Math.abs(rival.x - cpu.x);
	const forward = cpu.facing;
	const back = -cpu.facing as Direction["x"];

	if (!isOnGround(cpu)) {
		return { direction: { x: forward, y: 0 }, button: distance < 110 ? "kick" : null, time: 150 };
	}

	if (rival.action === "attack" && rival.attack && distance < 130 && roll < 40) {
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

		return { direction: { x: forward, y: roll < 82 ? -1 : 0 }, button: roll < 82 ? null : "kick", time: 220 };
	}

	if (roll < 22) {
		return { direction: { x: 0, y: 0 }, button: "punch", time: 300 };
	}

	if (roll < 34) {
		return { direction: { x: 0, y: 0 }, button: "kick", time: 420 };
	}

	if (roll < 48) {
		return { direction: { x: 0, y: 1 }, button: roll < 42 ? "punch" : "kick", time: 420 };
	}

	return { direction: { x: back, y: 0 }, button: null, time: 300 };
};
