import type { AnimationName, KaratePose } from "./Pixel.types";

const IDLE: KaratePose = {
	hip: { x: -2, y: 40 },
	torso: 176,
	head: 180,
	nearHand: { x: 5, y: -18 },
	farHand: { x: 20, y: -7 },
	nearFoot: { x: -23, y: 0 },
	nearFootAngle: 0,
	farFoot: { x: 17, y: 0 },
	farFootAngle: 0,
	sway: 0,
	isFarHandOpen: true,
	face: "calm",
};

const IDLE_LOW: KaratePose = { ...IDLE, hip: { x: -1, y: 37 }, torso: 173, nearHand: { x: 6, y: -17 }, farHand: { x: 21, y: -5 }, sway: 2 };

const CROUCH: KaratePose = {
	...IDLE,
	hip: { x: -5, y: 20 },
	torso: 166,
	nearHand: { x: 6, y: -16 },
	farHand: { x: 19, y: -4 },
	nearFoot: { x: -15, y: 3 },
	nearFootAngle: -35,
	farFoot: { x: 14, y: 0 },
	sway: -2,
};

const TUCK: KaratePose = {
	...IDLE,
	hip: { x: 0, y: 38 },
	torso: 166,
	nearHand: { x: 8, y: -13 },
	farHand: { x: 17, y: -2 },
	nearFoot: { x: -12, y: 12 },
	nearFootAngle: -50,
	farFoot: { x: 9, y: 17 },
	farFootAngle: -20,
	sway: -5,
};

const GUARD: KaratePose = {
	...IDLE,
	hip: { x: -5, y: 37 },
	torso: 183,
	head: 174,
	nearHand: { x: 9, y: 3 },
	farHand: { x: 14, y: 11 },
	isFarHandOpen: false,
	sway: 3,
};

const STRAIGHT: KaratePose = {
	...IDLE,
	hip: { x: 0, y: 47 },
	torso: 180,
	nearHand: { x: 3, y: -28 },
	farHand: { x: 7, y: -27 },
	nearFoot: { x: -5, y: 0 },
	farFoot: { x: 5, y: 0 },
};

const BOW: KaratePose = { ...STRAIGHT, hip: { x: -4, y: 47 }, torso: 138, head: 140, nearHand: { x: 4, y: -27 }, sway: 4 };

const blend = (from: KaratePose, to: KaratePose, amount: number): KaratePose => {
	const mix = (a: number, b: number) => a + (b - a) * amount;
	const mixPoint = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: mix(a.x, b.x), y: mix(a.y, b.y) });

	return {
		...(amount < 0.5 ? from : to),
		hip: mixPoint(from.hip, to.hip),
		torso: mix(from.torso, to.torso),
		head: mix(from.head, to.head),
		nearHand: mixPoint(from.nearHand, to.nearHand),
		farHand: mixPoint(from.farHand, to.farHand),
		nearFoot: mixPoint(from.nearFoot, to.nearFoot),
		nearFootAngle: mix(from.nearFootAngle, to.nearFootAngle),
		farFoot: mixPoint(from.farFoot, to.farFoot),
		farFootAngle: mix(from.farFootAngle, to.farFootAngle),
		sway: mix(from.sway, to.sway),
	};
};

const createWalk = (count: number) =>
	Array.from({ length: count }, (_, i): KaratePose => {
		const phase = (i / count) * Math.PI * 2;
		const near = Math.sin(phase);
		const far = Math.sin(phase + Math.PI);

		return {
			...IDLE,
			hip: { x: 0, y: 39 + Math.abs(Math.cos(phase)) * 2 },
			torso: 174,
			nearHand: { x: 5 - near * 2, y: -17 },
			farHand: { x: 20, y: -6 + near },
			nearFoot: { x: -2 + near * 15, y: Math.max(Math.cos(phase), 0) * 6 },
			nearFootAngle: near < -0.3 ? -25 : 0,
			farFoot: { x: 1 + far * 15, y: Math.max(-Math.cos(phase), 0) * 6 },
			farFootAngle: far < -0.3 ? -25 : 0,
			sway: -near * 3,
		};
	});

