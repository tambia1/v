import { REGIONS, TERRAIN_STYLES } from "./Game.data";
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
	const { terrain, size, layout } = REGIONS[region];
	const style = TERRAIN_STYLES[terrain];
	const [cols, rows] = size;
	const isWide = cols >= rows;
	const length = isWide ? cols : rows;
	const random = createRandom(hash(region));
	const height = createNoise(random, cols, rows, 7);
	const detail = createNoise(random, cols, rows, 3);
	const woods = createNoise(random, cols, rows, 4);
	const ground = createNoise(random, cols, rows, 5);
	const edge = createNoise(random, cols, rows, 6);
	const cells = Array.from({ length: rows }, () => Array.from({ length: cols }, () => "."));
	const all = cells.flatMap((row, r) => row.map((_, c) => ({ c, r })));
	const set = (c: number, r: number, cell: string) => {
		if (cells[r]?.[c] !== undefined) cells[r][c] = cell;
	};
	const toUv = (c: number, r: number) => (isWide ? { u: (c + 0.5) / cols, v: (r + 0.5) / rows } : { u: (r + 0.5) / rows, v: (c + 0.5) / cols });
	const toSpot = (u: number, v: number) =>
		isWide ? { col: Math.floor(u * cols), row: Math.floor(v * rows) } : { col: Math.floor(v * cols), row: Math.floor(u * rows) };
	const side = random() < 0.5 ? 0 : 1;
	const blob = (u: number, v: number, cu: number, cv: number, ru: number, rv: number, c: number, r: number) =>
		((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2 > 1 + (edge(c, r) - 0.5) * 0.9;

	const isWater = (c: number, r: number) => {
		const { u, v } = toUv(c, r);
		const n = edge(c, r) - 0.5;
		const across = side ? 1 - v : v;

		if (layout === "coast") return across < 0.16 + edge(isWide ? c : 0, isWide ? 0 : r) * 0.16;
		if (layout === "river") return Math.abs(u - 0.5 - (edge(isWide ? 0 : c, isWide ? r : 0) - 0.5) * 0.3) * length < 1.3 + detail(c, r) * 0.9;
		if (layout === "island") return blob(u, v, 0.5, 0.5, 0.5, 0.42, c, r);
		if (layout === "islands") return blob(u, v, 0.25, 0.5, 0.21, 0.44, c, r) && blob(u, v, 0.75, 0.5, 0.21, 0.44, c, r);
		if (layout === "peninsula") return Math.abs(v - 0.5) > 0.27 + n * 0.12;
		if (layout === "bay") return Math.hypot((u - 0.5) * 1.4, across) < 0.34 + n * 0.12;
		return false;
	};

	all.forEach(({ c, r }) => isWater(c, r) && set(c, r, "~"));

	if (layout === "lakes") {
		const lake = (c: number, r: number) => height(c, r) * 0.8 + detail(c, r) * 0.2;
		const limit = all.map(({ c, r }) => lake(c, r)).sort((a, b) => a - b)[Math.floor(all.length * 0.09)];
		all.forEach(({ c, r }) => lake(c, r) < limit && set(c, r, "~"));
	}

	if (style.ridge) {
		all.forEach(({ c, r }) => {
			const { u, v } = toUv(c, r);
			const isPass = Math.abs(v - 0.3) < 0.06 || Math.abs(v - 0.72) < 0.06;
			if (cells[r][c] === "." && !isPass && Math.abs(u - 0.5 - (edge(c, r) - 0.5) * 0.12) * length < 1.6 + detail(c, r) * 1.6) set(c, r, "^");
		});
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

	const inset = layout === "island" || layout === "islands" ? 0.12 : 4 / length;
	const bases: Spot[] = [toSpot(inset, 0.5), toSpot(1 - inset, 0.5)].map((s) => ({ col: s.col - 1, row: s.row - 1 }));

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
		if (isWide) {
			addOil(base.col, base.row - 4);
			addOil(base.col, base.row + 4);
		} else {
			addOil(base.col - 4, base.row);
			addOil(base.col + 4, base.row);
		}
	});

	for (let tries = 0, pairs = 0; tries < 600 && pairs < Math.round((cols * rows) / 600); tries++) {
		const spot = toSpot(inset + 0.1 + random() * (0.4 - inset), 0.06 + random() * 0.88);

		if (addOil(spot.col, spot.row)) {
			if (addOil(cols - 2 - spot.col, rows - 2 - spot.row)) pairs++;
			else oilSpots.pop();
		}
	}

	const road: Spot[] = [];
	const toLand = (u: number, v: number) => {
		let vv = v;
		while (cells[toSpot(u, vv).row]?.[toSpot(u, vv).col] === "~" && Math.abs(vv - 0.5) > 0.02) vv += Math.sign(0.5 - vv) * 0.02;
		return toSpot(u, vv);
	};
	const start = toSpot(inset + 3 / length, 0.5);
	const end = toSpot(1 - inset - 3 / length, 0.5);
	const waypoints = [start, toLand(0.35, 0.25 + random() * 0.5), toLand(0.65, 0.25 + random() * 0.5), end];
	let c = waypoints[0].col;
	let r = waypoints[0].row;

	waypoints.slice(1).forEach(({ col: tc, row: tr }) => {
		while (c !== tc || r !== tr) {
			road.push({ col: c, row: r });
			const k = random();
			const dc = c !== tc && (r === tr || k < 0.7) ? Math.sign(tc - c) : 0;
			const dr = r !== tr && (c === tc || k > 0.3) ? Math.sign(tr - r) : 0;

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
