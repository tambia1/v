import { Button } from "@src/components/button/Button";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useEffect, useRef, useState } from "react";

import { Game, MAX_POWER } from "./game/Game";
import type { GameInfo } from "./game/Game.types";
import * as S from "./SkyAce.styles";

export const SkyAce = () => {
	const refBoard = useRef<HTMLDivElement>(null);
	const refGame = useRef<Game | null>(null);
	const [info, setInfo] = useState<GameInfo>({ status: "ready", score: 0, lives: 3, rolls: 3, wave: 0, power: 1 });

	useEffect(() => {
		if (!refBoard.current) {
			return;
		}

		const game = new Game({ board: refBoard.current, onChange: setInfo });
		refGame.current = game;

		return () => game.destroy();
	}, []);

	return (
		<S.SkyAce>
			<S.Board ref={refBoard} />

			{info.status !== "ready" && (
				<S.Info>
					<span>
						<T>{lang.skyAce.score}</T>: {info.score}
					</span>
					<span>
						<T>{lang.skyAce.wave}</T>: {info.wave}
					</span>
					<span>
						<T>{lang.skyAce.lives}</T>: {info.lives}
					</span>
					<span>
						<T>{lang.skyAce.power}</T>: {info.power}/{MAX_POWER}
					</span>
				</S.Info>
			)}

			{info.status === "playing" && (
				<S.Roll>
					<Button disabled={info.rolls === 0} onClick={() => refGame.current?.roll()}>
						<T>{lang.skyAce.roll}</T> {info.rolls}
					</Button>
				</S.Roll>
			)}

			{info.status !== "playing" && (
				<S.Menu>
					<S.Title>
						<T>{info.status === "ready" ? lang.skyAce.title : lang.skyAce.gameOver}</T>
					</S.Title>
					<T>{lang.skyAce.help}</T>
					<Button onClick={() => refGame.current?.start()}>
						<T>{lang.skyAce.start}</T>
					</Button>
				</S.Menu>
			)}
		</S.SkyAce>
	);
};
