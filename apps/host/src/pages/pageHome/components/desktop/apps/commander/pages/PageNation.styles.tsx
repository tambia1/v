import styled from "@emotion/styled";

import { themeGame } from "../Commander.styles";
import bg from "./images/menuBg.png";

export const PageNation = styled.div`
	width: 100%;
	height: 100%;
	font-size: 1.4rem;
	overflow-y: auto;
	box-sizing: border-box;
	padding: ${(props) => props.theme.size.size100};

	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${(props) => props.theme.size.size50};

	color: ${themeGame.ui.text};
	background-image: linear-gradient(${themeGame.ui.bgPanelSoft}, ${themeGame.ui.bgPanelSoft}), url(${bg});
	background-size: cover;
	background-position: center;
`;

export const Title = styled.div`
	font-size: ${(props) => props.theme.font.font600.size};
	color: ${themeGame.button.active.text};
	text-align: center;
`;

export const Subtitle = styled.div`
	font-size: ${(props) => props.theme.font.font300.size};
	color: ${themeGame.ui.textDim};
`;

export const Grid = styled.div`
	width: 100%;
	max-width: 90rem;
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
	gap: ${(props) => props.theme.size.size100};
	padding: ${(props) => props.theme.size.size50} 0;
`;

export const Nation = styled.button`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${(props) => props.theme.size.size50};
	padding: ${(props) => props.theme.size.size50};
	border: 2px solid ${themeGame.button.active.frame};
	border-radius: ${(props) => props.theme.size.size100};
	background-color: ${themeGame.button.active.bg};
	color: ${themeGame.button.active.text};
	font-family: inherit;
	font-weight: inherit;
	cursor: pointer;
	transition: transform 0.1s ease;

	&:hover {
		border-color: ${themeGame.button.active.glow};
	}

	&:active {
		transform: scale(0.97);
	}
`;

export const Units = styled.div`
	display: flex;
	align-items: flex-end;
`;

export const Sprite = styled.div<{ $url: string; $index: number }>`
	width: 6.4rem;
	height: 6.4rem;
	background-image: url(${(props) => props.$url});
	background-size: 76.8rem 6.4rem;
	background-position: ${(props) => -props.$index * 6.4}rem 0;
	background-repeat: no-repeat;
`;

export const Name = styled.div`
	font-size: ${(props) => props.theme.font.font300.size};
`;
