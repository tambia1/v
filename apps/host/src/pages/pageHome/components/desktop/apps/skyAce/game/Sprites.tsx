import { UtilsCanvas } from "@src/utils/Canvas";

import type { Enemy, Explosion, Player, PowerUp, Scenery } from "./Game.types";

type Ctx = CanvasRenderingContext2D;

const polygon = (ctx: Ctx, color: string, points: number[][]) => {
	ctx.fillStyle = color;
	ctx.beginPath();
	points.forEach(([x, y]) => ctx.lineTo(x, y));
	ctx.closePath();
	ctx.fill();
};

const ellipse = (ctx: Ctx, color: string, x: number, y: number, rx: number, ry: number) => {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
	ctx.fill();
};

const rect = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number, r: number) => {
	ctx.fillStyle = color;
	UtilsCanvas.rectRound(ctx, x, y, w, h, r);
	ctx.fill();
};

const drawDart = (ctx: Ctx) => {
	polygon(ctx, "#5b3f8c", [
		[0, 14],
		[16, -10],
		[0, -4],
		[-16, -10],
	]);
	ellipse(ctx, "#7df9e9", 0, 2, 3, 5);
};

const drawHunter = (ctx: Ctx) => {
	polygon(ctx, "#8c2f5b", [
		[0, 18],
		[7, 0],
		[20, 8],
		[16, -12],
		[0, -8],
		[-16, -12],
		[-20, 8],
		[-7, 0],
	]);
	ellipse(ctx, "#ffd1e6", 0, 3, 3, 6);
};

const drawCourier = (ctx: Ctx) => {
	ellipse(ctx, "#f2c230", 0, -2, 17, 17);
	ellipse(ctx, "#fff1b8", 0, -2, 8, 17);
	rect(ctx, "#7a4a1e", -6, 14, 12, 8, 2);
};

const drawGunship = (ctx: Ctx, age: number) => {
	rect(ctx, "#33475b", -36, -5, 72, 10, 4);
	rect(ctx, "#4a6580", -13, -26, 26, 52, 12);
	ellipse(ctx, "#7df9e9", 0, 14, 7, 6);

	[-36, 36].forEach((x) => {
		ellipse(ctx, "#ffffff44", x, 0, 18, 18);
		ctx.save();
		ctx.translate(x, 0);
		ctx.rotate(age * 20);
		rect(ctx, "#1d2a36", -18, -2, 36, 4, 2);
		ctx.restore();
	});
};

const drawAirship = (ctx: Ctx) => {
	rect(ctx, "#3d2b5e", -88, -12, 176, 18, 6);
	ellipse(ctx, "#5b3f8c", 0, 0, 52, 66);
	ellipse(ctx, "#7557ab", 0, 0, 32, 66);
	ellipse(ctx, "#937ac4", 0, 0, 11, 66);
	rect(ctx, "#2a1d42", -16, 18, 32, 30, 8);
	ellipse(ctx, "#ff6b6b", 0, 34, 7, 7);
	[-76, 76].forEach((x) => {
		ellipse(ctx, "#2a1d42", x, 0, 13, 18);
		ellipse(ctx, "#ff6b6b", x, 8, 5, 5);
	});
};

export const Sprites = {
	drawPlayer: (ctx: Ctx, player: Player, time: number) => {
		if (player.safeTime > 0 && !player.roll && Math.floor(time * 12) % 2 === 0) {
			return;
		}

		const [angle, size] = player.roll?.results ?? [0, 1];

		ctx.save();
		ctx.translate(player.x, player.y);
		ctx.scale(Math.cos(angle) * size, size);

		rect(ctx, "#d92525", -25, -8, 50, 13, 6);
		rect(ctx, "#ffffff", -25, -8, 8, 13, 4);
		rect(ctx, "#ffffff", 17, -8, 8, 13, 4);
		rect(ctx, "#d92525", -10, 15, 20, 7, 3);
		rect(ctx, "#d92525", -5, -22, 10, 44, 5);
		ellipse(ctx, "#1d4e6b", 0, -3, 3, 6);
		ellipse(ctx, "#ffffff66", 0, -23, 12, 2.5);

		ctx.restore();
	},

	drawEnemy: (ctx: Ctx, enemy: Enemy) => {
		ctx.save();
		ctx.translate(enemy.x, enemy.y);

		if (enemy.hitTime > 0) {
			ctx.globalAlpha = 0.5;
		}

		switch (enemy.kind) {
			case "dart":
				drawDart(ctx);
				break;
			case "hunter":
				drawHunter(ctx);
				break;
			case "courier":
				drawCourier(ctx);
				break;
			case "gunship":
				drawGunship(ctx, enemy.age);
				break;
			case "airship":
				drawAirship(ctx);
				break;
		}

		ctx.restore();
	},

	drawPlayerBullet: (ctx: Ctx, x: number, y: number) => {
		rect(ctx, "#fff3a6", x - 2, y - 7, 4, 14, 2);
	},

	drawEnemyBullet: (ctx: Ctx, x: number, y: number) => {
		ellipse(ctx, "#ff3b5c", x, y, 5, 5);
		ellipse(ctx, "#ffffff", x, y, 2.5, 2.5);
	},

	drawPowerUp: (ctx: Ctx, powerUp: PowerUp, time: number) => {
		const radius = 13 + Math.sin(time * 8) * 1.5;

		ellipse(ctx, "#ffffff", powerUp.x, powerUp.y, radius, radius);
		ellipse(ctx, "#1fa35c", powerUp.x, powerUp.y, radius - 3, radius - 3);
		rect(ctx, "#ffffff", powerUp.x - 6, powerUp.y - 2, 12, 4, 1);
		rect(ctx, "#ffffff", powerUp.x - 2, powerUp.y - 6, 4, 12, 1);
	},

	drawExplosion: (ctx: Ctx, explosion: Explosion) => {
		const [radius, alpha] = explosion.animation.results;

		ctx.save();
		ctx.globalAlpha = alpha;
		ellipse(ctx, "#ff7a1a", explosion.x, explosion.y, radius, radius);
		ellipse(ctx, "#ffe066", explosion.x, explosion.y, radius * 0.65, radius * 0.65);
		ellipse(ctx, "#ffffff", explosion.x, explosion.y, radius * 0.3, radius * 0.3);
		ctx.restore();
	},

	drawScenery: (ctx: Ctx, { kind, x, y, size }: Scenery) => {
		if (kind === "cloud") {
			ellipse(ctx, "#ffffff2e", x, y, size, size * 0.4);
			ellipse(ctx, "#ffffff2e", x - size * 0.4, y + size * 0.2, size * 0.6, size * 0.3);
			ellipse(ctx, "#ffffff2e", x + size * 0.3, y - size * 0.2, size * 0.5, size * 0.35);
			return;
		}

		ellipse(ctx, "#3fb6b8", x, y, size * 1.2, size * 0.9);
		ellipse(ctx, "#ecd9a0", x, y, size, size * 0.7);
		ellipse(ctx, "#4f9d5d", x - size * 0.1, y - size * 0.05, size * 0.75, size * 0.48);
		ellipse(ctx, "#3a7d49", x + size * 0.15, y - size * 0.1, size * 0.35, size * 0.25);
	},
};
