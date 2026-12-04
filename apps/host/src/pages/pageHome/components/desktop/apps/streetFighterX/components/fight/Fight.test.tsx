import { describe, expect, it } from "vite-plus/test";

import { BACKGROUNDS } from "./Fight.data";
import { getRandomBackground } from "./Fight.utils";

describe("Fight", () => {
	describe("getRandomBackground", () => {
		it("should return a background other than the current one", () => {
			for (const current of BACKGROUNDS) {
				for (let i = 0; i < 50; i++) {
					const background = getRandomBackground(current);

					expect(BACKGROUNDS).toContain(background);
					expect(background).not.toBe(current);
				}
			}
		});
	});
});
