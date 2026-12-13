import { Button } from "@src/components/button/Button";
import { Tab } from "@src/components/tab/Tab";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { getRandomNumber } from "@src/utils/Random";
import { useState } from "react";

import { FIGHTERS } from "../../game/Fighters.data";
import type { FighterData, Level } from "../../game/Game.types";
import { Portrait } from "../portrait/Portrait";
import * as S from "./SelectFighter.styles";

type Props = {
	player: FighterData | null;
	opponent: FighterData | null;
	level: Level;
	onSelectPlayer: (fighter: FighterData) => void;
	onSelectOpponent: (fighter: FighterData) => void;
	onSelectLevel: (level: Level) => void;
	onPlay: () => void;
};

const LEVELS: Level[] = ["easy", "normal", "hard"];
const SIDES = ["player", "opponent"] as const;

export const SelectFighter = ({ player, opponent, level, onSelectPlayer, onSelectOpponent, onSelectLevel, onPlay }: Props) => {
	const [side, setSide] = useState<(typeof SIDES)[number]>(player ? "opponent" : "player");

	const handleRandom = () => {
		const fighters = FIGHTERS.filter((fighter) => fighter !== player && fighter !== opponent);

		onSelectOpponent(fighters[getRandomNumber(0, fighters.length - 1)]);
	};

	const handleSelect = (fighter: FighterData) => {
		if (side === "player") {
			onSelectPlayer(fighter);
			setSide("opponent");
		} else {
			onSelectOpponent(fighter);
		}
	};

	const sides = [
		{ id: "player", title: lang.streetFighterX.player, selected: player },
		{ id: "opponent", title: lang.streetFighterX.opponent, selected: opponent },
	] as const;

	const getSide = (fighter: FighterData) => (fighter === player ? "player" : fighter === opponent ? "opponent" : null);

	return (
		<S.SelectFighter>
			<S.Title>
				<T>{lang.streetFighterX.title}</T>
			</S.Title>

			<S.Sides>
				<Tab selectedTabIndex={SIDES.indexOf(side)} onClickItem={(index) => setSide(SIDES[index])}>
					{sides.map(({ id, title, selected }) => (
						<Tab.Item key={id} value={id}>
							<S.SideLabel>
								<T>{title}</T>
								<S.Name $side={id}>{selected?.name}</S.Name>
							</S.SideLabel>
						</Tab.Item>
					))}
				</Tab>
			</S.Sides>

			<S.Fighters>
				{FIGHTERS.map((fighter) => (
					<S.Fighter
						key={fighter.id}
						type="button"
						aria-pressed={getSide(fighter) !== null}
						disabled={fighter === (side === "player" ? opponent : player)}
						onClick={() => handleSelect(fighter)}
					>
						<S.Picture $side={getSide(fighter)}>
							<Portrait fighter={fighter} />
						</S.Picture>
						<S.FighterName>{fighter.name}</S.FighterName>
					</S.Fighter>
				))}
			</S.Fighters>

			<S.Footer>
				<S.Levels>
					<Tab selectedTabIndex={LEVELS.indexOf(level)} onClickItem={(index) => onSelectLevel(LEVELS[index])}>
						{LEVELS.map((item) => (
							<Tab.Item key={item} value={item}>
								<T>{lang.streetFighterX[item]}</T>
							</Tab.Item>
						))}
					</Tab>
				</S.Levels>
				<Button onClick={handleRandom}>
					<T>{lang.streetFighterX.random}</T>
				</Button>
				<Button disabled={!player || !opponent} onClick={onPlay}>
					<T>{lang.streetFighterX.play}</T>
				</Button>
			</S.Footer>
		</S.SelectFighter>
	);
};
