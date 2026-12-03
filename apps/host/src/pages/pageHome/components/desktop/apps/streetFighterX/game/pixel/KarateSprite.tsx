import type { FighterData } from "../Game.types";
import { HEAD_PIVOT, HEADS } from "./KarateHead.data";
import type { KaratePose, Limb, Point, Ramp } from "./Pixel.types";
import { createRamp, PixelCanvas } from "./PixelCanvas";

export const FRAME_WIDTH = 180;
export const FRAME_HEIGHT = 130;
export const FRAME_ORIGIN = { x: 90, y: 124 };

const OUTLINE = 0x1b1022;
const WRAP = "#e9dcc3";
const FLAME = "#ff8a2a";

const THIGH = 22;
const SHIN = 21;
const UPPER_ARM = 15;
const FOREARM = 15;
const TORSO = 28;
const ANKLE = 5;
const FAR_LIGHT = -0.2;

type Colors = { skin: Ramp; hair: Ramp; flame: Ramp; outfit: Ramp; pants: Ramp; trim: Ramp; wrap: Ramp };

const getPoint = (from: Point, angle: number, length: number): Point => {
	const radians = (angle * Math.PI) / 180;

	return { x: from.x + Math.sin(radians) * length, y: from.y + Math.cos(radians) * length };
};

const mixPoints = (from: Point, to: Point, amount: number): Point => ({ x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount });

export const bendLimb = (from: Point, target: Point, upper: number, lower: number, side: 1 | -1) => {
	const dx = target.x - from.x;
	const dy = target.y - from.y;
	const fullDistance = Math.max(Math.hypot(dx, dy), 0.01);
	const distance = Math.min(Math.max(fullDistance, Math.abs(upper - lower) + 0.5), upper + lower - 0.2);
	const unit = { x: dx / fullDistance, y: dy / fullDistance };
	const along = (upper * upper - lower * lower + distance * distance) / (2 * distance);
	const across = Math.sqrt(Math.max(upper * upper - along * along, 0)) * side;

	return {
		joint: { x: from.x + unit.x * along + unit.y * across, y: from.y + unit.y * along - unit.x * across },
		end: { x: from.x + unit.x * distance, y: from.y + unit.y * distance },
	};
};

const createDarken = (colors: Colors) => {
	const darker = new Map<number, number>();

	Object.values(colors).forEach((ramp) => ramp.forEach((color, i) => darker.set(color, ramp[Math.max(i - 1, 0)])));

	return (color: number) => darker.get(color) ?? color;
};

const drawLeg = (canvas: PixelCanvas, colors: Colors, hip: Point, foot: Point, footAngle: number, light: number) => {
	const radians = (footAngle * Math.PI) / 180;
	const ankleTarget = { x: foot.x - Math.sin(radians) * ANKLE, y: foot.y - Math.cos(radians) * ANKLE };
	const { joint: knee, end: ankle } = bendLimb(hip, ankleTarget, THIGH, SHIN, 1);
	const heel = { x: ankle.x + Math.sin(radians) * 2.5 - Math.cos(radians), y: ankle.y + Math.cos(radians) * 2.5 + Math.sin(radians) };
	const toe = { x: heel.x + Math.cos(radians) * 8, y: heel.y - Math.sin(radians) * 8 };
	const hem = mixPoints(knee, ankle, 0.78);
	const darken = createDarken(colors);

	canvas.drawLimbs([
		{ from: hem, to: ankle, fromRadius: 3, toRadius: 2.6, ramp: colors.skin, light },
		{ from: heel, to: toe, fromRadius: 2.6, toRadius: 1.8, ramp: colors.skin, light },
	]);
	canvas.drawLimbs([
		{ from: hip, to: knee, fromRadius: 8, toRadius: 6.2, ramp: colors.pants, light },
		{ from: knee, to: hem, fromRadius: 6, toRadius: 6.8, ramp: colors.pants, light },
	]);
	canvas.drawLine(mixPoints(hip, knee, 0.75), { x: knee.x - 4, y: knee.y + 1 }, darken);
	canvas.drawLine({ x: knee.x + 2, y: knee.y + 3 }, { x: knee.x - 4, y: knee.y + 5 }, darken);
	canvas.drawLine(mixPoints(knee, hem, 0.4), hem, darken);
};

