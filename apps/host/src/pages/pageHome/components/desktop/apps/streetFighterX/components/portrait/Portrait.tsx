import { useEffect, useRef } from "react";

import type { FighterData } from "../../game/Game.types";
import { Sprites } from "../../game/Sprites";
import * as S from "./Portrait.styles";

type Props = {
	className?: string;
	fighter: FighterData;
};

const SIZE = 160;

export const Portrait = ({ className, fighter }: Props) => {
	const refCanvas = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const ctx = refCanvas.current?.getContext("2d");

		if (ctx) {
			Sprites.drawPortrait(ctx, fighter, SIZE);
		}
	}, [fighter]);

	return <S.Portrait ref={refCanvas} className={className} width={SIZE} height={SIZE} />;
};
