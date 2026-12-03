import type { Fighter, FighterData, Pose, Spark } from "./Game.types";
import { PixelSprites } from "./pixel/PixelSprites";
import { POSES } from "./Poses";

type Point = { x: number; y: number };

const OUTLINE = "#1a1423";
const SHADE = "#00000044";

const TORSO = 48;
const THIGH = 36;
const SHIN = 38;
const UPPER_ARM = 25;
const FOREARM = 25;
const HEAD = 14;
const FOOT = 6;

export const SPARK_TIME = 220;

const getPoint = (from: Point, angle: number, length: number): Point => {
	const radians = (angle * Math.PI) / 180;

	return { x: from.x + Math.sin(radians) * length, y: from.y + Math.cos(radians) * length };
};

const drawLine = (ctx: CanvasRenderingContext2D, from: Point, to: Point, width: number, color: string, isShaded = false) => {
	const stroke = (lineWidth: number, style: string) => {
		ctx.lineWidth = lineWidth;
		ctx.strokeStyle = style;
		ctx.beginPath();
		ctx.moveTo(from.x, from.y);
		ctx.lineTo(to.x, to.y);
		ctx.stroke();
	};

	ctx.lineCap = "round";
	stroke(width + 4, OUTLINE);
	stroke(width, color);

	if (isShaded) {
		stroke(width, SHADE);
	}
};

const drawCircle = (ctx: CanvasRenderingContext2D, { x, y }: Point, radius: number, color: string) => {
	ctx.beginPath();
	ctx.arc(x, y, radius, 0, Math.PI * 2);
	ctx.fillStyle = color;
	ctx.fill();
	ctx.lineWidth = 2;
	ctx.strokeStyle = OUTLINE;
	ctx.stroke();
};

const drawShape = (ctx: CanvasRenderingContext2D, points: [number, number][], color: string) => {
	ctx.beginPath();
	points.forEach(([x, y]) => ctx.lineTo(x, y));
	ctx.closePath();
	ctx.lineJoin = "round";
	ctx.fillStyle = color;
	ctx.fill();
	ctx.lineWidth = 2;
	ctx.strokeStyle = OUTLINE;
	ctx.stroke();
};

const drawArm = (ctx: CanvasRenderingContext2D, data: FighterData, shoulder: Point, upper: number, lower: number, isShaded: boolean) => {
	const elbow = getPoint(shoulder, upper, UPPER_ARM);
	const hand = getPoint(elbow, lower, FOREARM);

	drawLine(ctx, elbow, hand, 10 * data.build, data.skin, isShaded);
	drawLine(ctx, shoulder, elbow, 13 * data.build, data.outfit, isShaded);
	drawCircle(ctx, hand, 8 * data.build, data.trim);
};

const drawLeg = (ctx: CanvasRenderingContext2D, data: FighterData, hip: Point, upper: number, lower: number, isShaded: boolean) => {
	const knee = getPoint(hip, upper, THIGH);
	const ankle = getPoint(knee, lower, SHIN);
	const toe = getPoint(ankle, lower + 80, 10);

	drawLine(ctx, knee, ankle, 14 * data.build, data.outfit, isShaded);
	drawLine(ctx, hip, knee, 18 * data.build, data.outfit, isShaded);
	drawLine(ctx, ankle, toe, 9, data.trim, isShaded);
};

const drawHairBack = (ctx: CanvasRenderingContext2D, data: FighterData) => {
	if (data.hairStyle === "ponytail") {
		drawShape(
			ctx,
			[
				[-8, -10],
				[-24, -8],
				[-31, 12],
				[-22, 8],
				[-12, 0],
			],
			data.hair,
		);
	}

	if (data.hairStyle === "long") {
		drawShape(
			ctx,
			[
				[0, -16],
				[-17, -8],
				[-22, 24],
				[-12, 20],
				[-4, 24],
				[2, 6],
			],
			data.hair,
		);
	}

	if (data.hairStyle === "hood") {
		drawCircle(ctx, { x: -3, y: -1 }, HEAD + 5, data.outfit);
	}
};

const drawHairCap = (ctx: CanvasRenderingContext2D, color: string) => {
	ctx.beginPath();
	ctx.arc(0, 0, HEAD + 1, Math.PI * 0.8, Math.PI * 1.88);
	ctx.quadraticCurveTo(4, -8, -4, -4);
	ctx.closePath();
	ctx.fillStyle = color;
	ctx.fill();
	ctx.lineWidth = 2;
	ctx.strokeStyle = OUTLINE;
	ctx.stroke();
};

