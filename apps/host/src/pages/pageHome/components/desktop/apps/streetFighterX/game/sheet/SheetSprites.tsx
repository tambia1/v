import { UtilsImage } from "@src/utils/Image";

import ember from "../../assets/ember.json";
import emberImage from "../../assets/ember.png";
import emberAltImage from "../../assets/emberAlt.png";
import type { Fighter, FighterData } from "../Game.types";
import { ATTACKS } from "../Game.utils";
import { getFrame } from "./Sheet.utils";

const PORTRAIT = { x: 72, y: 50, size: 150 };

const images = new Map<string, HTMLImageElement>();

const getImage = ({ isAlt }: FighterData) => {
	const url = isAlt ? emberAltImage : emberImage;
	const image = images.get(url) ?? UtilsImage.getImage(url);

	images.set(url, image);

	return image;
};

export const SheetSprites = {
	drawFighter: (ctx: CanvasRenderingContext2D, fighter: Fighter) => {
		const image = getImage(fighter.data);

		if (!image.complete || image.naturalWidth === 0) {
			return;
		}

		const { frameWidth, frameHeight, columns, originX, originY, scale, animations } = ember;
		const { animation, index } = getFrame(fighter, ATTACKS[fighter.attack ?? "rightPunch"]);
		const frame = animations[animation].start + index;

		ctx.drawImage(
			image,
			(frame % columns) * frameWidth,
			Math.floor(frame / columns) * frameHeight,
			frameWidth,
			frameHeight,
			-originX / scale,
			-originY / scale,
			frameWidth / scale,
			frameHeight / scale,
		);
	},

	drawPortrait: (ctx: CanvasRenderingContext2D, fighter: FighterData, size: number) => {
		const image = getImage(fighter);

		const draw = () => {
			ctx.clearRect(0, 0, size, size);
			ctx.drawImage(image, PORTRAIT.x, PORTRAIT.y, PORTRAIT.size, PORTRAIT.size, 0, 0, size, size);
		};

		if (image.complete) {
			draw();
		} else {
			image.addEventListener("load", draw, { once: true });
		}
	},
};
