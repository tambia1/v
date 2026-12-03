import { FIGHTERS } from "../../game/Fighters.data";
import type { FighterData } from "../../game/Game.types";
import * as S from "./Portrait.styles";

type Props = {
	className?: string;
	fighter: FighterData;
};

export const Portrait = ({ className, fighter }: Props) => {
	return <S.Portrait className={className} $index={FIGHTERS.indexOf(fighter)} $count={FIGHTERS.length} />;
};