const createStandPunch = () => {
	const windup: KaratePose = { ...IDLE, hip: { x: -4, y: 37 }, torso: 183, nearHand: { x: -8, y: -15 }, farHand: { x: 23, y: 0 }, sway: 3 };
	const strike: KaratePose = {
		...IDLE,
		hip: { x: 8, y: 36 },
		torso: 163,
		head: 174,
		nearHand: { x: 30, y: 4 },
		farHand: { x: -1, y: -17 },
		nearFoot: { x: -25, y: 3 },
		nearFootAngle: -30,
		farFoot: { x: 21, y: 0 },
		sway: -6,
		isFarHandOpen: false,
		face: "shout",
	};

	return [
		windup,
		blend(windup, strike, 0.45),
		strike,
		{ ...strike, hip: { x: 7, y: 36 }, nearHand: { x: 28, y: 3 }, sway: 4 },
		blend(strike, IDLE, 0.4),
		blend(strike, IDLE, 0.8),
	];
};

const createStandKick = () => {
	const chamber: KaratePose = {
		...IDLE,
		hip: { x: 3, y: 45 },
		torso: 184,
		nearHand: { x: 2, y: -16 },
		farHand: { x: 14, y: -8 },
		nearFoot: { x: 11, y: 31 },
		nearFootAngle: -15,
		farFoot: { x: 4, y: 0 },
		sway: -4,
	};
	const strike: KaratePose = {
		...chamber,
		hip: { x: 8, y: 46 },
		torso: 207,
		head: 190,
		nearHand: { x: -12, y: -18 },
		farHand: { x: 9, y: -10 },
		nearFoot: { x: 49, y: 59 },
		nearFootAngle: 72,
		sway: 7,
		face: "shout",
	};

	return [blend(IDLE, chamber, 0.55), chamber, strike, { ...strike, nearFoot: { x: 48, y: 57 }, sway: 3 }, chamber, blend(chamber, IDLE, 0.6)];
};

const createCrouchPunch = () => {
	const windup: KaratePose = { ...CROUCH, hip: { x: -5, y: 22 }, torso: 174, nearHand: { x: -8, y: -14 } };
	const strike: KaratePose = {
		...CROUCH,
		hip: { x: 2, y: 29 },
		nearFoot: { x: -23, y: 8 },
		torso: 158,
		head: 172,
		nearHand: { x: 30, y: 3 },
		farHand: { x: -1, y: -15 },
		sway: -5,
		isFarHandOpen: false,
		face: "shout",
	};

	return [
		windup,
		blend(windup, strike, 0.45),
		strike,
		{ ...strike, nearHand: { x: 28, y: 2 }, sway: 3 },
		blend(strike, CROUCH, 0.45),
		blend(strike, CROUCH, 0.85),
	];
};

const createCrouchKick = () => {
	const windup: KaratePose = { ...CROUCH, hip: { x: -2, y: 18 }, torso: 178, nearFoot: { x: 4, y: 5 }, farFoot: { x: 4, y: 0 } };
	const strike: KaratePose = {
		...CROUCH,
		hip: { x: 5, y: 16 },
		torso: 202,
		head: 186,
		nearHand: { x: -15, y: -22 },
		farHand: { x: 12, y: -9 },
		nearFoot: { x: 48, y: 5 },
		nearFootAngle: 50,
		farFoot: { x: 4, y: 0 },
		sway: 6,
		face: "shout",
	};

	return [
		blend(CROUCH, windup, 0.6),
		windup,
		strike,
		{ ...strike, nearFoot: { x: 47, y: 6 }, sway: 2 },
		blend(strike, CROUCH, 0.4),
		blend(strike, CROUCH, 0.8),
	];
};

const createJumpPunch = () => {
	const windup: KaratePose = { ...TUCK, torso: 174, nearHand: { x: -4, y: 13 } };
	const strike: KaratePose = {
		...TUCK,
		torso: 152,
		head: 168,
		nearHand: { x: 21, y: -19 },
		farHand: { x: -2, y: -15 },
		sway: -7,
		isFarHandOpen: false,
		face: "shout",
	};

	return [windup, blend(windup, strike, 0.5), strike, { ...strike, nearHand: { x: 19, y: -20 }, sway: -4 }, TUCK, TUCK];
};

const createJumpKick = () => {
	const windup: KaratePose = { ...TUCK, torso: 180, nearFoot: { x: 10, y: 26 }, nearFootAngle: 10 };
	const strike: KaratePose = {
		...TUCK,
		torso: 198,
		head: 186,
		nearHand: { x: -10, y: -16 },
		farHand: { x: 12, y: -8 },
		nearFoot: { x: 40, y: 22 },
		nearFootAngle: 48,
		farFoot: { x: -2, y: 18 },
		farFootAngle: -40,
		sway: -8,
		face: "shout",
	};

	return [blend(TUCK, windup, 0.6), windup, strike, { ...strike, sway: -4 }, TUCK, TUCK];
};

