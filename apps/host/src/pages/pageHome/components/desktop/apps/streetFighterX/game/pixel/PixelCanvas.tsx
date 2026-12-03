import type { Limb, Point, Ramp } from "./Pixel.types";

const LIGHT = { x: 0.4, y: -0.68, z: 0.61 };

const mixColors = (from: number, to: number, amount: number) => {
	const mixChannel = (shift: number) => {
		const a = (from >> shift) & 255;
		const b = (to >> shift) & 255;

		return Math.round(a + (b - a) * amount) << shift;
	};

	return mixChannel(16) | mixChannel(8) | mixChannel(0);
};

const brightenColor = (color: number, amount: number) => {
	const brightenChannel = (shift: number) => Math.min(Math.round(((color >> shift) & 255) * amount + 8), 255) << shift;

	return brightenChannel(16) | brightenChannel(8) | brightenChannel(0);
};

export const createRamp = (hex: string): Ramp => {
	const color = Number.parseInt(hex.slice(1), 16);

	return [mixColors(color, 0x1a0f2e, 0.68), mixColors(color, 0x2a1440, 0.4), color, brightenColor(color, 1.25), brightenColor(color, 1.5)];
};

export class PixelCanvas {
	public readonly pixels: Uint32Array;

	constructor(
		public readonly width: number,
		public readonly height: number,
		private readonly outline: number,
	) {
		this.pixels = new Uint32Array(width * height);
	}

	public get(x: number, y: number) {
		return x >= 0 && y >= 0 && x < this.width && y < this.height ? this.pixels[y * this.width + x] : 0;
	}

	public set(x: number, y: number, color: number) {
		if (x >= 0 && y >= 0 && x < this.width && y < this.height) {
			this.pixels[y * this.width + x] = color;
		}
	}

	public drawLimbs(limbs: Limb[]) {
		limbs.forEach((limb) => this.scanLimb(limb, 1, () => this.outline));
		limbs.forEach((limb) =>
			this.scanLimb(limb, 0, (nx, ny) => {
				const nz = Math.sqrt(Math.max(1 - nx * nx - ny * ny, 0));
				const light = (nx * LIGHT.x + ny * LIGHT.y + nz * LIGHT.z) * 0.62 + 0.34 + (limb.light ?? 0);
				const tone = Math.floor(light * limb.ramp.length);

				return limb.ramp[Math.min(Math.max(tone, 0), limb.ramp.length - 1)];
			}),
		);
	}

	public drawLine(from: Point, to: Point, getColor: (color: number) => number) {
		const steps = Math.max(Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))), 1);

		for (let i = 0; i <= steps; i++) {
			const x = Math.round(from.x + ((to.x - from.x) * i) / steps);
			const y = Math.round(from.y + ((to.y - from.y) * i) / steps);
			const color = this.get(x, y);

			if (color !== 0 && color !== this.outline) {
				this.set(x, y, getColor(color));
			}
		}
	}

	public drawBitmap(rows: string[], colors: Record<string, number>, pivot: Point, position: Point, angle: number) {
		const cos = Math.cos(angle);
		const sin = Math.sin(angle);
		const size = Math.ceil(Math.hypot(rows[0].length, rows.length));

		for (let dy = -size; dy <= size; dy++) {
			for (let dx = -size; dx <= size; dx++) {
				const column = Math.round(dx * cos + dy * sin + pivot.x);
				const row = Math.round(-dx * sin + dy * cos + pivot.y);
				const color = colors[rows[row]?.[column]];

				if (color !== undefined) {
					this.set(Math.round(position.x) + dx, Math.round(position.y) + dy, color);
				}
			}
		}
	}

	private scanLimb({ from, to, fromRadius, toRadius }: Limb, border: number, getColor: (nx: number, ny: number) => number) {
		const maxRadius = Math.max(fromRadius, toRadius) + border;
		const dx = to.x - from.x;
		const dy = to.y - from.y;
		const length = dx * dx + dy * dy;

		for (let y = Math.floor(Math.min(from.y, to.y) - maxRadius); y <= Math.max(from.y, to.y) + maxRadius; y++) {
			for (let x = Math.floor(Math.min(from.x, to.x) - maxRadius); x <= Math.max(from.x, to.x) + maxRadius; x++) {
				const along = length === 0 ? 0 : Math.min(Math.max(((x - from.x) * dx + (y - from.y) * dy) / length, 0), 1);
				const radius = fromRadius + (toRadius - fromRadius) * along;
				const nx = x - from.x - dx * along;
				const ny = y - from.y - dy * along;

				if (Math.hypot(nx, ny) <= radius + border) {
					this.set(x, y, getColor(nx / radius, ny / radius));
				}
			}
		}
	}
}
