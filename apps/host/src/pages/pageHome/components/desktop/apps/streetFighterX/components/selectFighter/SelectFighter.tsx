import { Button } from "@src/components/button/Button";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { getRandomNumber } from "@src/utils/Random";

import { FIGHTERS } from "../../game/Fighters.data";
import type { FighterData } from "../../game/Game.types";
import { Portrait } from "../portrait/Portrait";
import * as S from "./SelectFighter.styles";

type Props = {
	player: FighterData | null;
	opponent: FighterData | null;
	onSelectPlayer: (fighter: FighterData) => void;
	onSelectOpponent: (fighter: FighterData) => void;
	onPlay: () => void;
};

export const SelectFighter = ({ player, opponent, onSelectPlayer, onSelectOpponent, onPlay }: Props) => {
	const handleRandom = () => {
		const fighters = FIGHTERS.filter((fighter) => fighter !== player && fighter !== opponent);

		onSelectOpponent(fighters[getRandomNumber(0, fighters.length - 1)]);
	};

	const sides = [
		{ id: "player", title: lang.streetFighterX.player, selected: player, rival: opponent, onSelect: onSelectPlayer },
		{ id: "opponent", title: lang.streetFighterX.opponent, selected: opponent, rival: player, onSelect: onSelectOpponent },
	] as const;

	return (
		<S.SelectFighter>
			<S.Title>
				<T>{lang.streetFighterX.title}</T>
			</S.Title>

			<S.Sides>
				{sides.map(({ id, title, selected, rival, onSelect }) => (
					<S.Side key={id}>
						<S.SideTitle>
							<T>{title}</T>
							<S.Name $side={id}>{selected?.name}</S.Name>
						</S.SideTitle>
						<S.Fighters>
							{FIGHTERS.map((fighter) => (
								<S.Fighter
									key={fighter.id}
									type="button"
									aria-label={fighter.name}
									aria-pressed={fighter === selected}
									disabled={fighter === rival}
									$side={id}
									$isSelected={fighter === selected}
									onClick={() => onSelect(fighter)}
								>
									<Portrait fighter={fighter} />
								</S.Fighter>
							))}
						</S.Fighters>
					</S.Side>
				))}
			</S.Sides>

			<S.Footer>
				<S.Help>
					<T>{lang.streetFighterX.help}</T>
				</S.Help>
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
