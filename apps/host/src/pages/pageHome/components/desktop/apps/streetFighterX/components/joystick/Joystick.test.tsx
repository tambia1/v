import { describe, expect, it } from "vite-plus/test";

import { getDirection, getStick } from "./Joystick.utils";

describe("Joystick", () => {
	describe("getStick", () => {
		it("should limit the stick to the radius", () => {
			expect(getStick(200, 0, 50, false)).toEqual({ x: 1, y: 0 });
		});

		it("should convert screen movement when the game is rotated", () => {
			const stick = getStick(0, 50, 50, true);

			expect(stick.x).toBeCloseTo(1);
			expect(stick.y).toBeCloseTo(0);
		});
	});

	describe("getDirection", () => {
		it("should ignore small movements", () => {
			expect(getDirection({ x: 0.1, y: 0.1 })).toEqual({ x: 0, y: 0 });
		});

		it("should return straight and diagonal directions", () => {
			expect(getDirection({ x: -1, y: 0.1 })).toEqual({ x: -1, y: 0 });
			expect(getDirection({ x: 0, y: -1 })).toEqual({ x: 0, y: -1 });
			expect(getDirection({ x: 0.7, y: 0.7 })).toEqual({ x: 1, y: 1 });
		});
	});
});
