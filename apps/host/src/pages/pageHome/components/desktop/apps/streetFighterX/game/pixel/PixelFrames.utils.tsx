import type { Attack, Fighter } from "../Game.types";
import type { Frame } from "./Pixel.types";

const IDLE_TIME = 110;
const WALK_TIME = 64;
const WALK_FRAMES = 8;
const CROUCH_TIME = 60;
const WIN_TIME = 130;
const WIN_FRAMES = 9;
const JUMP_SPEEDS = [450, 180, -180, -450];
const FALL_TIMES = [90, 200, 300];
const GET_UP_TIME = 320;

const getAttackIndex = (time: number, { startup, active, recovery }: Attack) => {
	if (time < startup) {
		return Math.floor((time / startup) * 2);
	}

	if (time < startup + active) {
		return 2 + Math.floor(((time - startup) / active) * 2);
	}

	return recovery === 0 ? 5 : Math.min(4 + Math.floor(((time - startup - active) / recovery) * 2), 5);
};

const getDownIndex = ({ actionTime, stun, health }: Fighter) => {
	const timeLeft = stun - actionTime;

	if (health > 0 && timeLeft < GET_UP_TIME) {
		return timeLeft < GET_UP_TIME / 2 ? 5 : 4;
	}

	const index = FALL_TIMES.findIndex((time) => actionTime < time);

	return index === -1 ? FALL_TIMES.length : index;
};

export const getFrame = (fighter: Fighter, attack: Attack): Frame => {
	const { action, actionTime } = fighter;

	switch (action) {
		case "attack":
			return { animation: fighter.attack ?? "standPunch", index: getAttackIndex(actionTime, attack) };
		case "walk": {
			const index = Math.floor(actionTime / WALK_TIME) % WALK_FRAMES;

			return { animation: "walk", index: fighter.vx * fighter.facing >= 0 ? index : WALK_FRAMES - 1 - index };
		}
		case "crouch":
			return { animation: "crouch", index: actionTime < CROUCH_TIME ? 0 : 1 };
		case "jump": {
			const index = JUMP_SPEEDS.findIndex((speed) => fighter.vy > speed);

			return { animation: "jump", index: index === -1 ? JUMP_SPEEDS.length : index };
		}
		case "hit":
			return { animation: "hit", index: Math.min(Math.floor((actionTime / fighter.stun) * 3), 2) };
		case "block":
			return fighter.isCrouching ? { animation: "crouchBlock", index: 0 } : { animation: "block", index: actionTime < 40 ? 0 : 1 };
		case "down":
			return { animation: "down", index: getDownIndex(fighter) };
		case "win":
			return { animation: "win", index: Math.min(Math.floor(actionTime / WIN_TIME), WIN_FRAMES - 1) };
		default:
			return { animation: "idle", index: Math.floor(actionTime / IDLE_TIME) % 6 };
	}
};
