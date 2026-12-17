import { CELL } from "./Game.data";

export type Point = { x: number; y: number };

export const distance = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x1 - x2, y1 - y2);

export const toCell = (v: number) => Math.floor(v / CELL);

export const cellCenter = (c: number) => c * CELL + CELL / 2;

export const findPath = (cols: number, rows: number, isOpen: (c: number, r: number) => boolean, from: Point, to: Point): Point[] => {
	const start = from.y * cols + from.x;
	let goal = to.y * cols + to.x;

	if (!isOpen(to.x, to.y)) {
		let best = -1;
		let bestD = Infinity;

		for (let r = Math.max(0, to.y - 4); r <= Math.min(rows - 1, to.y + 4); r++) {
			for (let c = Math.max(0, to.x - 4); c <= Math.min(cols - 1, to.x + 4); c++) {
				const d = Math.hypot(c - to.x, r - to.y) + Math.hypot(c - from.x, r - from.y) * 0.01;

				if (isOpen(c, r) && d < bestD) {
					bestD = d;
					best = r * cols + c;
				}
			}
		}

		if (best < 0) {
			return [];
		}

		goal = best;
	}

	if (start === goal) {
		return [];
	}

	const gx = goal % cols;
	const gy = Math.floor(goal / cols);
	const g = new Float32Array(cols * rows).fill(Infinity);
	const parent = new Int32Array(cols * rows).fill(-1);
	const closed = new Uint8Array(cols * rows);
	const heap: { i: number; f: number }[] = [];

	const push = (i: number, f: number) => {
		heap.push({ i, f });
		let k = heap.length - 1;

		while (k > 0) {
			const p = (k - 1) >> 1;

			if (heap[p].f <= heap[k].f) {
				break;
			}

			[heap[p], heap[k]] = [heap[k], heap[p]];
			k = p;
		}
	};

	const pop = () => {
		const top = heap[0];
		const last = heap.pop();

		if (heap.length > 0 && last) {
			heap[0] = last;
			let k = 0;

			for (;;) {
				const l = k * 2 + 1;
				const r = l + 1;
				let m = k;

				if (l < heap.length && heap[l].f < heap[m].f) m = l;
				if (r < heap.length && heap[r].f < heap[m].f) m = r;
				if (m === k) break;

				[heap[m], heap[k]] = [heap[k], heap[m]];
				k = m;
			}
		}

		return top;
	};

	const h = (c: number, r: number) => {
		const dx = Math.abs(c - gx);
		const dy = Math.abs(r - gy);
		return dx + dy - 0.59 * Math.min(dx, dy);
	};

	g[start] = 0;
	push(start, h(from.x, from.y));

	while (heap.length > 0) {
		const { i } = pop();

		if (closed[i]) {
			continue;
		}

		if (i === goal) {
			break;
		}

		closed[i] = 1;
		const c = i % cols;
		const r = Math.floor(i / cols);

		for (let dy = -1; dy <= 1; dy++) {
			for (let dx = -1; dx <= 1; dx++) {
				if (dx === 0 && dy === 0) {
					continue;
				}

				const nc = c + dx;
				const nr = r + dy;

				if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || !isOpen(nc, nr)) {
					continue;
				}

				if (dx !== 0 && dy !== 0 && (!isOpen(c + dx, r) || !isOpen(c, r + dy))) {
					continue;
				}

				const ni = nr * cols + nc;
				const ng = g[i] + (dx !== 0 && dy !== 0 ? 1.41 : 1);

				if (ng < g[ni]) {
					g[ni] = ng;
					parent[ni] = i;
					push(ni, ng + h(nc, nr));
				}
			}
		}
	}

	if (parent[goal] < 0) {
		return [];
	}

	const path: Point[] = [];

	for (let i = goal; i !== start; i = parent[i]) {
		path.push({ x: i % cols, y: Math.floor(i / cols) });
	}

	return path.reverse();
};
