import type { Direction } from "../../game/Game.types";

const DEAD_ZONE = 0.3;

export const getStick = (dx: number, dy: number, radius: number, isRotated: boolean) => {
	const x = isRotated ? dy : dx;
	const y = isRotated ? -dx : dy;
	const scale = 1 / Math.max(Math.hypot(x, y), radius);

	return { x: x * scale, y: y * scale };
};

export const getDirection = ({ x, y }: { x: number; y: number }): Direction => {
	if (Math.hypot(x, y) < DEAD_ZONE) {
		return { x: 0, y: 0 };
	}

	const angle = (Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI) / 4;

	return { x: (Math.round(Math.cos(angle)) || 0) as Direction["x"], y: (Math.round(Math.sin(angle)) || 0) as Direction["y"] };
};
