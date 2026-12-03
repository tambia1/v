import type { AttackName } from "../Game.types";

export type AnimationName = AttackName | "idle" | "walk" | "crouch" | "jump" | "hit" | "block" | "crouchBlock" | "down" | "getUp" | "win";

export type Frame = { animation: AnimationName; index: number };
