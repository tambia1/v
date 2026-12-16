import { FIGHTERS } from "../../game/Fighters.data";
import { COUNTRY_BACKGROUNDS } from "../fight/Fight.data";

const CHUNK_SIZE = 6;

export const getImagesToCache = (): string[][] => {
	const images = [...FIGHTERS.map((fighter) => fighter.image), ...Object.values(COUNTRY_BACKGROUNDS).flat()];
	const result: string[][] = [];

	for (let i = 0; i < images.length; i += CHUNK_SIZE) {
		result.push(images.slice(i, i + CHUNK_SIZE));
	}

	return result;
};
