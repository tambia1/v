import sheet from "../assets/fighters/fighter.json";
import type { Fighter, Spark } from "./Game.types";
import { ATTACKS } from "./Game.utils";
import { getFrame } from "./Sprites.utils";

export const SPARK_TIME = 220;

export const Sprites = {
	drawShadow: (ctx: CanvasRenderingContext2D, fighter: Fighter, ground: number) => {
		ctx.fillStyle = "#00000055";
		ctx.beginPath();
		ctx.ellipse(fighter.x, ground, Math.max(38 - fighter.y * 0.12, 18), 7, 0, 0, Math.PI * 2);
		ctx.fill();
	},

	drawFighter: (ctx: CanvasRenderingContext2D, fighter: Fighter, image: HTMLImageElement, ground: number) => {
		if (!image.complete || image.naturalWidth === 0) {
			return;
		}

		const { frameWidth, frameHeight, columns, originX, originY, scale, animations } = sheet;
		const { animation, index } = getFrame(fighter, ATTACKS[fighter.attack ?? "rightPunch"]);
		const frame = animations[animation].start + index;
		const x = (frame % columns) * frameWidth;
		const y = Math.floor(frame / columns) * frameHeight;

		ctx.save();
		ctx.translate(fighter.x, ground - fighter.y);
		ctx.scale(fighter.facing / scale, 1 / scale);
		ctx.drawImage(image, x, y, frameWidth, frameHeight, -originX, -originY, frameWidth, frameHeight);
		ctx.restore();
	},

	drawSpark: (ctx: CanvasRenderingContext2D, spark: Spark) => {
		const progress = spark.time / SPARK_TIME;
		const radius = 10 + progress * 22;

		ctx.save();
		ctx.translate(spark.x, spark.y);
		ctx.globalAlpha = 1 - progress;
		ctx.fillStyle = spark.isBlocked ? "#9bdcff" : "#ffe066";
		ctx.beginPath();

		for (let i = 0; i < 16; i++) {
			const distance = i % 2 === 0 ? radius : radius * 0.4;
			const angle = (i * Math.PI) / 8;

			ctx.lineTo(Math.cos(angle) * distance, Math.sin(angle) * distance);
		}

		ctx.closePath();
		ctx.fill();
		ctx.restore();
	},
};
