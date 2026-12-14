import sheet from "../assets/fighters/fighter.json";
import type { Attack, Fighter } from "./Game.types";
import type { AnimationName, Frame } from "./Sprites.types";

const IDLE_TIME = 130;
const WALK_TIME = 70;
const CROUCH_TIME = 50;
const FALL_TIME = 110;
const GET_UP_TIME = 350;
const WIN_TIME = 300;
const JUMP_SPEED = 700;

const PHASE_FRAMES = 1;

const getPart = (time: number, duration: number, count: number) => Math.min(Math.max(Math.floor((time / duration) * count), 0), count - 1);

const getAttackIndex = (time: number, { startup, active, recovery }: Attack) => {
	if (time < startup) {
		return getPart(time, startup, PHASE_FRAMES);
	}

	if (time < startup + active) {
		return PHASE_FRAMES + getPart(time - startup, active, PHASE_FRAMES);
	}

	return PHASE_FRAMES * 2 + (recovery === 0 ? PHASE_FRAMES - 1 : getPart(time - startup - active, recovery, PHASE_FRAMES));
};

export const getFrame = (fighter: Fighter, attack: Attack): Frame => {
	const { animations } = sheet;
	const { action, actionTime } = fighter;
	const loop = (animation: AnimationName, time: number) => ({ animation, index: Math.floor(actionTime / time) % animations[animation].count });
	const once = (animation: AnimationName, time: number) => ({ animation, index: Math.min(Math.floor(actionTime / time), animations[animation].count - 1) });

	switch (action) {
		case "attack":
			return {
				animation: fighter.attack ?? "rightPunch",
				index: fighter.isHolding && actionTime >= attack.startup ? PHASE_FRAMES : getAttackIndex(actionTime, attack),
			};
		case "walk": {
			const frame = loop("walk", WALK_TIME);

			return fighter.vx * fighter.facing >= 0 ? frame : { ...frame, index: animations.walk.count - 1 - frame.index };
		}
		case "crouch":
			return once("crouch", CROUCH_TIME);
		case "jump":
			return { animation: "jump", index: getPart(JUMP_SPEED - fighter.vy, JUMP_SPEED * 2, animations.jump.count) };
		case "hit":
			return { animation: "hit", index: getPart(actionTime, fighter.stun, animations.hit.count) };
		case "block":
			return { animation: fighter.isCrouching ? "crouchBlock" : "block", index: 0 };
		case "down": {
			const getUpTime = actionTime - fighter.stun + GET_UP_TIME;

			return fighter.health > 0 && getUpTime >= 0
				? { animation: "getUp", index: getPart(getUpTime, GET_UP_TIME, animations.getUp.count) }
				: once("down", FALL_TIME);
		}
		case "win":
			return once("win", WIN_TIME);
		default:
			return loop("idle", IDLE_TIME);
	}
};
