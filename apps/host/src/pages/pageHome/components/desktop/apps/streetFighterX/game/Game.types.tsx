export type HairStyle = "short" | "spiky" | "ponytail" | "long" | "mohawk" | "cap" | "hood" | "bald";

export type FighterData = {
	id: string;
	name: string;
	skin: string;
	hair: string;
	hairStyle: HairStyle;
	hasBeard: boolean;
	outfit: string;
	trim: string;
	hasSheet?: boolean;
	isAlt?: boolean;
	build: number;
	speed: number;
	power: number;
};

export type Direction = { x: -1 | 0 | 1; y: -1 | 0 | 1 };

export type AttackButton = "leftPunch" | "rightPunch" | "leftKick" | "rightKick";

export type AttackName =
	| AttackButton
	| "chinPunch"
	| "leapPunch"
	| "elbowPunch"
	| "spinPunch"
	| "lowKick"
	| "sideKick"
	| "axeKick"
	| "roundKick"
	| "crouchPunch"
	| "crouchKick"
	| "jumpPunch"
	| "jumpKick";

export type Attack = {
	startup: number;
	active: number;
	recovery: number;
	damage: number;
	reach: number;
	height: number;
	guard: "any" | "stand" | "crouch";
	stun: number;
	push: number;
	isKnockdown: boolean;
	advance: number;
};

export type FighterAction = "stand" | "walk" | "crouch" | "jump" | "attack" | "hit" | "block" | "down" | "win";

export type Pose = {
	torso: number;
	armFrontUpper: number;
	armFrontLower: number;
	armBackUpper: number;
	armBackLower: number;
	legFrontUpper: number;
	legFrontLower: number;
	legBackUpper: number;
	legBackLower: number;
};

export type Fighter = {
	data: FighterData;
	x: number;
	y: number;
	vx: number;
	vy: number;
	facing: 1 | -1;
	action: FighterAction;
	actionTime: number;
	isCrouching: boolean;
	attack: AttackName | null;
	hasHit: boolean;
	stun: number;
	safeTime: number;
	health: number;
	direction: Direction;
	button: AttackButton | null;
	buttonTime: number;
	pose: Pose;
};

export type Spark = { x: number; y: number; time: number; isBlocked: boolean };

export type CpuDecision = { direction: Direction; button: AttackButton | null; time: number };

export type GameStatus = "round" | "ready" | "fight" | "ko" | "timeUp" | "over";

export type GameInfo = {
	status: GameStatus;
	round: number;
	time: number;
	health: [number, number];
	wins: [number, number];
};
