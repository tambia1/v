import { MAP_SIZES, REGIONS, TERRAIN_STYLES } from "./Game.data";
import type { GameMap, RegionType, Spot } from "./Game.types";

export const createRandom = (seed: number) => {
	let s = seed >>> 0;

	return () => {
		s = (s * 1664525 + 1013904223) >>> 0;
		return s / 4294967296;
	};
};

export const createNoise = (random: () => number, cols: number, rows: number, step: number) => {
	const gw = Math.ceil(cols / step) + 2;
	const gh = Math.ceil(rows / step) + 2;
	const grid = Array.from({ length: gw * gh }, random);
	const smooth = (t: number) => t * t * (3 - 2 * t);

	return (x: number, y: number) => {
		const gx = x / step;
		const gy = y / step;
		const x0 = Math.floor(gx);
		const y0 = Math.floor(gy);
		const tx = smooth(gx - x0);
		const ty = smooth(gy - y0);
		const v = (i: number, j: number) => grid[(y0 + j) * gw + x0 + i];

		return (v(0, 0) * (1 - tx) + v(1, 0) * tx) * (1 - ty) + (v(0, 1) * (1 - tx) + v(1, 1) * tx) * ty;
	};
};

const hash = (text: string) => text.split("").reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);

const isPlain = (cell: string | undefined) => cell === "." || cell === "," || cell === "s";