const createHit = () => {
	const recoil: KaratePose = {
		...IDLE,
		hip: { x: -5, y: 38 },
		torso: 205,
		head: 212,
		nearHand: { x: -6, y: -22 },
		farHand: { x: 16, y: -13 },
		nearFoot: { x: -20, y: 0 },
		farFoot: { x: 14, y: 2 },
		farFootAngle: 20,
		sway: 8,
		face: "hurt",
	};

	return [recoil, { ...blend(recoil, IDLE, 0.3), face: "hurt" as const, sway: -3 }, blend(recoil, IDLE, 0.75)];
};

const createDown = () => {
	const thrown: KaratePose = {
		...IDLE,
		hip: { x: -5, y: 34 },
		torso: 218,
		head: 228,
		nearHand: { x: 10, y: -10 },
		farHand: { x: 16, y: 5 },
		nearFoot: { x: 10, y: 14 },
		nearFootAngle: 30,
		farFoot: { x: 20, y: 22 },
		farFootAngle: 40,
		sway: 7,
		face: "hurt",
	};
	const falling: KaratePose = {
		...thrown,
		hip: { x: -4, y: 20 },
		torso: 248,
		head: 245,
		nearHand: { x: 4, y: 16 },
		farHand: { x: 13, y: 15 },
		nearFoot: { x: 28, y: 25 },
		nearFootAngle: 60,
		farFoot: { x: 34, y: 33 },
		farFootAngle: 70,
	};
	const lying: KaratePose = {
		...thrown,
		hip: { x: 4, y: 18 },
		torso: 271,
		head: 270,
		nearHand: { x: 25, y: 4 },
		farHand: { x: -22, y: -6 },
		nearFoot: { x: 46, y: 5 },
		nearFootAngle: 65,
		farFoot: { x: 32, y: 1 },
		farFootAngle: 0,
		sway: 0,
	};
	const kneeling: KaratePose = { ...CROUCH, hip: { x: -5, y: 21 }, torso: 152, head: 166, nearHand: { x: 10, y: -20 }, farHand: { x: 14, y: -20 } };

	return [thrown, falling, { ...lying, hip: { x: 2, y: 20 }, nearFoot: { x: 44, y: 14 } }, lying, blend(lying, kneeling, 0.5), kneeling];
};

const createWin = () => {
	const salute: KaratePose = {
		...STRAIGHT,
		nearHand: { x: 14, y: -6 },
		farHand: { x: 16, y: -5 },
		nearFoot: { x: -9, y: 0 },
		farFoot: { x: 9, y: 0 },
		hip: { x: 0, y: 43 },
	};

	return [blend(IDLE, STRAIGHT, 0.6), STRAIGHT, blend(STRAIGHT, BOW, 0.5), BOW, BOW, BOW, blend(BOW, STRAIGHT, 0.5), STRAIGHT, salute];
};

export const KARATE_FRAMES: Record<AnimationName, KaratePose[]> = {
	idle: [IDLE, blend(IDLE, IDLE_LOW, 0.35), blend(IDLE, IDLE_LOW, 0.8), IDLE_LOW, blend(IDLE, IDLE_LOW, 0.65), blend(IDLE, IDLE_LOW, 0.2)],
	walk: createWalk(8),
	crouch: [blend(IDLE, CROUCH, 0.55), CROUCH],
	jump: [
		{
			...STRAIGHT,
			hip: { x: 0, y: 50 },
			nearHand: { x: 6, y: -16 },
			farHand: { x: 17, y: 4 },
			nearFoot: { x: -6, y: 6 },
			nearFootAngle: -55,
			farFoot: { x: 4, y: 8 },
			farFootAngle: -55,
			sway: -5,
		},
		blend(STRAIGHT, TUCK, 0.7),
		TUCK,
		{ ...blend(TUCK, IDLE, 0.4), sway: 8 },
		{ ...blend(TUCK, IDLE, 0.75), sway: 10 },
	],
	standPunch: createStandPunch(),
	standKick: createStandKick(),
	crouchPunch: createCrouchPunch(),
	crouchKick: createCrouchKick(),
	jumpPunch: createJumpPunch(),
	jumpKick: createJumpKick(),
	hit: createHit(),
	block: [blend(IDLE, GUARD, 0.7), GUARD],
	crouchBlock: [{ ...CROUCH, torso: 176, nearHand: GUARD.nearHand, farHand: GUARD.farHand, isFarHandOpen: false }],
	down: createDown(),
	win: createWin(),
};
