import { useEffect, useRef } from "react";

import type { ArenaType } from "./game/Arena";
import { Game } from "./game/Game";
import * as S from "./PageGame.styles";

type Props = {
	arenaType: ArenaType;
};

export const PageGame = ({ arenaType }: Props) => {
	const refBoard = useRef<HTMLDivElement>(null);

	useEffect(() => {
		let game: Game | null = null;

		if (refBoard.current) {
			game = new Game({
				board: refBoard.current,
				playersNames: ["Player Green", "Player Red"],
				arenaType: arenaType,
				onGameOver: () => {
					//on game over
				},
			});

			game.start();
		}

		return () => {
			game?.stop();
		};
	}, [arenaType]);

	return (
		<S.PageGame>
			<S.Board ref={refBoard} />
		</S.PageGame>
	);
};
