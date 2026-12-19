import { CELL } from "./Game.data";
import { createNoise, createRandom } from "./Game.map";
import type { GameMap } from "./Game.types";

const TEXTURE = 512;
const PROP = 320;
const MASK = 8;
const CHUNK = 1024;
const MAX_PIXELS = 12_000_000;

const LAYERS = [
	{ cells: "~b", texture: 6, soft: 0.5 },
	{ cells: "s", texture: 5, soft: 0.8 },
	{ cells: ",T", texture: 1, soft: 1.4 },
	{ cells: "f", texture: 4, soft: 0.25 },
	{ cells: "^", texture: 3, soft: 0.7 },
	{ cells: "=b", texture: 2, soft: 0.35 },
];

const PROPS = { trees: [0, 1, 2, 3, 4, 5], bushes: [6, 7], hills: [8, 9], boulders: [10, 11] };

const createCanvas = (width: number, height: number) => {
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width));
	canvas.height = Math.max(1, Math.round(height));
	return canvas;
};

const getContext = (canvas: HTMLCanvasElement) => canvas.getContext("2d") as CanvasRenderingContext2D;

const createTexture = (strip: HTMLImageElement, index: number) => {
	const half = TEXTURE / 2;
	const canvas = createCanvas(TEXTURE, TEXTURE);
	const ctx = getContext(canvas);

	for (let x = -half; x < TEXTURE; x += TEXTURE) {
		for (let y = -half; y < TEXTURE; y += TEXTURE) {
			ctx.drawImage(strip, index * TEXTURE, 0, TEXTURE, TEXTURE, x, y, TEXTURE, TEXTURE);
		}
	}

	const top = createCanvas(TEXTURE, TEXTURE);
	const tctx = getContext(top);
	tctx.drawImage(strip, index * TEXTURE, 0, TEXTURE, TEXTURE, 0, 0, TEXTURE, TEXTURE);
	tctx.globalCompositeOperation = "destination-in";
	const gradient = tctx.createRadialGradient(half, half, TEXTURE * 0.18, half, half, half);
	gradient.addColorStop(0, "#000");
	gradient.addColorStop(1, "#0000");
	tctx.fillStyle = gradient;
	tctx.fillRect(0, 0, TEXTURE, TEXTURE);
	ctx.drawImage(top, 0, 0);

	return canvas;
};

const createMask = (map: GameMap, cells: string, soft: number) => {
	const width = map.cols * MASK;
	const height = map.rows * MASK;
	const random = createRandom(map.seed + cells.charCodeAt(0));
	const fine = createNoise(random, width, height, 3);
	const coarse = createNoise(random, width, height, 10);
	const blocks = createCanvas(map.cols, map.rows);
	const bctx = getContext(blocks);
	const mask = createCanvas(width, height);
	const ctx = getContext(mask);
	const isRoad = cells.includes("=");

	bctx.fillStyle = "#fff";
	map.cells.forEach((row, r) => row.split("").forEach((cell, c) => !isRoad && cells.includes(cell) && bctx.fillRect(c, r, 1, 1)));

	ctx.filter = `blur(${MASK * 0.6 * soft}px)`;
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(blocks, 0, 0, width, height);

	if (isRoad && map.road.length > 1) {
		const points = map.road.filter((_, i, list) => i % 3 === 0 || i === list.length - 1).map((s) => [(s.col + 0.5) * MASK, (s.row + 0.5) * MASK] as const);
		ctx.strokeStyle = "#fff";
		ctx.lineWidth = MASK * 0.9;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
		ctx.beginPath();
		ctx.moveTo(points[0][0], points[0][1]);

		for (let i = 1; i < points.length - 1; i++) {
			ctx.quadraticCurveTo(points[i][0], points[i][1], (points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2);
		}

		ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
		ctx.stroke();
	}

	ctx.filter = "none";
	const data = ctx.getImageData(0, 0, width, height);

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			const a = data.data[i + 3] / 255 + (fine(x, y) - 0.5) * 0.5 * soft + (coarse(x, y) - 0.5) * 0.3 * soft;
			data.data[i] = 255;
			data.data[i + 1] = 255;
			data.data[i + 2] = 255;
			data.data[i + 3] = Math.max(0, Math.min(1, (a - 0.5) / (0.12 * soft) + 0.5)) * 255;
		}
	}

	ctx.putImageData(data, 0, 0);
	return mask;
};

