import { useNavigator } from "@src/components/navigator/hooks/UseNavigator";
import { Navigator } from "@src/components/navigator/Navigator";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import worldMap from "../assets/menu/world.webp";
import { StoreCampaign } from "../stores/StoreCampaign";
import { getArmyUrl } from "./game/Assets";
import { REGIONS } from "./game/Game.data";
import type { EraType, RegionType } from "./game/Game.types";
import * as S from "./PageCampaign.styles";
import { PageGame } from "./PageGame";
import { PageNation } from "./PageNation";

type Props = {
	era: EraType;
};

const REGION_LIST = Object.keys(REGIONS) as RegionType[];

const LINKS = REGION_LIST.flatMap((a) => REGIONS[a].neighbors.filter((b) => a < b && Math.abs(REGIONS[a].x - REGIONS[b].x) < 50).map((b) => [a, b]));

export const PageCampaign = ({ era }: Props) => {
	const { t } = useTranslation();
	const navigator = useNavigator();
	const campaign = StoreCampaign((state) => state.campaigns[era]);
	const start = StoreCampaign((state) => state.start);
	const conquer = StoreCampaign((state) => state.conquer);
	const reset = StoreCampaign((state) => state.reset);
	const [home, setHome] = useState<RegionType | null>(null);
	const [target, setTarget] = useState<RegionType | null>(null);

	const owned = campaign?.owned ?? [];
	const isAttackable = (region: RegionType) => !!campaign && !owned.includes(region) && REGIONS[region].neighbors.some((n) => owned.includes(n));
	const isWorldConquered = owned.length === REGION_LIST.length;

	const handleOnClickRegion = (region: RegionType) => {
		if (!campaign) {
			setHome(region);
		} else {
			setTarget(region === target ? null : region);
		}
	};

	const handleOnClickAttack = () => {
		if (!campaign || !target || !isAttackable(target)) {
			return;
		}

		const region = REGIONS[target];

		navigator.pushPage(
			<Navigator.Page name="game" title={<T>{lang.commander.regions[target]}</T>}>
				<PageGame era={era} nations={[campaign.army, region.army]} region={target} onWin={() => conquer(era, target)} />
			</Navigator.Page>,
		);

		setTarget(null);
	};

	if (!campaign && home) {
		return (
			<PageNation
				era={era}
				onSelect={(army) => {
					start(era, home, army);
					setHome(null);
				}}
			/>
		);
	}

	return (
		<S.PageCampaign>
			<S.Scroll>
				<S.World $url={worldMap}>
					<S.Links viewBox="0 0 100 56.25" preserveAspectRatio="none">
						{LINKS.map(([a, b]) => (
							<S.Link
								key={`${a}-${b}`}
								x1={REGIONS[a].x}
								y1={REGIONS[a].y * 0.5625}
								x2={REGIONS[b].x}
								y2={REGIONS[b].y * 0.5625}
								$isActive={(owned.includes(a) && isAttackable(b)) || (owned.includes(b) && isAttackable(a))}
							/>
						))}
					</S.Links>

					{REGION_LIST.map((region) => (
						<S.Region
							key={region}
							$x={REGIONS[region].x}
							$y={REGIONS[region].y}
							$state={owned.includes(region) ? "owned" : isAttackable(region) ? "attackable" : !campaign ? "choosable" : "idle"}
							$isSelected={region === target || region === home}
							onClick={() => handleOnClickRegion(region)}
						>
							<S.Marker $url={getArmyUrl(era, owned.includes(region) && campaign ? campaign.army : REGIONS[region].army)} />
							<S.RegionName>
								<T>{campaign && owned.includes(region) ? lang.commander.nations[campaign.army] : lang.commander.regions[region]}</T>
							</S.RegionName>
						</S.Region>
					))}
				</S.World>
			</S.Scroll>

			<S.Bar>
				<S.BarText>
					{campaign && target ? (
						<>
							<S.BarTitle>
								<T>{owned.includes(target) ? lang.commander.nations[campaign.army] : lang.commander.regions[target]}</T>
							</S.BarTitle>
							<S.BarDetails>
								{owned.includes(target)
									? t(lang.commander.yours)
									: isAttackable(target)
										? `${t(lang.commander.terrains[REGIONS[target].terrain])} · ${t(lang.commander.nations[REGIONS[target].army])}`
										: t(lang.commander.notNeighbor)}
							</S.BarDetails>
						</>
					) : !campaign ? (
						t(lang.commander.chooseHome)
					) : isWorldConquered ? (
						t(lang.commander.worldConquered)
					) : (
						t(lang.commander.conquered, { count: owned.length, total: REGION_LIST.length })
					)}
				</S.BarText>

				{campaign &&
					(target && isAttackable(target) ? (
						<S.Button onClick={handleOnClickAttack}>
							<T>{lang.commander.attack}</T>
						</S.Button>
					) : (
						<S.Button
							$isSecondary
							onClick={() => {
								reset(era);
								setTarget(null);
							}}
						>
							<T>{lang.commander.newCampaign}</T>
						</S.Button>
					))}
			</S.Bar>
		</S.PageCampaign>
	);
};