const drawHairFront = (ctx: CanvasRenderingContext2D, data: FighterData) => {
	switch (data.hairStyle) {
		case "short":
		case "ponytail":
		case "long":
		case "hood":
			drawHairCap(ctx, data.hair);
			break;
		case "spiky":
			drawShape(
				ctx,
				[
					[-14, 4],
					[-23, -4],
					[-15, -9],
					[-17, -20],
					[-6, -16],
					[0, -26],
					[6, -16],
					[16, -18],
					[13, -6],
					[2, -7],
					[-6, -2],
				],
				data.hair,
			);
			break;
		case "mohawk":
			drawShape(
				ctx,
				[
					[-15, 3],
					[-24, -8],
					[-17, -20],
					[-3, -28],
					[9, -22],
					[8, -12],
					[-3, -13],
					[-11, -7],
				],
				data.hair,
			);
			break;
		case "cap":
			drawHairCap(ctx, data.hair);
			drawLine(ctx, { x: 9, y: -7 }, { x: 21, y: -5 }, 3, data.hair);
			break;
		case "bald":
			break;
	}
};

const drawHead = (ctx: CanvasRenderingContext2D, data: FighterData, head: Point, angle: number) => {
	ctx.save();
	ctx.translate(head.x, head.y);
	ctx.rotate(((180 - angle) * Math.PI) / 180);

	drawHairBack(ctx, data);
	drawCircle(ctx, { x: 0, y: 0 }, HEAD, data.skin);

	if (data.hasBeard) {
		ctx.beginPath();
		ctx.arc(0, 0, HEAD, Math.PI * 0.05, Math.PI * 0.75);
		ctx.quadraticCurveTo(-2, 4, HEAD - 1, 3);
		ctx.closePath();
		ctx.fillStyle = data.hair;
		ctx.fill();
	}

	ctx.fillStyle = "#ffffff";
	ctx.fillRect(4, -3, 7, 4);
	ctx.fillStyle = OUTLINE;
	ctx.fillRect(8, -3, 3, 4);
	ctx.fillRect(3, -6, 9, 2);
	ctx.fillRect(6, 7, 6, 2);

	drawHairFront(ctx, data);
	ctx.restore();
};

const drawBody = (ctx: CanvasRenderingContext2D, data: FighterData, pose: Pose) => {
	const front = getPoint(getPoint({ x: 0, y: 0 }, pose.legFrontUpper, THIGH), pose.legFrontLower, SHIN);
	const back = getPoint(getPoint({ x: 0, y: 0 }, pose.legBackUpper, THIGH), pose.legBackLower, SHIN);
	const hip = { x: 0, y: -Math.max(front.y + FOOT, back.y + FOOT, 14) };
	const chest = getPoint(hip, pose.torso, TORSO - 10);
	const shoulder = getPoint(hip, pose.torso, TORSO - 6);
	const head = getPoint(hip, pose.torso, TORSO + HEAD + 2);

	drawArm(ctx, data, { x: shoulder.x + 4, y: shoulder.y }, pose.armBackUpper, pose.armBackLower, true);
	drawLeg(ctx, data, hip, pose.legBackUpper, pose.legBackLower, true);
	drawLeg(ctx, data, hip, pose.legFrontUpper, pose.legFrontLower, false);
	drawLine(ctx, shoulder, head, 10, data.skin);
	drawLine(ctx, getPoint(hip, pose.torso, 4), chest, 27 * data.build, data.outfit);
	drawLine(ctx, { x: hip.x - 9 * data.build, y: hip.y - 4 }, { x: hip.x + 9 * data.build, y: hip.y - 4 }, 5, data.trim);
	drawHead(ctx, data, head, pose.torso);
	drawArm(ctx, data, { x: shoulder.x - 4, y: shoulder.y }, pose.armFrontUpper, pose.armFrontLower, false);
};

export const Sprites = {
	drawShadow: (ctx: CanvasRenderingContext2D, fighter: Fighter, ground: number) => {
		ctx.fillStyle = "#00000055";
		ctx.beginPath();
		ctx.ellipse(fighter.x, ground, Math.max(38 - fighter.y * 0.12, 18), 7, 0, 0, Math.PI * 2);
		ctx.fill();
	},

	drawFighter: (ctx: CanvasRenderingContext2D, fighter: Fighter, ground: number) => {
		ctx.save();
		ctx.translate(fighter.x, ground - fighter.y);
		ctx.scale(fighter.facing, 1);

		if (fighter.data.art === "karate") {
			PixelSprites.drawFighter(ctx, fighter);
		} else {
			drawBody(ctx, fighter.data, fighter.pose);
		}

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

	drawPortrait: (ctx: CanvasRenderingContext2D, data: FighterData, size: number) => {
		if (data.art === "karate") {
			PixelSprites.drawPortrait(ctx, data, size);

			return;
		}

		const scale = size / 76;

		ctx.save();
		ctx.clearRect(0, 0, size, size);
		ctx.scale(scale, scale);
		ctx.translate(30, 170);
		drawBody(ctx, data, POSES.stand);
		ctx.restore();
	},
};
