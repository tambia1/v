import { css } from "@emotion/react";
import styled from "@emotion/styled";

import background from "../../assets/background.webp";
import type { AttackButton } from "../../game/Game.types";

const COLOR_LIFE = "#84e01e";
const COLOR_DAMAGE = "#dc2626";

export const Fight = styled.div`
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
`;

export const Board = styled.div`
	position: absolute;
	inset: 0;
	display: flex;
	align-items: center;
	justify-content: center;

	& canvas {
		display: block;
		background-image: url(${background});
		background-position: center;
		background-size: auto 100%;
	}
`;

export const Hud = styled.div`
	position: absolute;
	top: ${(props) => props.theme.size.size100};
	left: 50%;
	transform: translateX(-50%);
	display: flex;
	gap: ${(props) => props.theme.size.size100};
	width: 90%;
	max-width: 90rem;
	pointer-events: none;
`;

export const Side = styled.div<{ $isOpponent: boolean }>`
	display: flex;
	flex: 1;
	flex-direction: column;
	align-items: ${(props) => (props.$isOpponent ? "flex-end" : "flex-start")};
	gap: ${(props) => props.theme.size.size50};
`;

export const Health = styled.div`
	position: relative;
	width: 100%;
	height: ${(props) => props.theme.size.size200};
	box-sizing: border-box;
	overflow: hidden;

	border: 2px solid ${(props) => props.theme.color.primary900};
	border-radius: ${(props) => props.theme.size.size50};
	background-color: ${COLOR_DAMAGE};
`;

export const HealthValue = styled.div<{ $percent: number; $isOpponent: boolean }>`
	position: absolute;
	top: 0;
	bottom: 0;
	width: ${(props) => props.$percent}%;
	transition: width 0.2s ease;

	background-color: ${COLOR_LIFE};

	${(props) =>
		props.$isOpponent
			? css`
					left: 0;
				`
			: css`
					right: 0;
				`}
`;

export const Label = styled.div`
	padding: ${(props) => props.theme.size.size50};
	font-size: ${(props) => props.theme.font.font500.size};
	font-weight: bold;
	border-radius: ${(props) => props.theme.size.size50};

	background-color: ${(props) => props.theme.color.primary100}cc;
`;

export const Wins = styled.span`
	color: ${(props) => props.theme.color.secondary500};
`;

export const Time = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	width: ${(props) => props.theme.size.size400};
	height: ${(props) => props.theme.size.size400};
	font-size: ${(props) => props.theme.font.font900.size};
	font-weight: ${(props) => props.theme.font.font900.weight};
	border-radius: ${(props) => props.theme.size.size50};

	background-color: ${(props) => props.theme.color.primary100}cc;
`;

export const Message = styled.div`
	position: absolute;
	top: 40%;
	left: 50%;
	transform: translate(-50%, -50%);
	padding: ${(props) => props.theme.size.size100} ${(props) => props.theme.size.size300};
	font-size: ${(props) => props.theme.size.size400};
	font-weight: bold;
	font-style: italic;
	border-radius: ${(props) => props.theme.size.size100};
	white-space: nowrap;
	pointer-events: none;

	color: ${(props) => props.theme.color.secondary500};
	background-color: ${(props) => props.theme.color.primary100}cc;
`;

export const Menu = styled.div`
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${(props) => props.theme.size.size200};
	padding: ${(props) => props.theme.size.size200};
	border-radius: ${(props) => props.theme.size.size100};

	background-color: ${(props) => props.theme.color.primary100}ee;
`;

export const MenuTitle = styled.div`
	font-size: ${(props) => props.theme.size.size300};
	font-weight: bold;
`;

export const MenuButtons = styled.div`
	display: flex;
	gap: ${(props) => props.theme.size.size100};

	& button {
		width: auto;
	}
`;

export const Move = styled.div`
	position: absolute;
	left: ${(props) => props.theme.size.size200};
	bottom: ${(props) => props.theme.size.size200};
`;

export const Attacks = styled.div`
	position: absolute;
	right: ${(props) => props.theme.size.size200};
	bottom: ${(props) => props.theme.size.size200};
	display: grid;
	grid-template-columns: auto auto;
	gap: ${(props) => props.theme.size.size100};
`;

export const Attack = styled.button<{ $button: AttackButton }>`
	width: 7rem;
	height: 7rem;
	padding: 0;
	font: inherit;
	font-weight: bold;
	border-radius: 50%;
	touch-action: none;
	user-select: none;
	cursor: pointer;

	color: ${(props) => props.theme.color.primary900};
	border: 2px solid ${(props) => props.theme.color.primary900}88;
	background-color: ${(props) => (props.$button === "leftPunch" || props.$button === "rightPunch" ? props.theme.color.info400 : props.theme.color.danger400)}aa;

	&:active {
		transform: scale(0.92);
	}
`;