const drawArm = (canvas: PixelCanvas, colors: Colors, shoulder: Point, hand: Point, isOpen: boolean, light: number) => {
	const { joint: elbow, end: wrist } = bendLimb(shoulder, { x: shoulder.x + hand.x, y: shoulder.y - hand.y }, UPPER_ARM, FOREARM, -1);
	const cuff = mixPoints(elbow, wrist, 0.45);
	const length = Math.max(Math.hypot(wrist.x - elbow.x, wrist.y - elbow.y), 1);
	const unit = { x: (wrist.x - elbow.x) / length, y: (wrist.y - elbow.y) / length };
	const palm = { x: wrist.x + unit.x * 1.5, y: wrist.y + unit.y * 1.5 };
	const darken = createDarken(colors);
	const fingers: Limb[] = isOpen
		? [{ from: palm, to: { x: palm.x + unit.x * 4 + 1, y: palm.y + unit.y * 4 - 3 }, fromRadius: 2.8, toRadius: 1.4, ramp: colors.skin, light }]
		: [{ from: palm, to: { x: palm.x + unit.x * 2, y: palm.y + unit.y * 2 }, fromRadius: 3.8, toRadius: 3.8, ramp: colors.skin, light }];

	canvas.drawLimbs([{ from: cuff, to: wrist, fromRadius: 3.4, toRadius: 3, ramp: colors.wrap, light }, ...fingers]);

	if (!isOpen) {
		canvas.drawLine(
			{ x: palm.x + unit.x * 3 - unit.y * 3, y: palm.y + unit.y * 3 + unit.x * 3 },
			{ x: palm.x + unit.x * 3 + unit.y * 2, y: palm.y + unit.y * 3 - unit.x * 2 },
			darken,
		);
	}

	canvas.drawLimbs([
		{ from: shoulder, to: elbow, fromRadius: 6, toRadius: 4.8, ramp: colors.outfit, light },
		{ from: elbow, to: cuff, fromRadius: 4.8, toRadius: 5.4, ramp: colors.outfit, light },
	]);
	canvas.drawLine({ x: cuff.x - unit.y * 5, y: cuff.y + unit.x * 5 }, { x: cuff.x + unit.y * 5, y: cuff.y - unit.x * 5 }, () => colors.trim[2]);
	canvas.drawLine({ x: elbow.x - 2, y: elbow.y - 3 }, { x: elbow.x + 2, y: elbow.y + 2 }, darken);
};

const drawTorso = (canvas: PixelCanvas, colors: Colors, hip: Point, pose: KaratePose) => {
	const at = (across: number, up: number) => getPoint(getPoint(hip, pose.torso, up), pose.torso - 90, across);
	const darken = createDarken(colors);

	canvas.drawLimbs([
		{ from: at(-3, 0), to: at(-5 - pose.sway * 0.3, -9), fromRadius: 6, toRadius: 5.5, ramp: colors.outfit },
		{ from: at(3, 0), to: at(5 - pose.sway * 0.3, -8), fromRadius: 6, toRadius: 5, ramp: colors.outfit },
		{ from: at(0, 3), to: at(1, TORSO - 10), fromRadius: 7.5, toRadius: 10.5, ramp: colors.outfit },
		{ from: at(-6, TORSO - 5), to: at(6, TORSO - 5), fromRadius: 5.5, toRadius: 5.5, ramp: colors.outfit },
	]);

	for (let i = 0; i < 9; i++) {
		canvas.drawLine(at(2 - i * 0.25, TORSO - i), at(8 - i * 0.8, TORSO - i), () => colors.skin[i < 2 ? 1 : 2]);
	}

	canvas.drawLine(at(0, TORSO), at(5, 6), () => colors.trim[2]);
	canvas.drawLine(at(1, TORSO), at(6, 6), () => colors.trim[1]);
	canvas.drawLine(at(9, TORSO - 1), at(3, TORSO - 12), () => colors.trim[3]);
	canvas.drawLine(at(-7, 12), at(-1, 7), darken);
	canvas.drawLine(at(-8, 17), at(-4, 12), darken);
	canvas.drawLine(at(9, 12), at(7, 7), darken);
	canvas.drawLine(at(1, -2), at(2 + pose.sway * 0.2, -14), darken);
	canvas.drawLine(at(-6, -3), at(-6, -12), darken);
	canvas.drawLine(at(-9 - pose.sway * 0.3, -12), at(9 - pose.sway * 0.3, -11), () => colors.trim[2]);

	canvas.drawLimbs([{ from: at(-7, 3), to: at(7, 2), fromRadius: 2, toRadius: 2, ramp: colors.trim }]);

	const knot = at(5, 2);

	canvas.drawLimbs([
		{ from: knot, to: { x: knot.x + 2 - pose.sway * 0.8, y: knot.y + 12 - Math.abs(pose.sway) * 0.4 }, fromRadius: 1.2, toRadius: 1.8, ramp: colors.trim },
		{
			from: knot,
			to: { x: knot.x - 3 - pose.sway, y: knot.y + 10 - Math.abs(pose.sway) * 0.5 },
			fromRadius: 1.2,
			toRadius: 1.8,
			ramp: colors.trim,
			light: -0.15,
		},
		{ from: knot, to: knot, fromRadius: 2.4, toRadius: 2.4, ramp: colors.trim, light: 0.05 },
	]);
};

