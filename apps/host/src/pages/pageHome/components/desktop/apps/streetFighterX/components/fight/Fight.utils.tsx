import { getRandomNumber } from "@src/utils/Random";

import { BACKGROUNDS } from "./Fight.data";

export const getRandomBackground = (current?: string) => {
	const backgrounds = BACKGROUNDS.filter((background) => background !== current);

	return backgrounds[getRandomNumber(0, backgrounds.length - 1)];
};
