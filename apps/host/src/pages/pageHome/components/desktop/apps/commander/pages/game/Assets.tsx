import { UtilsImage } from "@src/utils/Image";

import explosionBig from "../../assets/effects/explosionBig.webp";
import explosionSmall from "../../assets/effects/explosionSmall.webp";
import type { EraType, NationType, TerrainType } from "./Game.types";

const armies = import.meta.glob<string>("../../assets/armies/*.webp", { eager: true, import: "default" });
const buildings = import.meta.glob<string>("../../assets/buildings/*.webp", { eager: true, import: "default" });
const maps = import.meta.glob<string>("../../assets/maps/*.webp", { eager: true, import: "default" });
const terrains = import.meta.glob<string>("../../assets/terrains/*.webp", { eager: true, import: "default" });
const directions = import.meta.glob<string>("../../assets/directions/*.webp", { eager: true, import: "default" });
const animations = import.meta.glob<string>("../../assets/animations/*.webp", { eager: true, import: "default" });

export const ALL_IMAGES = [
	...Object.values(armies),
	...Object.values(buildings),
	...Object.values(maps),
	...Object.values(terrains),
	...Object.values(directions),
	...Object.values(animations),
	explosionBig,
	explosionSmall,
];

export const ARMY_FRAME = 96;
export const BUILDING_FRAME = 160;

export const getArmyUrl = (era: EraType, nation: NationType) => armies[`../../assets/armies/${era}-${nation}.webp`];

export const getBuildingsUrl = (era: EraType) => buildings[`../../assets/buildings/${era}.webp`];

export const getMapUrl = (era: EraType, terrain: TerrainType) =>
	terrain === "farmland" ? maps[`../../assets/maps/${era}.webp`] : terrains[`../../assets/terrains/${terrain}.webp`];

export const loadImages = (era: EraType, nations: NationType[], terrain: TerrainType) => ({
	map: UtilsImage.getImage(getMapUrl(era, terrain)),
	buildings: UtilsImage.getImage(getBuildingsUrl(era)),
	armies: nations.map((nation) => UtilsImage.getImage(getArmyUrl(era, nation))),
	directions: nations.map((nation) => {
		const url = directions[`../../assets/directions/${era}-${nation}.webp`];
		return url ? UtilsImage.getImage(url) : null;
	}),
	animations: nations.map((nation) => {
		const url = animations[`../../assets/animations/${era}-${nation}.webp`];
		return url ? UtilsImage.getImage(url) : null;
	}),
	explosionBig: UtilsImage.getImage(explosionBig),
	explosionSmall: UtilsImage.getImage(explosionSmall),
});

export type Images = ReturnType<typeof loadImages>;
