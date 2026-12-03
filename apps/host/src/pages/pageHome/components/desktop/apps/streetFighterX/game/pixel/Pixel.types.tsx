export type Point = { x: number; y: number };

export type Ramp = number[];

export type Limb = { from: Point; to: Point; fromRadius: number; toRadius: number; ramp: Ramp; light?: number };

export type Face = "calm" | "shout" | "hurt";

export type KaratePose = {
	hip: Point;
	torso: number;
	head: number;
	nearHand: Point;
	farHand: Point;
	nearFoot: Point;
	nearFootAngle: number;
	farFoot: Point;
	farFootAngle: number;
	sway: number;
	isFarHandOpen: boolean;
	face: Face;
};

export type AnimationName =
	| "idle"
	| "walk"
	| "crouch"
	| "jump"
	| "standPunch"
	| "standKick"
	| "crouchPunch"
	| "crouchKick"
	| "jumpPunch"
	| "jumpKick"
	| "hit"
	| "block"
	| "crouchBlock"
	| "down"
	| "win";

export type Frame = { animation: AnimationName; index: number };
