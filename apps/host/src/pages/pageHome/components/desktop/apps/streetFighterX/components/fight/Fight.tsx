import { Button } from "@src/components/button/Button";
import { Modal } from "@src/components/modal/Modal";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useEffect, useRef, useState } from "react";

import { Game } from "../../game/Game";
import type { AttackButton, FighterData, GameInfo, Level } from "../../game/Game.types";
import { MAX_HEALTH } from "../../game/Game.utils";
import { Joystick } from "../joystick/Joystick";
import * as S from "./Fight.styles";
import { getRandomBackground } from "./Fight.utils";

type Props = {
	player: FighterData;
	opponent: FighterData;
	level: Level;
	isRotated: boolean;
	onExit: () => void;
};

const BUTTONS: AttackButton[] = ["leftPunch", "rightPunch", "leftKick", "rightKick"];

export const Fight = ({ player, opponent, level, isRotated, onExit }: Props) => {
	const refBoard = useRef<HTMLDivElement>(null);
	const refGame = useRef<Game | null>(null);
	const [background, setBackground] = useState(() => getRandomBackground(opponent.country));
	const [info, setInfo] = useState<GameInfo>({ status: "round", round: 1, time: 0, health: [MAX_HEALTH, MAX_HEALTH], wins: [0, 0] });

	useEffect(() => {
		if (!refBoard.current) {
			return;
		}

		const game = new Game({ board: refBoard.current, fighters: [player, opponent], level, onChange: setInfo });
		refGame.current = game;
		game.start();

		return () => game.stop();
	}, [player, opponent, level]);

	const handleRematch = () => {
		setBackground(getRandomBackground(opponent.country, background));
		refGame.current?.restart();
	};

	return (
		<S.Fight>
			<S.Board ref={refBoard} $background={background} />

			<S.Hud>
				<S.Side $isOpponent={false}>
					<S.Health>
						<S.HealthValue $percent={(info.health[0] / MAX_HEALTH) * 100} $isOpponent={false} />
					</S.Health>
					<S.Label>
						{player.name} <S.Wins>{"★".repeat(info.wins[0])}</S.Wins>
					</S.Label>
				</S.Side>
				<S.Time>{info.time}</S.Time>
				<S.Side $isOpponent>
					<S.Health>
						<S.HealthValue $percent={(info.health[1] / MAX_HEALTH) * 100} $isOpponent />
					</S.Health>
					<S.Label>
						<S.Wins>{"★".repeat(info.wins[1])}</S.Wins> {opponent.name}
					</S.Label>
				</S.Side>
			</S.Hud>

			{info.status !== "fight" && info.status !== "over" && (
				<S.Message>
					<Modal.Box.Root>
						<Modal.Box.Content
							title={
								<S.MessageText>
									{info.status === "round" && (
										<>
											<T>{lang.streetFighterX.round}</T> {info.round}
										</>
									)}
									{info.status === "ready" && <T>{lang.streetFighterX.fight}</T>}
									{info.status === "ko" && <T>{lang.streetFighterX.ko}</T>}
									{info.status === "timeUp" && <T>{lang.streetFighterX.timeUp}</T>}
								</S.MessageText>
							}
						/>
					</Modal.Box.Root>
				</S.Message>
			)}

			{info.status === "over" ? (
				<S.Menu>
					<S.MenuTitle>
						<T>{info.wins[0] > info.wins[1] ? lang.streetFighterX.win : lang.streetFighterX.lose}</T>
					</S.MenuTitle>
					<S.MenuButtons>
						<Button onClick={handleRematch}>
							<T>{lang.streetFighterX.rematch}</T>
						</Button>
						<Button onClick={onExit}>
							<T>{lang.streetFighterX.changeFighters}</T>
						</Button>
					</S.MenuButtons>
				</S.Menu>
			) : (
				<>
					<S.Move>
						<Joystick isRotated={isRotated} onChange={(direction) => refGame.current?.setDirection(direction)} />
					</S.Move>
					<S.Attacks>
						{BUTTONS.map((button) => (
							<S.Attack
								key={button}
								type="button"
								$button={button}
								onPointerDown={() => refGame.current?.press(button)}
								onPointerUp={() => refGame.current?.release(button)}
								onPointerLeave={() => refGame.current?.release(button)}
								onPointerCancel={() => refGame.current?.release(button)}
							>
								<T>{lang.streetFighterX[button]}</T>
							</S.Attack>
						))}
					</S.Attacks>
				</>
			)}
		</S.Fight>
	);
};
