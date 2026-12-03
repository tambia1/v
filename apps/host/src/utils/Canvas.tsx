export const getCanvas = (canvasElement: HTMLCanvasElement | null) => {
	const element = canvasElement?.getContext("2d");
	const canvas = element?.canvas;
	const ctx = canvas?.getContext("2d");

	const resizeObserver = new ResizeObserver((entries) => {
		const rect = entries[0].target;

		console.log(rect);

		// ctx.width = rect.offsetWidth;
		// ctx.height = rect.offsetHeight;
	});

	resizeObserver.observe(canvasElement?.parentElement as Element);

	return ctx;
};

export const hex2rgba = (hexa: string) => {
	const r = Number.parseInt(hexa.slice(1, 3), 16);
	const g = Number.parseInt(hexa.slice(3, 5), 16);
	const b = Number.parseInt(hexa.slice(5, 7), 16);
	const a = Number.parseInt(hexa.slice(7, 9), 16) / 255;

	return `rgba(${r}, ${g}, ${b}, ${a})`;
};

export const drawCube = (
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	wx: number,
	wy: number,
	h: number,
	hexColor1: string,
	hexColor2: string,
	hexColor3: string,
	hexColor4: string,
) => {
	const color1 = hex2rgba(hexColor1);
	const color2 = hex2rgba(hexColor2);
	const color3 = hex2rgba(hexColor3);
	const color4 = hex2rgba(hexColor4);

	ctx.save();
	ctx.translate(0.5, 0.5);

	ctx.beginPath();
	ctx.moveTo(x, y);
	ctx.lineTo(x - wx, y - wx * 0.5);
	ctx.lineTo(x - wx, y - h - wx * 0.5);
	ctx.lineTo(x, y - h * 1);
	ctx.closePath();
	ctx.fillStyle = color1;
	ctx.strokeStyle = color4;
	ctx.stroke();
	ctx.fill();

	ctx.beginPath();
	ctx.moveTo(x, y);
	ctx.lineTo(x + wy, y - wy * 0.5);
	ctx.lineTo(x + wy, y - h - wy * 0.5);
	ctx.lineTo(x, y - h * 1);
	ctx.closePath();
	ctx.fillStyle = color2;
	ctx.strokeStyle = color4;
	ctx.stroke();
	ctx.fill();

	ctx.beginPath();
	ctx.moveTo(x, y - h);
	ctx.lineTo(x - wx, y - h - wx * 0.5);
	ctx.lineTo(x - wx + wy, y - h - (wx * 0.5 + wy * 0.5));
	ctx.lineTo(x + wy, y - h - wy * 0.5);
	ctx.closePath();
	ctx.fillStyle = color3;
	ctx.strokeStyle = color4;
	ctx.stroke();
	ctx.fill();

	ctx.restore();
};

export const UtilsCanvas = {
	rectRound: (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) => {
		ctx.beginPath();
		ctx.moveTo(x + radius, y);
		ctx.lineTo(x + width - radius, y);
		ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
		ctx.lineTo(x + width, y + height - radius);
		ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
		ctx.lineTo(x + radius, y + height);
		ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
		ctx.lineTo(x, y + radius);
		ctx.quadraticCurveTo(x, y, x + radius, y);
		ctx.closePath();
	},

	createImageData: (ctx: CanvasRenderingContext2D, width: number, height: number) => {
		return ctx.createImageData(width, height);
	},

	drawImageData: (ctx: CanvasRenderingContext2D, imageData: ImageData, x: number, y: number) => {
		ctx.putImageData(imageData, x, y);
	},

	putPixel: (ctx: CanvasRenderingContext2D, image: ImageData, x: number, y: number, r: number, g: number, b: number, a: number) => {
		const index = 4 * (ctx.canvas.width * y + x);

		image.data[index + 0] = r;
		image.data[index + 1] = g;
		image.data[index + 2] = b;
		image.data[index + 3] = a;
	},
};
