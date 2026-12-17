import worldMap from "../../assets/menu/world.webp";
import { ALL_IMAGES } from "../../pages/game/Assets";

const CHUNK_SIZE = 6;

export const getImagesToCache = (): string[][] => {
	const images = [worldMap, ...ALL_IMAGES];
	const result: string[][] = [];

	for (let i = 0; i < images.length; i += CHUNK_SIZE) {
		result.push(images.slice(i, i + CHUNK_SIZE));
	}

	return result;
};
