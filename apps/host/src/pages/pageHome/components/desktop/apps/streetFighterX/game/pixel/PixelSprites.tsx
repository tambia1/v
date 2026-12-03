import type { Fighter, FighterData } from "../Game.types";
import { ATTACKS } from "../Game.utils";
import { KARATE_FRAMES } from "./KarateFrames.data";
import { drawKarateFrame, FRAME_HEIGHT, FRAME_ORIGIN, FRAME_WIDTH } from "./KarateSprite";
import type { AnimationName, KaratePose } from "./Pixel.types";
import { getFrame } from "./PixelFrames.utils";

type Sheet = Record<AnimationName, HTMLCanvasElement[]>;

const PIXEL_SIZE = 1.65;
const PORTRAIT = { x: 63, y: 17, size: 53 };

const sheets = new WeakMap<FighterData, Sheet>();

const createFrame = (data: FighterData, pose: KaratePose) => {
	const canvas = document.createElement("canvas");
	canvas.width = FRAME_WIDTH;
	canvas.height = FRAME_HEIGHT;

	const ctx = canvas.getContext("2d");

	if (ctx) {
		const image = ctx.createImageData(FRAME_WIDTH, FRAME_HEIGHT);

		drawKarateFrame(data, pose).pixels.forEach((color, i) => {
			if (color !== 0) {
				image.data.set([color >> 16, (color >> 8) & 255, color & 255, 255], i * 4);
			}
		});
		ctx.putImageData(image, 0, 0);
	}

	return canvas;
};

const getSheet = (data: FighterData) => {
	const oldSheet = sheets.get(data);

	if (oldSheet) {
		return oldSheet;
	}

	const entries = Object.entries(KARATE_FRAMES).map(([name, poses]) => [name, poses.map((pose) => createFrame(data, pose))]);
	const sheet = Object.fromEntries(entries) as Sheet;

	sheets.set(data, sheet);

	return sheet;
};

export const PixelSprites = {
	prepare: (data: FighterData) => {
		getSheet(data);
	},

	drawFighter: (ctx: CanvasRenderingContext2D, fighter: Fighter) => {
		const { animation, index } = getFrame(fighter, ATTACKS[fighter.attack ?? "standPunch"]);

		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(
			getSheet(fighter.data)[animation][index],
			-FRAME_ORIGIN.x * PIXEL_SIZE,
			-FRAME_ORIGIN.y * PIXEL_SIZE,
			FRAME_WIDTH * PIXEL_SIZE,
			FRAME_HEIGHT * PIXEL_SIZE,
		);
	},

	drawPortrait: (ctx: CanvasRenderingContext2D, data: FighterData, size: number) => {
		ctx.clearRect(0, 0, size, size);
		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(createFrame(data, KARATE_FRAMES.idle[0]), PORTRAIT.x, PORTRAIT.y, PORTRAIT.size, PORTRAIT.size, 0, 0, size, size);
	},
};