const drawHead = (canvas: PixelCanvas, colors: Colors, neck: Point, pose: KaratePose) => {
	const at = (across: number, up: number) => getPoint(getPoint(neck, pose.head, up), pose.head - 90, across);
	const knot = at(-6, 17);
	const tail = { x: knot.x - 9 - pose.sway * 0.5, y: knot.y - 2 + pose.sway * 0.6 };

	canvas.drawLimbs([
		{ from: knot, to: tail, fromRadius: 3, toRadius: 4.6, ramp: colors.hair },
		{ from: tail, to: { x: tail.x - 9, y: tail.y + 9 + pose.sway * 0.5 }, fromRadius: 4.4, toRadius: 0.5, ramp: colors.hair, light: -0.1 },
		{ from: tail, to: { x: tail.x - 11, y: tail.y + 1 + pose.sway * 0.6 }, fromRadius: 3.6, toRadius: 0.5, ramp: colors.hair },
		{ from: tail, to: { x: tail.x - 7, y: tail.y - 7 + pose.sway * 0.4 }, fromRadius: 3, toRadius: 0.4, ramp: colors.flame },
	]);
	canvas.drawLimbs([{ from: knot, to: at(-8, 17), fromRadius: 2, toRadius: 2, ramp: colors.trim }]);
	canvas.drawBitmap(
		HEADS[pose.face],
		{
			O: OUTLINE,
			H: colors.hair[0],
			h: colors.hair[1],
			y: colors.hair[2],
			b: colors.flame[2],
			U: colors.hair[0],
			S: colors.skin[1],
			s: colors.skin[2],
			l: colors.skin[3],
			B: OUTLINE,
			E: OUTLINE,
			W: 0xfff8ec,
			m: 0x6b1f2a,
		},
		HEAD_PIVOT,
		neck,
		((180 - pose.head) * Math.PI) / 180,
	);
};

export const drawKarateFrame = (data: FighterData, pose: KaratePose) => {
	const canvas = new PixelCanvas(FRAME_WIDTH, FRAME_HEIGHT, OUTLINE);
	const outfit = createRamp(data.outfit);
	const colors: Colors = {
		skin: createRamp(data.skin),
		hair: createRamp(data.hair),
		flame: createRamp(FLAME),
		outfit,
		pants: [outfit[0], outfit[0], outfit[1], outfit[2], outfit[3]],
		trim: createRamp(data.trim),
		wrap: createRamp(WRAP),
	};
	const toFrame = ({ x, y }: Point): Point => ({ x: FRAME_ORIGIN.x + x, y: FRAME_ORIGIN.y - y });

	const hip = toFrame(pose.hip);
	const at = (across: number, up: number) => getPoint(getPoint(hip, pose.torso, up), pose.torso - 90, across);
	const neck = at(1, TORSO + 2);

	drawArm(canvas, colors, at(6, TORSO - 5), pose.farHand, pose.isFarHandOpen, FAR_LIGHT);
	drawLeg(canvas, colors, { x: hip.x + 2, y: hip.y }, toFrame(pose.farFoot), pose.farFootAngle, FAR_LIGHT);
	drawLeg(canvas, colors, { x: hip.x - 2, y: hip.y }, toFrame(pose.nearFoot), pose.nearFootAngle, 0);
	canvas.drawLimbs([{ from: at(1, TORSO - 2), to: getPoint(neck, pose.head, 5), fromRadius: 4.5, toRadius: 4, ramp: colors.skin, light: -0.15 }]);
	drawTorso(canvas, colors, hip, pose);
	drawHead(canvas, colors, neck, pose);
	drawArm(canvas, colors, at(-6, TORSO - 5), pose.nearHand, false, 0);

	return canvas;
};
