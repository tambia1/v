import { getRandomNumber } from "@src/utils/Random";

import type { Country } from "../../game/Game.types";
import { BACKGROUNDS, COUNTRY_BACKGROUNDS } from "./Fight.data";

export const getRandomBackground = (country: Country, current?: string) => {
	const all = COUNTRY_BACKGROUNDS[country] ?? BACKGROUNDS;
	const others = all.filter((background) => background !== current);
	const backgrounds = others.length > 0 ? others : all;

	return backgrounds[getRandomNumber(0, backgrounds.length - 1)];
};
