import { describe, expect, it } from "vite-plus/test";

import { FIGHTERS } from "./Fighters.data";
import type { AttackName, CpuDecision, Level } from "./Game.types";
import { ATTACKS, createFighter, getAttackName, getCpuDecision, getRoundWinner, isBlocking, isGuarding, isHitting } from "./Game.utils";

const createFight = (distance: number, attack: AttackName) => {
	const attacker = createFighter(FIGHTERS[0], 100, 1);
	const defender = createFighter(FIGHTERS[1], 100 + distance, -1);

	attacker.action = "attack";
	attacker.attack = attack;
	attacker.actionTime = ATTACKS[attack].startup;

	return { attacker, defender };
};

describe("StreetFighterX", () => {
	describe("isHitting", () => {
		it("should hit only in range", () => {
			const near = createFight(60, "rightPunch");
			const far = createFight(200, "rightPunch");

			expect(isHitting(near.attacker, near.defender)).toBe(true);
			expect(isHitting(far.attacker, far.defender)).toBe(false);
		});

		it("should not hit during startup or twice with the same attack", () => {
			const { attacker, defender } = createFight(60, "rightKick");

			attacker.actionTime = 0;
			expect(isHitting(attacker, defender)).toBe(false);

			attacker.actionTime = ATTACKS.rightKick.startup;
			attacker.hasHit = true;
			expect(isHitting(attacker, defender)).toBe(false);
		});

		it("should miss a crouching fighter with a round kick and a jumping one with a low kick", () => {
			const round = createFight(60, "roundKick");
			const kick = createFight(60, "crouchKick");

			round.defender.isCrouching = true;
			kick.defender.y = 80;

			expect(isHitting(round.attacker, round.defender)).toBe(false);
			expect(isHitting(kick.attacker, kick.defender)).toBe(false);
		});
	});

	describe("isBlocking", () => {
		it("should block only when holding away from the attacker", () => {
			const { defender } = createFight(60, "rightPunch");

			expect(isBlocking(defender, ATTACKS.rightPunch)).toBe(false);

			defender.direction = { x: 1, y: 0 };
			expect(isBlocking(defender, ATTACKS.rightPunch)).toBe(true);
		});

		it("should block low attacks crouching and jump attacks standing", () => {
			const { defender } = createFight(60, "crouchKick");

			defender.direction = { x: 1, y: 0 };
			expect(isBlocking(defender, ATTACKS.crouchKick)).toBe(false);
			expect(isBlocking(defender, ATTACKS.jumpKick)).toBe(true);

			defender.isCrouching = true;
			expect(isBlocking(defender, ATTACKS.crouchKick)).toBe(true);
			expect(isBlocking(defender, ATTACKS.jumpKick)).toBe(false);
		});
	});

	describe("isGuarding", () => {
		it("should raise the guard only when holding back from a near attack", () => {
			const near = createFight(90, "rightPunch");
			const far = createFight(300, "rightPunch");

			expect(isGuarding(near.defender, near.attacker)).toBe(false);

			near.defender.direction = { x: 1, y: 0 };
			far.defender.direction = { x: 1, y: 0 };
			expect(isGuarding(near.defender, near.attacker)).toBe(true);
			expect(isGuarding(far.defender, far.attacker)).toBe(false);

			near.attacker.action = "stand";
			expect(isGuarding(near.defender, near.attacker)).toBe(false);
		});
	});

	describe("getAttackName", () => {
		it("should depend on the position of the fighter", () => {
			const fighter = createFighter(FIGHTERS[0], 100, 1);

			expect(getAttackName(fighter, "leftPunch")).toBe("leftPunch");

			fighter.direction = { x: 0, y: 1 };
			expect(getAttackName(fighter, "rightKick")).toBe("crouchKick");

			fighter.y = 50;
			expect(getAttackName(fighter, "rightKick")).toBe("jumpKick");
		});

		it("should depend on moving forward or backward, on both sides", () => {
			for (const facing of [1, -1] as const) {
				const fighter = createFighter(FIGHTERS[0], 100, facing);

				fighter.direction = { x: facing, y: 0 };
				expect(getAttackName(fighter, "rightKick")).toBe("lowKick");
				expect(getAttackName(fighter, "leftKick")).toBe("sideKick");
				expect(getAttackName(fighter, "rightPunch")).toBe("chinPunch");
				expect(getAttackName(fighter, "leftPunch")).toBe("leapPunch");

				fighter.direction = { x: facing === 1 ? -1 : 1, y: 0 };
				expect(getAttackName(fighter, "rightKick")).toBe("axeKick");
				expect(getAttackName(fighter, "leftKick")).toBe("roundKick");
				expect(getAttackName(fighter, "rightPunch")).toBe("elbowPunch");
				expect(getAttackName(fighter, "leftPunch")).toBe("spinPunch");
			}
		});
	});

	describe("getRoundWinner", () => {
		it("should return the fighter with more health, or nobody on a draw", () => {
			expect(getRoundWinner(50, 0)).toBe(0);
			expect(getRoundWinner(10, 20)).toBe(1);
			expect(getRoundWinner(0, 0)).toBe(null);
		});
	});

	describe("getCpuDecision", () => {
		it("should approach from far and block an attack from near", () => {
			const { attacker, defender } = createFight(300, "crouchKick");

			expect(getCpuDecision(defender, attacker, 10, "normal").direction).toEqual({ x: -1, y: 0 });

			defender.x = 160;
			expect(getCpuDecision(defender, attacker, 10, "normal").direction).toEqual({ x: 1, y: 1 });
		});

		it("should block and attack more, and decide faster, on harder levels", () => {
			const { attacker, defender } = createFight(60, "crouchKick");
			const rolls = Array.from({ length: 100 }, (_, roll) => roll);
			const count = (level: Level, isMatching: (decision: CpuDecision) => boolean) =>
				rolls.filter((roll) => isMatching(getCpuDecision(defender, attacker, roll, level))).length;
			const getBlocks = (level: Level) => count(level, ({ button, direction }) => !button && direction.y === 1);
			const getAttacks = (level: Level) => count(level, ({ button }) => button !== null);

			expect([getBlocks("easy"), getBlocks("normal"), getBlocks("hard")]).toEqual([15, 40, 70]);

			attacker.action = "stand";
			expect(getAttacks("easy")).toBeLessThan(getAttacks("normal"));
			expect(getAttacks("normal")).toBeLessThan(getAttacks("hard"));
			expect(getCpuDecision(defender, attacker, 99, "easy").time).toBeGreaterThan(getCpuDecision(defender, attacker, 99, "normal").time);
			expect(getCpuDecision(defender, attacker, 99, "normal").time).toBeGreaterThan(getCpuDecision(defender, attacker, 99, "hard").time);
		});
	});
});
