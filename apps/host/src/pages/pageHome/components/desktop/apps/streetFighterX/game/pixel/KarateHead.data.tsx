import type { Face } from "./Pixel.types";

const HAIR = [
	".........OO...OO......",
	"....OO..OybO.OybO.....",
	"...OyyOOyybyOybbyO....",
	"..OhyyyyyybbyyybyyOO..",
	"..OhhyyyyybbyyyyyyyyO.",
	".OhhhhyyyyyyyyyyhyyhO.",
	".OHhhhhhyyyyhyyhhhhO..",
	".OHHHhhhhhyhhhyhHhO...",
	"..OHHHhHhHHhHHsHHslO..",
	"..OUUHHHHHHsHssssllO..",
];

const FACES: Record<Face, string[]> = {
	calm: [
		"..OUUUUSHSBBBsslBBO...",
		"..OUUSSSSsWWEsslWEO...",
		"...OSssSsssWEssslEO...",
		"...OSsSSsssssssslslO..",
		"...OSSsSssssssssSlllO.",
		"....OSSSssssssssSSSO..",
		"....OSSSsssssssssO....",
		".....OSSsssSmmmmsO....",
		".....OSSSsssssslsO....",
		"......OSSSssssslO.....",
		".......OOSSSSSOO......",
		".........OOOOO........",
	],
	shout: [
		"..OUUUUSHSBBssslBBO...",
		"..OUUSSSSsBBBsslBEO...",
		"...OSssSsssWEssslEO...",
		"...OSsSSsssssssslslO..",
		"...OSSsSssssssssSlllO.",
		"....OSSSsssSssssSSSO..",
		"....OSSSsssWWWWWsO....",
		".....OSSssmmmmmmsO....",
		".....OSSSsmmmmmmsO....",
		"......OSSSsSSSssO.....",
		".......OSSSsssslO.....",
		"........OOOOOOO.......",
	],
	hurt: [
		"..OUUUUSHSBssssslBO...",
		"..OUUSSSSssBBsslBsO...",
		"...OSssSssBBBsslBBO...",
		"...OSsSSsssssssslslO..",
		"...OSSsSssssssssSlllO.",
		"....OSSSssssssssSSSO..",
		"....OSSSsssSmmmmsO....",
		".....OSSsssmWWWmsO....",
		".....OSSSssmmmmmsO....",
		"......OSSSssssssO.....",
		".......OOSSSSSOO......",
		".........OOOOO........",
	],
};

export const HEAD_PIVOT = { x: 10, y: 20 };

export const HEADS: Record<Face, string[]> = {
	calm: [...HAIR, ...FACES.calm],
	shout: [...HAIR, ...FACES.shout],
	hurt: [...HAIR, ...FACES.hurt],
};
