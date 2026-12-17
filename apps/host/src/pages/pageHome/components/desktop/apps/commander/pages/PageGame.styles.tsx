import { css } from "@emotion/react";
import styled from "@emotion/styled";

import { themeGame } from "../Commander.styles";

export const PageGame = styled.div`
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
	font-size: 1.4rem;
	user-select: none;
	-webkit-user-select: none;
	-webkit-touch-callout: none;

	display: flex;
	flex-direction: column;

	color: ${themeGame.ui.text};
	background-color: ${themeGame.ui.bgMain};

	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		flex-direction: row;
	}
`;

export const Board = styled.div`
	position: relative;
	flex: 1;
	min-width: 0;
	min-height: 0;
	overflow: hidden;
`;

export const Top = styled.div`
	position: absolute;
	top: ${(props) => props.theme.size.size50};
	right: ${(props) => props.theme.size.size50};
	display: flex;
	align-items: baseline;
	gap: ${(props) => props.theme.size.size100};
	padding: ${(props) => props.theme.size.size50} ${(props) => props.theme.size.size100};
	border-radius: ${(props) => props.theme.size.size50};
	pointer-events: none;
	background-color: ${themeGame.ui.bgPanelSoft};

	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		right: calc(24rem + ${(props) => props.theme.size.size50});
	}
`;

export const Money = styled.div`
	font-size: ${(props) => props.theme.font.font500.size};
	color: ${themeGame.ui.money};
`;

export const Income = styled.div`
	font-size: ${(props) => props.theme.font.font200.size};
	color: ${themeGame.ui.good};
`;

export const Time = styled.div`
	font-size: ${(props) => props.theme.font.font300.size};
	color: ${themeGame.ui.textDim};
`;

export const Panel = styled.div`
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	gap: ${(props) => props.theme.size.size50};
	padding: ${(props) => props.theme.size.size50};
	padding-bottom: calc(${(props) => props.theme.size.size50} + env(safe-area-inset-bottom));
	box-sizing: border-box;
	border-top: 2px solid ${themeGame.ui.border};
	background-color: ${themeGame.ui.bgPanel};

	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		width: 24rem;
		border-top: none;
		border-left: 2px solid ${themeGame.ui.border};
		padding-right: calc(${(props) => props.theme.size.size50} + env(safe-area-inset-right));
		overflow-y: auto;
	}
`;

export const Status = styled.div`
	flex-shrink: 0;
	display: flex;
	align-items: center;
	gap: ${(props) => props.theme.size.size50};
	min-height: 3.6rem;

	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		flex-direction: column;
		align-items: stretch;
	}

	@media (orientation: landscape) and (max-height: 500px) {
		min-height: 0;
	}
`;

export const StatusText = styled.div<{ $isEnemy?: boolean; $isDim?: boolean }>`
	flex: 1;
	min-width: 0;
	font-size: ${(props) => props.theme.font.font200.size};
	color: ${(props) => (props.$isEnemy ? themeGame.ui.enemy : props.$isDim ? themeGame.ui.textDim : themeGame.ui.text)};
	overflow: hidden;
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
`;

export const Hp = styled.span`
	margin-left: ${(props) => props.theme.size.size50};
	color: ${themeGame.ui.good};
`;

export const Actions = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${(props) => props.theme.size.size50};
`;

export const Action = styled.button<{ $isActive?: boolean }>`
	padding: ${(props) => props.theme.size.size50} ${(props) => props.theme.size.size100};
	min-height: 3.6rem;
	border: 2px solid ${themeGame.button.active.frame};
	border-radius: ${(props) => props.theme.size.size50};
	background-color: ${(props) => (props.$isActive ? themeGame.button.active.edge : themeGame.button.active.bg)};
	color: ${themeGame.button.active.text};
	font-family: inherit;
	font-weight: inherit;
	font-size: ${(props) => props.theme.font.font200.size};
	white-space: nowrap;
	cursor: pointer;

	&:active {
		transform: scale(0.96);
	}
