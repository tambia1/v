import { css, keyframes } from "@emotion/react";
import styled from "@emotion/styled";

import { themeGame } from "../Commander.styles";

const pulse = keyframes`
	0% { box-shadow: 0 0 0 0 ${themeGame.ui.enemy}; }
	70% { box-shadow: 0 0 0 0.8rem transparent; }
	100% { box-shadow: 0 0 0 0 transparent; }
`;

export const PageCampaign = styled.div`
	width: 100%;
	height: 100%;
	font-size: 1.4rem;
	display: flex;
	flex-direction: column;
	user-select: none;
	color: ${themeGame.ui.text};
	background-color: ${themeGame.ui.bgMain};
`;

export const Scroll = styled.div`
	flex: 1;
	min-height: 0;
	overflow: auto;
	container-type: size;
	display: flex;
	justify-content: safe center;
	align-items: safe center;
`;

export const World = styled.div<{ $url: string }>`
	position: relative;
	flex-shrink: 0;
	width: max(min(100cqw, 100cqh * 16 / 9), 64rem);
	aspect-ratio: 16 / 9;
	container-type: inline-size;
	--marker: clamp(2.4rem, 2.6cqw, 3.6rem);
	background-image: url(${(props) => props.$url});
	background-size: 100% 100%;
`;

export const Links = styled.svg`
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	pointer-events: none;
`;

export const Link = styled.line<{ $isActive: boolean }>`
	stroke: ${(props) => (props.$isActive ? themeGame.ui.enemy : themeGame.ui.text)};
	stroke-opacity: ${(props) => (props.$isActive ? 0.9 : 0.35)};
	stroke-width: 0.25;
	stroke-dasharray: 0.8 0.6;
`;

export const Region = styled.button<{ $x: number; $y: number; $state: "owned" | "attackable" | "choosable" | "idle"; $isSelected: boolean }>`
	position: absolute;
	left: ${(props) => props.$x}%;
	top: ${(props) => props.$y}%;
	transform: translate(-50%, -50%);
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 0;
	border: none;
	background: none;
	font-family: inherit;
	font-weight: inherit;
	color: ${themeGame.ui.text};
	cursor: pointer;
	opacity: ${(props) => (props.$state === "idle" ? 0.75 : 1)};

	& > div:first-of-type {
		border-color: ${(props) =>
			props.$state === "owned"
				? themeGame.ui.friend
				: props.$state === "attackable"
					? themeGame.ui.enemy
					: props.$state === "choosable"
						? themeGame.ui.money
						: themeGame.ui.border};

		${(props) =>
			props.$state === "attackable" &&
			css`
				animation: ${pulse} 1.6s infinite;
			`}

		${(props) =>
			props.$isSelected &&
			css`
				transform: scale(1.25);
				border-color: ${themeGame.button.active.glow};
			`}
	}
`;

export const Marker = styled.div<{ $url: string }>`
	width: var(--marker);
	height: var(--marker);
	border-radius: 50%;
	border: 2px solid;
	background-color: ${themeGame.ui.bgPanelSoft};
	background-image: url(${(props) => props.$url});
	background-size: calc(var(--marker) * 12) var(--marker);
	background-position: 0 0;
	background-repeat: no-repeat;
	transition: transform 0.15s ease;
`;

export const RegionName = styled.div`
	pointer-events: none;
	margin-top: 0.2rem;
	padding: 0 0.4rem;
	border-radius: 0.4rem;
	font-size: clamp(0.8rem, 0.9cqw, 1.1rem);
	white-space: nowrap;
	background-color: ${themeGame.ui.bgPanelSoft};
`;

export const Bar = styled.div`
	flex-shrink: 0;
	display: flex;
	align-items: center;
	gap: ${(props) => props.theme.size.size100};
	padding: ${(props) => props.theme.size.size50} ${(props) => props.theme.size.size100};
	padding-bottom: calc(${(props) => props.theme.size.size50} + env(safe-area-inset-bottom));
	border-top: 2px solid ${themeGame.ui.border};
	background-color: ${themeGame.ui.bgPanel};
`;

export const BarText = styled.div`
	flex: 1;
	min-width: 0;
	min-height: 4.4rem;
	display: flex;
	flex-direction: column;
	justify-content: center;
	color: ${themeGame.ui.text};
`;

export const BarTitle = styled.div`
	font-size: 1.8rem;
`;

export const BarDetails = styled.div`
	color: ${themeGame.ui.textDim};
`;

export const Button = styled.button<{ $isSecondary?: boolean }>`
	flex-shrink: 0;
	min-width: 12rem;
	min-height: 4.4rem;
	padding: ${(props) => props.theme.size.size50} ${(props) => props.theme.size.size100};
	border: 2px solid ${themeGame.button.active.frame};
	border-radius: ${(props) => props.theme.size.size50};
	background-color: ${(props) => (props.$isSecondary ? themeGame.ui.bgItem : themeGame.button.active.bg)};
	color: ${(props) => (props.$isSecondary ? themeGame.ui.textDim : themeGame.button.active.text)};
	font-family: inherit;
	font-weight: inherit;
	cursor: pointer;

	&:active {
		transform: scale(0.96);
	}
`;