export const generateMap = (region: RegionType): GameMap => {
	const { terrain, size, water } = REGIONS[region];
	const style = TERRAIN_STYLES[terrain];
	const [cols, rows] = MAP_SIZES[size];
	const random = createRandom(hash(region));
	const height = createNoise(random, cols, rows, 7);
	const detail = createNoise(random, cols, rows, 3);
	const woods = createNoise(random, cols, rows, 4);
	const ground = createNoise(random, cols, rows, 5);
	const cells = Array.from({ length: rows }, () => Array.from({ length: cols }, () => "."));
	const all = cells.flatMap((row, r) => row.map((_, c) => ({ c, r })));
	const set = (c: number, r: number, cell: string) => {
		if (cells[r]?.[c] !== undefined) cells[r][c] = cell;
	};

	if (water === "coast") {
		const isTop = random() < 0.5;
		all.forEach(({ c, r }) => {
			const depth = rows * (0.14 + height(c, 0) * 0.14);
			if ((isTop ? r : rows - 1 - r) < depth) set(c, r, "~");
		});
	} else if (water === "river") {
		all.forEach(({ c, r }) => {
			const center = cols / 2 + (height(0, r) - 0.5) * cols * 0.3;
			if (Math.abs(c - center) < 1.2 + detail(c, r) * 0.8) set(c, r, "~");
		});
	} else {
		const lake = (c: number, r: number) => height(c, r) * 0.8 + detail(c, r) * 0.2;
		const limit = all.map(({ c, r }) => lake(c, r)).sort((a, b) => a - b)[Math.floor(all.length * 0.09)];
		all.forEach(({ c, r }) => lake(c, r) < limit && set(c, r, "~"));
	}

	const fill = (cell: string, share: number, score: (c: number, r: number) => number) => {
		const free = all.filter(({ c, r }) => cells[r][c] === ".").sort((a, b) => score(b.c, b.r) - score(a.c, a.r));
		free.slice(0, Math.floor(all.length * share)).forEach(({ c, r }) => set(c, r, cell));
	};

	fill("^", style.mountains, (c, r) => height(c, r) * 0.7 + detail(c, r) * 0.3);
	fill("T", style.forest, (c, r) => woods(c, r) * 0.8 + detail(c, r) * 0.2);
	all.forEach(({ c, r }) => cells[r][c] === "." && ground(c, r) > 0.62 && set(c, r, ","));

	all.forEach(({ c, r }) => {
		if (cells[r][c] !== "~" && cells[r][c] !== "^") {
			const nearWater = [-1, 0, 1].some((dr) => [-1, 0, 1].some((dc) => cells[r + dr]?.[c + dc] === "~"));
			if (nearWater) set(c, r, "s");
		}
	});

	for (let i = 0; i < style.fields * ((cols * rows) / 100); i++) {
		const w = 3 + Math.floor(random() * 4);
		const h = 2 + Math.floor(random() * 3);
		const c0 = Math.floor(random() * (cols - w));
		const r0 = Math.floor(random() * (rows - h));
		let isFree = true;

		for (let r = r0 - 1; r <= r0 + h; r++) for (let c = c0 - 1; c <= c0 + w; c++) if (cells[r]?.[c] !== undefined && !isPlain(cells[r][c])) isFree = false;
		if (isFree) for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) set(c, r, "f");
	}

	const mid = Math.floor(rows / 2) - 1;
	const bases: Spot[] = [
		{ col: 3, row: mid },
		{ col: cols - 5, row: mid },
	];

	bases.forEach((base) => {
		for (let r = base.row - 6; r <= base.row + 7; r++)
			for (let c = base.col - 6; c <= base.col + 7; c++) if (Math.hypot(c - base.col - 0.5, r - base.row - 0.5) < 6) set(c, r, ".");
	});

	const oilSpots: Spot[] = [];
	const addOil = (col: number, row: number) => {
		for (let r = row - 1; r <= row + 2; r++) for (let c = col - 1; c <= col + 2; c++) if (cells[r]?.[c] === undefined || cells[r][c] === "~") return false;
		if (oilSpots.some((s) => Math.abs(s.col - col) < 4 && Math.abs(s.row - row) < 4)) return false;
		oilSpots.push({ col, row });
		return true;
	};

	bases.forEach((base) => {
		addOil(base.col, base.row - 4);
		addOil(base.col, base.row + 4);
	});

	for (let tries = 0, pairs = 0; tries < 400 && pairs < Math.round((cols * rows) / 600); tries++) {
		const col = 11 + Math.floor(random() * (cols / 2 - 12));
		const row = 1 + Math.floor(random() * (rows - 3));

		if (addOil(col, row)) {
			if (addOil(cols - 2 - col, rows - 2 - row)) pairs++;
			else oilSpots.pop();
		}
	}

	const road: Spot[] = [];
	const toLand = (col: number, row: number) => {
		let r = row;
		while (water === "coast" && cells[r]?.[col] === "~" && r !== mid) r += Math.sign(mid - r);
		return { col, row: r };
	};
	const waypoints = [
		{ col: bases[0].col + 4, row: bases[0].row + 2 },
		toLand(Math.round(cols * 0.35), Math.round(rows * (0.2 + random() * 0.6))),
		toLand(Math.round(cols * 0.65), Math.round(rows * (0.2 + random() * 0.6))),
		{ col: bases[1].col - 2, row: bases[1].row + 2 },
	];
	let c = waypoints[0].col;
	let r = waypoints[0].row;

	waypoints.slice(1).forEach(({ col: tc, row: tr }) => {
		while (c !== tc || r !== tr) {
			road.push({ col: c, row: r });
			const k = random();
			const dc = c !== tc && (r === tr || k < 0.75) ? Math.sign(tc - c) : 0;
			const dr = r !== tr && (c === tc || k > 0.35) ? Math.sign(tr - r) : 0;

			if (dc && dr) road.push({ col: c + dc, row: r });
			c += dc;
			r += dr;
		}
	});

	road.push({ col: c, row: r });
	road.forEach((s) => set(s.col, s.row, cells[s.row][s.col] === "~" ? "b" : "="));
	oilSpots.forEach((s) => {
		for (let r = s.row - 1; r <= s.row + 2; r++) for (let c = s.col - 1; c <= s.col + 2; c++) if (!"=b~".includes(cells[r][c])) set(c, r, ".");
	});

	return { cols, rows, cells: cells.map((row) => row.join("")), bases, oilSpots, road, seed: hash(region) };
};