`;

export const Tabs = styled.div`
	flex-shrink: 0;
	display: flex;
	gap: ${(props) => props.theme.size.size50};
	overflow-x: auto;

	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		flex-wrap: wrap;
	}
`;

export const Tab = styled.button<{ $isActive: boolean }>`
	flex: 1;
	padding: ${(props) => props.theme.size.size50};
	min-height: 3.6rem;
	border: none;
	border-radius: ${(props) => props.theme.size.size50};
	background-color: ${(props) => (props.$isActive ? themeGame.button.active.frame : themeGame.ui.bgItem)};
	color: ${(props) => (props.$isActive ? themeGame.button.active.text : themeGame.ui.textDim)};
	font-family: inherit;
	font-weight: inherit;
	font-size: ${(props) => props.theme.font.font200.size};
	white-space: nowrap;
	cursor: pointer;
`;

export const Items = styled.div`
	display: flex;
	gap: ${(props) => props.theme.size.size50};
	overflow-x: auto;
	padding-bottom: 2px;

	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		flex-shrink: 0;
		display: grid;
		grid-template-columns: 1fr 1fr;
		overflow-x: hidden;
	}
`;

export const Item = styled.button<{ $isLocked: boolean; $isAffordable: boolean; $isActive: boolean }>`
	position: relative;
	flex-shrink: 0;
	width: 8.8rem;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 0.4rem;
	border: 2px solid ${(props) => (props.$isActive ? themeGame.button.active.glow : themeGame.ui.border)};
	border-radius: ${(props) => props.theme.size.size50};
	background-color: ${(props) => (props.$isActive ? themeGame.ui.bgItemActive : themeGame.ui.bgItem)};
	color: ${themeGame.ui.text};
	font-family: inherit;
	font-weight: inherit;
	cursor: pointer;
	overflow: hidden;

	@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
		width: auto;
	}

	${(props) =>
		!props.$isAffordable &&
		css`
			opacity: 0.6;
		`}

	${(props) =>
		props.$isLocked &&
		css`
			opacity: 0.3;
			filter: grayscale(1);
			cursor: default;
		`}

	&:active {
		transform: scale(0.96);
	}
`;

export const Icon = styled.div<{ $url: string; $index: number; $count: number }>`
	width: 5.6rem;
	height: 5.6rem;
	background-image: url(${(props) => props.$url});
	background-size: ${(props) => props.$count * 5.6}rem 5.6rem;
	background-position: ${(props) => -props.$index * 5.6}rem 0;
	background-repeat: no-repeat;
`;

export const ItemName = styled.div`
	width: 100%;
	font-size: 1.1rem;
	line-height: 1.1;
	text-align: center;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
`;

export const Cost = styled.div`
	font-size: 1.2rem;
	color: ${themeGame.ui.money};
`;

export const Badge = styled.div`
	position: absolute;
	top: 0.3rem;
	right: 0.3rem;
	min-width: 1.8rem;
	padding: 0 0.3rem;
	border-radius: 0.9rem;
	font-size: 1.2rem;
	background-color: ${themeGame.button.active.glow};
	color: ${themeGame.button.active.bg};
`;

export const Progress = styled.div<{ $value: number }>`
	position: absolute;
	left: 0;
	bottom: 0;
	height: 0.4rem;
	width: ${(props) => props.$value * 100}%;
	background-color: ${themeGame.ui.progress};
`;

export const Result = styled.div`
	position: absolute;
	inset: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: ${(props) => props.theme.size.size200};
	background-color: ${themeGame.ui.bgPanelSoft};
`;

export const ResultTitle = styled.div<{ $isWin: boolean }>`
	font-size: ${(props) => props.theme.font.font900.size};
	color: ${(props) => (props.$isWin ? themeGame.ui.money : themeGame.ui.bad)};
`;

export const ResultButtons = styled.div`
	display: flex;
	gap: ${(props) => props.theme.size.size100};
`;

export const ResultButton = styled(Action)`
	min-width: 12rem;
`;
