import { describe, expect, it } from "vite-plus/test";

import { FIGHTERS } from "../Fighters.data";
import type { AttackName, Fighter } from "../Game.types";
import { ATTACKS, createFighter } from "../Game.utils";
import { KARATE_FRAMES } from "./KarateFrames.data";
import { HEADS } from "./KarateHead.data";
import { bendLimb, drawKarateFrame, FRAME_HEIGHT, FRAME_ORIGIN, FRAME_WIDTH } from "./KarateSprite";
import { getFrame } from "./PixelFrames.utils";

const createAction = (action: Fighter["action"], changes: Partial<Fighter> = {}) => ({ ...createFighter(FIGHTERS[0], 100, 1), action, ...changes });

describe("Pixel", () => {
	describe("getFrame", () => {
		it("should show the strike only while the attack can hit", () => {
			for (const name of Object.keys(ATTACKS) as AttackName[]) {
				const attack = ATTACKS[name];
				const getIndex = (actionTime: number) => getFrame(createAction("attack", { attack: name, actionTime }), attack).index;

				expect(getIndex(0)).toBe(0);
				expect(getIndex(attack.startup - 1)).toBe(1);
				expect(getIndex(attack.startup)).toBe(2);
				expect(getIndex(attack.startup + attack.active - 1)).toBe(3);
				expect(getIndex(attack.startup + attack.active + 1)).toBeGreaterThan(3);
			}
		});

		it("should always return an existing frame", () => {
			const actions: Fighter["action"][] = ["stand", "walk", "crouch", "jump", "attack", "hit", "block", "down", "win"];

			for (const action of actions) {
				for (let actionTime = 0; actionTime < 3000; actionTime += 7) {
					const fighter = createAction(action, { actionTime, attack: "standKick", stun: 900, vy: 700 - actionTime, vx: actionTime % 2 ? 100 : -100 });
					const { animation, index } = getFrame(fighter, ATTACKS.standKick);

					expect(KARATE_FRAMES[animation][index]).toBeDefined();
				}
			}
		});

		it("should get up after a knockdown but stay down after a knockout", () => {
			expect(getFrame(createAction("down", { actionTime: 850, stun: 900 }), ATTACKS.standKick).index).toBe(5);
			expect(getFrame(createAction("down", { actionTime: 850, stun: 900, health: 0 }), ATTACKS.standKick).index).toBe(3);
		});
	});

	describe("bendLimb", () => {
		it("should reach a near target and stop at full length for a far one", () => {
			const near = bendLimb({ x: 0, y: 0 }, { x: 10, y: 10 }, 15, 15, 1);
			const far = bendLimb({ x: 0, y: 0 }, { x: 100, y: 0 }, 15, 15, 1);

			expect(near.end.x).toBeCloseTo(10);
			expect(near.end.y).toBeCloseTo(10);
			expect(far.end.x).toBeCloseTo(29.8);
		});
	});

	describe("drawKarateFrame", () => {
		it("should keep every frame inside the canvas and above the floor", () => {
			for (const pose of Object.values(KARATE_FRAMES).flat()) {
				const canvas = drawKarateFrame(FIGHTERS[0], pose);

				for (let x = 0; x < FRAME_WIDTH; x++) {
					expect(canvas.get(x, 0) + canvas.get(x, FRAME_ORIGIN.y + 4)).toBe(0);
				}

				for (let y = 0; y < FRAME_HEIGHT; y++) {
					expect(canvas.get(0, y) + canvas.get(FRAME_WIDTH - 1, y)).toBe(0);
				}
			}
		});
	});

	describe("HEADS", () => {
		it("should have rows of the same length", () => {
			for (const rows of Object.values(HEADS)) {
				expect(new Set(rows.map((row) => row.length)).size).toBe(1);
			}
		});
	});
});
