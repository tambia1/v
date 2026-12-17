import { useNavigator } from "@src/components/navigator/hooks/UseNavigator";
import { Navigator } from "@src/components/navigator/Navigator";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";

import { getArmyUrl } from "./game/Assets";
import { NATIONS } from "./game/Game.data";
import type { EraType, NationType } from "./game/Game.types";
import { PageGame } from "./PageGame";
import * as S from "./PageNation.styles";

type Props = {
	era: EraType;
};

const pickEnemy = (nation: NationType) => {
	const others = NATIONS.filter((n) => n !== nation);
	return others[Math.floor(Math.random() * others.length)];
};

export const PageNation = ({ era }: Props) => {
	const navigator = useNavigator();

	const handleOnClickNation = (nation: NationType) => {
		const enemy = pickEnemy(nation);

		navigator.pushPage(
			<Navigator.Page name="game" title={<T>{lang.commander.title}</T>}>
				<PageGame era={era} nations={[nation, enemy]} />
			</Navigator.Page>,
		);
	};

	return (
		<S.PageNation>
			<S.Title>
				<T>{lang.commander.eras[era]}</T>
			</S.Title>
			<S.Subtitle>
				<T>{lang.commander.chooseNation}</T>
			</S.Subtitle>
			<S.Grid>
				{NATIONS.map((nation) => (
					<S.Nation key={nation} onClick={() => handleOnClickNation(nation)}>
						<S.Units>
							<S.Sprite $url={getArmyUrl(era, nation)} $index={0} />
							<S.Sprite $url={getArmyUrl(era, nation)} $index={4} />
						</S.Units>
						<S.Name>
							<T>{lang.commander.nations[nation]}</T>
						</S.Name>
					</S.Nation>
				))}
			</S.Grid>
		</S.PageNation>
	);
};
