import { useNavigator } from "@src/components/navigator/hooks/UseNavigator";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { getArmyUrl, getBuildingsUrl } from "./game/Assets";
import { Game } from "./game/Game";
import { BUILDINGS, ROLES } from "./game/Game.data";
import type { EraType, HudState, NationType, RoleType, TerrainType } from "./game/Game.types";
import * as S from "./PageGame.styles";

type Props = {
	era: EraType;
	nations: [NationType, NationType];
	terrain: TerrainType;
	onWin: () => void;
};

type Tab = "build" | "infantry" | "vehicles" | "air" | "navy";

const TABS: Tab[] = ["build", "infantry", "vehicles", "air", "navy"];

const TAB_ROLES: Record<Exclude<Tab, "build">, RoleType[]> = {
	infantry: ["rifleman", "antiTank"],
	vehicles: ["scout", "apc", "mediumTank", "heavyTank", "artillery", "antiAir"],
	air: ["fighter", "bomber"],
	navy: ["destroyer", "submarine"],
};

const isTouchScreen = "ontouchstart" in window || navigator.maxTouchPoints > 0;

export const PageGame = ({ era, nations, terrain, onWin }: Props) => {
	const { t } = useTranslation();
	const navigator = useNavigator();
	const refBoard = useRef<HTMLDivElement>(null);
	const refGame = useRef<Game | null>(null);
	const [hud, setHud] = useState<HudState | null>(null);
	const [tab, setTab] = useState<Tab>("build");
	const [round, setRound] = useState(0);

	useEffect(() => {
		let game: Game | null = null;

		if (refBoard.current) {
			game = new Game({ board: refBoard.current, era, nations, terrain, onChange: setHud });
			refGame.current = game;
			game.start();
		}

		return () => {
			game?.stop();
			refGame.current = null;
		};
	}, [era, nations, terrain, round]);

	const result = hud?.result;

	useEffect(() => {
		if (result === "win") {
			onWin();
		}
	}, [result, onWin]);

	const armyUrl = getArmyUrl(era, nations[0]);
	const buildingsUrl = getBuildingsUrl(era);
	const minutes = Math.floor((hud?.time ?? 0) / 60);
	const seconds = `${Math.floor((hud?.time ?? 0) % 60)}`.padStart(2, "0");
	const selection = hud?.selection;

	return (
		<S.PageGame>
			<S.Board ref={refBoard} />

			{hud && (
				<S.Top>
					<S.Money>${hud.money}</S.Money>
					<S.Income>{t(lang.commander.income, { income: hud.income })}</S.Income>
					<S.Time>{t(lang.commander.time, { minutes, seconds })}</S.Time>
				</S.Top>
			)}

			{hud && (
				<S.Panel>
					<S.Status>
						{hud.placing ? (
							<S.StatusText>{t(lang.commander.place, { name: t(lang.commander.buildings[hud.placing]) })}</S.StatusText>
						) : selection?.kind === "units" ? (
							<S.StatusText $isEnemy={selection.isEnemy}>
								{selection.count > 1 ? t(lang.commander.units, { count: selection.count }) : selection.name}
								<S.Hp>
									{selection.hp}/{selection.maxHp}
								</S.Hp>
							</S.StatusText>
						) : selection?.kind === "building" ? (
							<S.StatusText $isEnemy={selection.isEnemy}>
								{selection.isEnemy && `${t(lang.commander.enemy)} `}
								<T>{lang.commander.buildings[selection.type]}</T>
								<S.Hp>
									{selection.hp}/{selection.maxHp}
								</S.Hp>
							</S.StatusText>
						) : hud.construction ? (
							<S.StatusText>
								{t(lang.commander.constructing, { name: t(lang.commander.buildings[hud.construction.type]) })} {Math.round(hud.construction.progress * 100)}%
							</S.StatusText>
						) : (
							<S.StatusText $isDim>{t(lang.commander.hint)}</S.StatusText>
						)}

						<S.Actions>
							{hud.placing && (
								<S.Action onClick={() => refGame.current?.cancelPlacement()}>
									<T>{lang.commander.cancel}</T>
								</S.Action>
							)}
							{selection?.kind === "building" && !selection.isEnemy && selection.type !== "headquarters" && (
								<S.Action onClick={() => refGame.current?.sellSelected()}>
									<T>{lang.commander.sell}</T>
								</S.Action>
							)}
							{isTouchScreen && (
								<S.Action $isActive={hud.isBoxMode} onClick={() => refGame.current?.setBoxMode(!hud.isBoxMode)}>
									<T>{lang.commander.box}</T>
								</S.Action>
							)}
						</S.Actions>
					</S.Status>

					<S.Tabs>
						{TABS.map((item) => (
							<S.Tab key={item} $isActive={tab === item} onClick={() => setTab(item)}>
								<T>{lang.commander.tabs[item]}</T>
							</S.Tab>
						))}
					</S.Tabs>

					<S.Items>
						{tab === "build" &&
							hud.builds.map((build) => (
								<S.Item
									key={build.type}
									$isLocked={build.isLocked}
									$isAffordable={build.isAffordable}
									$isActive={hud.placing === build.type}
									onClick={() => !build.isLocked && build.isAffordable && refGame.current?.startPlacement(build.type)}
								>
									<S.Icon $url={buildingsUrl} $index={BUILDINGS.indexOf(build.type)} $count={BUILDINGS.length} />
									<S.ItemName>
										<T>{lang.commander.buildings[build.type]}</T>
									</S.ItemName>
									<S.Cost>${build.cost}</S.Cost>
								</S.Item>
							))}

						{tab !== "build" &&
							hud.trains
								.filter((train) => TAB_ROLES[tab].includes(train.role))
								.map((train) => (
									<S.Item
										key={train.role}
										$isLocked={train.isLocked}
										$isAffordable={train.isAffordable}
										$isActive={false}
										onClick={() => !train.isLocked && train.isAffordable && refGame.current?.trainUnit(train.role)}
									>
										<S.Icon $url={armyUrl} $index={ROLES.indexOf(train.role)} $count={ROLES.length} />
										<S.ItemName>{train.name}</S.ItemName>
										<S.Cost>${train.cost}</S.Cost>
										{train.queued > 0 && <S.Badge>{train.queued}</S.Badge>}
										{train.progress > 0 && <S.Progress $value={train.progress} />}
									</S.Item>
								))}
					</S.Items>
				</S.Panel>
			)}

			{hud?.result && (
				<S.Result>
					<S.ResultTitle $isWin={hud.result === "win"}>
						<T>{hud.result === "win" ? lang.commander.victory : lang.commander.defeat}</T>
					</S.ResultTitle>
					<S.ResultButtons>
						{hud.result === "lose" && (
							<S.ResultButton onClick={() => setRound((value) => value + 1)}>
								<T>{lang.commander.playAgain}</T>
							</S.ResultButton>
						)}
						<S.ResultButton onClick={() => navigator.popPage()}>
							<T>{lang.commander.backToMap}</T>
						</S.ResultButton>
					</S.ResultButtons>
				</S.Result>
			)}
		</S.PageGame>
	);
};
