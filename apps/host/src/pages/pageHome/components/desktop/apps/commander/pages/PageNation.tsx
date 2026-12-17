import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";

import { getArmyUrl } from "./game/Assets";
import { NATIONS } from "./game/Game.data";
import type { EraType, NationType } from "./game/Game.types";
import * as S from "./PageNation.styles";

type Props = {
	era: EraType;
	onSelect: (nation: NationType) => void;
};

export const PageNation = ({ era, onSelect }: Props) => {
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
					<S.Nation key={nation} onClick={() => onSelect(nation)}>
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
