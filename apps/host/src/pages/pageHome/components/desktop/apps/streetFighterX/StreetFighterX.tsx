import { useCallback, useEffect, useRef, useState } from "react";

import { Fight } from "./components/fight/Fight";
import { SelectFighter } from "./components/selectFighter/SelectFighter";
import { Splash } from "./components/splash/Splash";
import type { FighterData, Level } from "./game/Game.types";
import * as S from "./StreetFighterX.styles";

export const StreetFighterX = () => {
	const refRoot = useRef<HTMLDivElement>(null);
	const [isRotated, setIsRotated] = useState(false);
	const [isFighting, setIsFighting] = useState(false);
	const [player, setPlayer] = useState<FighterData | null>(null);
	const [opponent, setOpponent] = useState<FighterData | null>(null);
	const [level, setLevel] = useState<Level>("normal");
	const [isLoaded, setIsLoaded] = useState(false);

	const handleSplashOnFinish = useCallback(() => setIsLoaded(true), []);

	useEffect(() => {
		const root = refRoot.current;

		if (!root) {
			return;
		}

		const resizeObserver = new ResizeObserver(() => setIsRotated(root.clientHeight > root.clientWidth));
		resizeObserver.observe(root);

		return () => resizeObserver.disconnect();
	}, []);

	return (
		<S.StreetFighterX ref={refRoot}>
			<S.Stage $isRotated={isRotated}>
				{isFighting && player && opponent ? (
					<Fight player={player} opponent={opponent} level={level} isRotated={isRotated} onExit={() => setIsFighting(false)} />
				) : (
					<SelectFighter
						player={player}
						opponent={opponent}
						level={level}
						onSelectPlayer={setPlayer}
						onSelectOpponent={setOpponent}
						onSelectLevel={setLevel}
						onPlay={() => setIsFighting(true)}
					/>
				)}
			</S.Stage>
			{!isLoaded && <Splash onFinish={handleSplashOnFinish} />}
		</S.StreetFighterX>
	);
};
