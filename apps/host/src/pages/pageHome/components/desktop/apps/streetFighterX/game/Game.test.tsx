import { describe, expect, it } from "vite-plus/test";

import { FIGHTERS } from "./Fighters.data";
import type { AttackName } from "./Game.types";
import { ATTACKS, createFighter, getAttackName, getCpuDecision, getRoundWinner, isBlocking, isHitting } from "./Game.utils";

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
			const near = createFight(60, "standPunch");
			const far = createFight(200, "standPunch");

			expect(isHitting(near.attacker, near.defender)).toBe(true);
			expect(isHitting(far.attacker, far.defender)).toBe(false);
		});

		it("should not hit during startup or twice with the same attack", () => {
			const { attacker, defender } = createFight(60, "standKick");

			attacker.actionTime = 0;
			expect(isHitting(attacker, defender)).toBe(false);

			attacker.actionTime = ATTACKS.standKick.startup;
			attacker.hasHit = true;
			expect(isHitting(attacker, defender)).toBe(false);
		});

		it("should miss a crouching fighter with a standing punch and a jumping one with a low kick", () => {
			const punch = createFight(60, "standPunch");
			const kick = createFight(60, "crouchKick");

			punch.defender.isCrouching = true;
			kick.defender.y = 80;

			expect(isHitting(punch.attacker, punch.defender)).toBe(false);
			expect(isHitting(kick.attacker, kick.defender)).toBe(false);
		});
	});

	describe("isBlocking", () => {
		it("should block only when holding away from the attacker", () => {
			const { defender } = createFight(60, "standPunch");

			expect(isBlocking(defender, ATTACKS.standPunch)).toBe(false);

			defender.direction = { x: 1, y: 0 };
			expect(isBlocking(defender, ATTACKS.standPunch)).toBe(true);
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

	describe("getAttackName", () => {
		it("should depend on the position of the fighter", () => {
			const fighter = createFighter(FIGHTERS[0], 100, 1);

			expect(getAttackName(fighter, "punch")).toBe("standPunch");

			fighter.direction = { x: 0, y: 1 };
			expect(getAttackName(fighter, "kick")).toBe("crouchKick");

			fighter.y = 50;
			expect(getAttackName(fighter, "kick")).toBe("jumpKick");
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

			expect(getCpuDecision(defender, attacker, 10).direction).toEqual({ x: -1, y: 0 });

			defender.x = 160;
			expect(getCpuDecision(defender, attacker, 10).direction).toEqual({ x: 1, y: 1 });
		});
	});
});
