import { describe, expect, it } from "vite-plus/test";

import sheet from "../assets/fighters/fighter.json";
import { FIGHTERS } from "./Fighters.data";
import type { AttackName, Fighter } from "./Game.types";
import { ATTACKS, createFighter } from "./Game.utils";
import { getFrame } from "./Sprites.utils";

const createAction = (action: Fighter["action"], changes: Partial<Fighter> = {}) => ({ ...createFighter(FIGHTERS[0], 100, 1), action, ...changes });

describe("Sprites", () => {
	describe("getFrame", () => {
		it("should show the strike only while the attack can hit", () => {
			for (const name of Object.keys(ATTACKS) as AttackName[]) {
				const attack = ATTACKS[name];
				const getIndex = (actionTime: number) => getFrame(createAction("attack", { attack: name, actionTime }), attack).index;

				expect(getIndex(0)).toBe(0);
				expect(getIndex(attack.startup - 1)).toBe(0);
				expect(getIndex(attack.startup)).toBe(1);
				expect(getIndex(attack.startup + attack.active - 1)).toBe(1);
				expect(getIndex(attack.startup + attack.active + 1)).toBe(2);
			}
		});

		it("should keep the strike frame while the button is held", () => {
			for (const name of Object.keys(ATTACKS) as AttackName[]) {
				const attack = ATTACKS[name];
				const getIndex = (actionTime: number) => getFrame(createAction("attack", { attack: name, actionTime, isHolding: true }), attack).index;

				expect(getIndex(0)).toBe(0);
				expect(getIndex(attack.startup)).toBe(1);
				expect(getIndex(attack.startup + attack.active + attack.recovery + 1000)).toBe(1);
			}
		});

		it("should always return an existing frame", () => {
			const actions: Fighter["action"][] = ["stand", "walk", "crouch", "jump", "hit", "block", "down", "win"];
			const attacks = Object.keys(ATTACKS) as AttackName[];

			for (const [action, attack] of [...actions.map((name) => [name, null] as const), ...attacks.map((name) => ["attack", name] as const)]) {
				for (let actionTime = 0; actionTime < 3000; actionTime += 7) {
					const fighter = createAction(action, { actionTime, attack, stun: 900, vy: 750 - actionTime, vx: actionTime % 2 ? 100 : -100 });
					const { animation, index } = getFrame(fighter, ATTACKS[attack ?? "rightPunch"]);

					expect(index).toBeGreaterThanOrEqual(0);
					expect(index).toBeLessThan(sheet.animations[animation].count);
				}
			}
		});

		it("should get up after a knockdown but stay down after a knockout", () => {
			expect(getFrame(createAction("down", { actionTime: 850, stun: 900 }), ATTACKS.rightKick).animation).toBe("getUp");
			expect(getFrame(createAction("down", { actionTime: 850, stun: 900, health: 0 }), ATTACKS.rightKick).animation).toBe("down");
		});
	});
});
