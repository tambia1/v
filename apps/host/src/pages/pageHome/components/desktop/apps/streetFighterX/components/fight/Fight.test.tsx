import { describe, expect, it } from "vite-plus/test";

import { BACKGROUNDS, COUNTRY_BACKGROUNDS } from "./Fight.data";
import { getRandomBackground } from "./Fight.utils";

describe("Fight", () => {
	describe("getRandomBackground", () => {
		it("should return a background other than the current one", () => {
			for (const current of BACKGROUNDS) {
				for (let i = 0; i < 50; i++) {
					const background = getRandomBackground("morocco", current);

					expect(BACKGROUNDS).toContain(background);
					expect(background).not.toBe(current);
				}
			}
		});

		it("should use the backgrounds of the opponent's country", () => {
			for (let i = 0; i < 50; i++) {
				expect(COUNTRY_BACKGROUNDS.japan).toContain(getRandomBackground("japan"));
				expect(getRandomBackground("japan", COUNTRY_BACKGROUNDS.japan?.[0])).toBe(COUNTRY_BACKGROUNDS.japan?.[1]);
			}
		});

		it("should keep the only background of a country", () => {
			expect(getRandomBackground("russia", COUNTRY_BACKGROUNDS.russia?.[0])).toBe(COUNTRY_BACKGROUNDS.russia?.[0]);
		});
	});
});
