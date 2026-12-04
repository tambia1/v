import { type PointerEvent, useRef } from "react";

import type { Direction } from "../../game/Game.types";
import * as S from "./Joystick.styles";
import { getDirection, getStick } from "./Joystick.utils";

type Props = {
	className?: string;
	isRotated: boolean;
	onChange: (direction: Direction) => void;
};

export const Joystick = ({ className, isRotated, onChange }: Props) => {
	const refKnob = useRef<HTMLDivElement>(null);

	const moveKnob = (x: number, y: number) => {
		if (refKnob.current) {
			refKnob.current.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
		}
	};

	const handleMove = (e: PointerEvent<HTMLDivElement>) => {
		if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
			return;
		}

		const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
		const stick = getStick(e.clientX - left - width / 2, e.clientY - top - height / 2, width / 2, isRotated);

		moveKnob(stick.x, stick.y);
		onChange(getDirection(stick));
	};

	const handleDown = (e: PointerEvent<HTMLDivElement>) => {
		e.currentTarget.setPointerCapture(e.pointerId);
		handleMove(e);
	};

	const handleRelease = () => {
		moveKnob(0, 0);
		onChange({ x: 0, y: 0 });
	};

	return (
		<S.Joystick className={className} onPointerDown={handleDown} onPointerMove={handleMove} onLostPointerCapture={handleRelease}>
			<S.Knob ref={refKnob} />
		</S.Joystick>
	);
};
