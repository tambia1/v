import type { Animation } from "@src/utils/Animation";

export type GameStatus = "ready" | "playing" | "gameOver";

export type GameInfo = {
	status: GameStatus;
	score: number;
	lives: number;
	rolls: number;
	wave: number;
	power: number;
};

export type EnemyKind = "dart" | "hunter" | "courier" | "gunship" | "airship";

export type Player = {
	x: number;
	y: number;
	power: number;
	fireTime: number;
	roll: Animation | null;
	safeTime: number;
};

export type Enemy = {
	kind: EnemyKind;
	x: number;
	y: number;
	baseX: number;
	vx: number;
	vy: number;
	hp: number;
	age: number;
	fireTime: number;
	hitTime: number;
};

export type Bullet = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	isDead: boolean;
};

export type PowerUp = {
	x: number;
	y: number;
	isDead: boolean;
};

export type Explosion = {
	x: number;
	y: number;
	animation: Animation;
};

export type Scenery = {
	kind: "island" | "cloud";
	x: number;
	y: number;
	size: number;
};