const placeProps = (map: GameMap) => {
	const random = createRandom(map.seed + 9);
	const pick = (list: number[]) => list[Math.floor(random() * list.length)];
	const props: { index: number; x: number; y: number; size: number }[] = [];
	const taken = new Set<number>();
	const cellAt = (c: number, r: number) => map.cells[r]?.[c];
	const isKept = (c: number, r: number) =>
		map.bases.some((b) => Math.hypot(c - b.col - 0.5, r - b.row - 0.5) < 6) ||
		map.oilSpots.some((s) => c >= s.col - 1 && c <= s.col + 2 && r >= s.row - 1 && r <= s.row + 2);

	map.cells.forEach((row, r) =>
		row.split("").forEach((cell, c) => {
			if (cell === "T") {
				const count = 2 + Math.floor(random() * 2);

				for (let i = 0; i < count; i++) {
					props.push({
						index: pick(PROPS.trees),
						x: (c + 0.15 + random() * 0.7) * CELL,
						y: (r + 0.25 + random() * 0.7) * CELL,
						size: CELL * (1.7 + random() * 0.6),
					});
				}
			} else if (cell === "^" && !taken.has(r * map.cols + c)) {
				const isBlock = cellAt(c + 1, r) === "^" && cellAt(c, r + 1) === "^" && cellAt(c + 1, r + 1) === "^" && !taken.has(r * map.cols + c + 1);

				if (isBlock) {
					[0, 1].forEach((dr) => [0, 1].forEach((dc) => taken.add((r + dr) * map.cols + c + dc)));
					props.push({ index: pick(PROPS.hills), x: (c + 1 + (random() - 0.5) * 0.3) * CELL, y: (r + 2.05) * CELL, size: CELL * (3 + random() * 0.4) });
				} else {
					props.push({ index: pick(PROPS.hills), x: (c + 0.5) * CELL, y: (r + 1.05) * CELL, size: CELL * (1.8 + random() * 0.3) });
				}
			} else if ((cell === "." || cell === ",") && !isKept(c, r)) {
				const roll = random();

				if (roll < 0.04) {
					const isBush = random() < 0.5;
					props.push({
						index: pick(isBush ? PROPS.bushes : PROPS.trees),
						x: (c + 0.5) * CELL,
						y: (r + 0.85) * CELL,
						size: CELL * ((isBush ? 0.8 : 1.6) + random() * 0.5),
					});
				} else if (roll < 0.055) {
					props.push({ index: pick(PROPS.boulders), x: (c + 0.5) * CELL, y: (r + 0.85) * CELL, size: CELL * 0.9 });
				}
			}
		}),
	);

	return props.sort((a, b) => a.y - b.y);
};

export const renderTerrain = (map: GameMap, ground: HTMLImageElement, props: HTMLImageElement) => {
	const worldWidth = map.cols * CELL;
	const worldHeight = map.rows * CELL;
	const scale = Math.min(2, Math.sqrt(MAX_PIXELS / (worldWidth * worldHeight)));
	const canvas = createCanvas(worldWidth * scale, worldHeight * scale);
	const ctx = getContext(canvas);
	const chunk = createCanvas(CHUNK, CHUNK);
	const cctx = getContext(chunk);
	const textures = Array.from({ length: 7 }, (_, i) => createTexture(ground, i));
	const textureScale = (4 * CELL * scale) / TEXTURE;

	const paint = (target: CanvasRenderingContext2D, texture: number, x: number, y: number, width: number, height: number) => {
		const pattern = target.createPattern(textures[texture], "repeat");

		if (pattern) {
			pattern.setTransform(new DOMMatrix().translate(-x, -y).scale(textureScale));
			target.fillStyle = pattern;
			target.fillRect(0, 0, width, height);
		}
	};

	ctx.save();
	paint(ctx, 0, 0, 0, canvas.width, canvas.height);
	ctx.restore();

	LAYERS.forEach((layer) => {
		const mask = createMask(map, layer.cells, layer.soft);
		const mx = mask.width / canvas.width;
		const my = mask.height / canvas.height;

		for (let y = 0; y < canvas.height; y += CHUNK) {
			for (let x = 0; x < canvas.width; x += CHUNK) {
				const w = Math.min(CHUNK, canvas.width - x);
				const h = Math.min(CHUNK, canvas.height - y);
				cctx.globalCompositeOperation = "source-over";
				cctx.clearRect(0, 0, CHUNK, CHUNK);
				cctx.imageSmoothingEnabled = true;
				cctx.drawImage(mask, x * mx, y * my, w * mx, h * my, 0, 0, w, h);
				cctx.globalCompositeOperation = "source-in";
				paint(cctx, layer.texture, x, y, w, h);
				ctx.drawImage(chunk, 0, 0, w, h, x, y, w, h);
			}
		}
	});

	const silhouette = createCanvas(props.width, props.height);
	const sictx = getContext(silhouette);
	sictx.drawImage(props, 0, 0);
	sictx.globalCompositeOperation = "source-in";
	sictx.fillStyle = "#000";
	sictx.fillRect(0, 0, silhouette.width, silhouette.height);

	const shadow = createCanvas(props.width, props.height);
	const sctx = getContext(shadow);
	sctx.filter = "blur(6px)";
	sctx.drawImage(silhouette, 0, 0);

	ctx.scale(scale, scale);
	placeProps(map).forEach((p) => {
		const left = p.x - p.size / 2;
		ctx.save();
		ctx.globalAlpha = 0.38;
		ctx.transform(1, 0, -0.7, -0.45, left + 0.7 * p.size, p.y + 0.45 * p.size);
		ctx.drawImage(shadow, p.index * PROP, 0, PROP, PROP, 0, 0, p.size, p.size);
		ctx.restore();
		ctx.drawImage(props, p.index * PROP, 0, PROP, PROP, left, p.y - p.size, p.size, p.size);
	});

	return canvas;
};

export const renderMinimap = (terrain: HTMLCanvasElement, width: number, height: number) => {
	const canvas = createCanvas(width * 2, height * 2);
	const ctx = getContext(canvas);
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(terrain, 0, 0, canvas.width, canvas.height);
	return canvas;
};
