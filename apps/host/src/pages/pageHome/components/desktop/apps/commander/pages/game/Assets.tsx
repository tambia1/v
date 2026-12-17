import { UtilsImage } from "@src/utils/Image";

import explosionBig from "../../assets/effects/explosionBig.webp";
import explosionSmall from "../../assets/effects/explosionSmall.webp";
import type { EraType, NationType } from "./Game.types";

const armies = import.meta.glob<string>("../../assets/armies/*.webp", { eager: true, import: "default" });
const buildings = import.meta.glob<string>("../../assets/buildings/*.webp", { eager: true, import: "default" });
const maps = import.meta.glob<string>("../../assets/maps/*.webp", { eager: true, import: "default" });

export const ARMY_FRAME = 96;
export const BUILDING_FRAME = 160;

export const getArmyUrl = (era: EraType, nation: NationType) => armies[`../../assets/armies/${era}-${nation}.webp`];

export const getBuildingsUrl = (era: EraType) => buildings[`../../assets/buildings/${era}.webp`];

export const getMapUrl = (era: EraType) => maps[`../../assets/maps/${era}.webp`];

export const loadImages = (era: EraType, nations: NationType[]) => ({
	map: UtilsImage.getImage(getMapUrl(era)),
	buildings: UtilsImage.getImage(getBuildingsUrl(era)),
	armies: nations.map((nation) => UtilsImage.getImage(getArmyUrl(era, nation))),
	explosionBig: UtilsImage.getImage(explosionBig),
	explosionSmall: UtilsImage.getImage(explosionSmall),
});

export type Images = ReturnType<typeof loadImages>;
