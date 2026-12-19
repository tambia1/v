import { UtilsImage } from "@src/utils/Image";

import explosionBig from "../../assets/effects/explosionBig.webp";
import explosionSmall from "../../assets/effects/explosionSmall.webp";
import type { BiomeType, EraType, NationType } from "./Game.types";

const armies = import.meta.glob<string>("../../assets/armies/*.webp", { eager: true, import: "default" });
const buildings = import.meta.glob<string>("../../assets/buildings/*.webp", { eager: true, import: "default" });
const buildingAnimations = import.meta.glob<string>("../../assets/buildingAnimations/*.webp", { eager: true, import: "default" });
const tiles = import.meta.glob<string>("../../assets/tiles/*.webp", { eager: true, import: "default" });
const directions = import.meta.glob<string>("../../assets/directions/*.webp", { eager: true, import: "default" });
const animations = import.meta.glob<string>("../../assets/animations/*.webp", { eager: true, import: "default" });

export const ALL_IMAGES = [
	...Object.values(armies),
	...Object.values(buildings),
	...Object.values(buildingAnimations),
	...Object.values(tiles),
	...Object.values(directions),
	...Object.values(animations),
	explosionBig,
	explosionSmall,
];

export const ARMY_FRAME = 96;
export const BUILDING_FRAME = 160;
export const BUILDING_FRAMES = 16;
export const FLAG_FRAME = 72;

export const getArmyUrl = (era: EraType, nation: NationType) => armies[`../../assets/armies/${era}-${nation}.webp`];

export const getBuildingsUrl = (era: EraType) => buildings[`../../assets/buildings/${era}.webp`];

const getOptionalImage = (url: string | undefined) => (url ? UtilsImage.getImage(url) : null);

export const loadImages = (era: EraType, nations: NationType[], biome: BiomeType) => ({
	buildingAnimations: getOptionalImage(buildingAnimations[`../../assets/buildingAnimations/${era}.webp`]),
	flags: getOptionalImage(buildingAnimations[`../../assets/buildingAnimations/${era}-flags.webp`]),
	ground: UtilsImage.getImage(tiles[`../../assets/tiles/${biome}-ground.webp`]),
	props: UtilsImage.getImage(tiles[`../../assets/tiles/${biome}-props.webp`]),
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
