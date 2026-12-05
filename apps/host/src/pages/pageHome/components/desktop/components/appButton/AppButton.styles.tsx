import { css } from "@emotion/react";
import styled from "@emotion/styled";

import board from "./assets/board.png";
import calculator from "./assets/calculator.png";
import calendar from "./assets/calendar.png";
import camera from "./assets/camera.png";
import chat from "./assets/chat.png";
import chatBot from "./assets/chatBot.png";
import chickenScream from "./assets/chickenScream.png";
import chwazi from "./assets/chwazi.png";
import clashRoyale from "./assets/clashRoyale.webp";
import clock from "./assets/clock.png";
import commander from "./assets/commander.png";
import emojiFace from "./assets/emojiFace.png";
import nightVision from "./assets/nightVision.png";
import ninja from "./assets/ninja.png";
import notes from "./assets/notes.png";
import photos from "./assets/photos.png";
import qrChat from "./assets/qrChat.png";
import redis from "./assets/redis.png";
import settings from "./assets/settings.png";
import shush from "./assets/shush.png";
import skyAce from "./assets/skyAce.png";
import smileClock from "./assets/smileClock.png";
import snake from "./assets/snake.png";
import speed from "./assets/speed.png";
import spin from "./assets/spin.png";
import stocks from "./assets/stocks.webp";
import store from "./assets/store.png";
import streetFighterX from "./assets/streetFighterX.png";
import test from "./assets/test.png";
import tetris from "./assets/tetris.png";
import userLoggedIn from "./assets/userLoggedIn.png";
import userLoggedOut from "./assets/userLoggedOut.png";
import weather from "./assets/weather.png";

export const appIcons = {
	settings,
	calculator,
	calendar,
	camera,
	notes,
	photos,
	weather,
	tetris,
	ninja,
	clashRoyale,
	clock,
	store,
	userLoggedIn,
	userLoggedOut,
	snake,
	stocks,
	chat,
	chatBot,
	qrChat,
	spin,
	test,
	speed,
	board,
	redis,
	chickenScream,
	chwazi,
	shush,
	emojiFace,
	smileClock,
	nightVision,
	commander,
	skyAce,
	streetFighterX,
} as const;

export type AppIcon = keyof typeof appIcons;

export const Image = styled.div<{ $appIcon: AppIcon | string }>`
	border-radius: 0.5rem;
	width: 6rem;
	height: 6rem;
	flex-shrink: 0;
	background-image: url(${({ $appIcon }) => appIcons[$appIcon as AppIcon] || $appIcon});
	background-size: contain;
	background-repeat: no-repeat;
	background-position: 50%;
	background-color: ${(props) => props.theme.color.primary100};
	box-shadow: ${(props) => props.theme.shadow.box} ${(props) => props.theme.color.primary800};
	border-radius: 15px;
`;

export const AppButton = styled.div<{ $isLoading: boolean; $isShakeMode: boolean }>`
	display: inline-flex;
	align-items: center;
	justify-content: start;
	flex-direction: column;
	gap: 0.5rem;
	width: 100%;
	height: 10rem;
	padding: 0.5rem;
	box-sizing: border-box;
	border-radius: 0.5rem;
	position: relative;
	transition: all 0.3s ease;

	color: ${(props) => props.theme.color.primary800};

	&:hover {
		background-color: ${(props) => props.theme.color.primary600}aa;
	}

	&:active {
		background-color: ${(props) => props.theme.color.primary700};
	}

	${(props) =>
		props.$isLoading &&
		css`
			@keyframes bounce {
				0%,
				20%,
				50%,
				80%,
				100% {
					transform: translate3d(0, 0, 0);
				}
				40% {
					transform: translate3d(0, -20px, 0);
				}
				60% {
					transform: translate3d(0, -10px, 0);
				}
			}

			animation: bounce 1.5s infinite;
		`}

	${(props) =>
		props.$isShakeMode &&
		css`
			@keyframes shake_1 {
				0% {
					transform: rotateZ(0deg);
				}
				33% {
					transform: rotateZ(-4deg);
				}
				66% {
					transform: rotateZ(4deg);
				}
				100% {
					transform: rotateZ(0deg);
				}
			}

			&:nth-child(4n + 1) {
				animation: shake_1 0.3s linear infinite normal forwards;
			}

			@keyframes shake_2 {
				0% {
					transform: rotateZ(0deg);
				}
				33% {
					transform: rotateZ(4deg);
				}
				66% {
					transform: rotateZ(-4deg);
				}
				100% {
					transform: rotateZ(0deg);
				}
			}

			&:nth-child(4n + 2) {
				animation: shake_2 0.3s linear infinite normal forwards;
			}

			@keyframes shake_3 {
				0% {
					transform: rotateZ(4deg);
				}
				33% {
					transform: rotateZ(0deg);
				}
				66% {
					transform: rotateZ(-4deg);
				}
				100% {
					transform: rotateZ(4deg);
				}
			}

			&:nth-child(4n + 3) {
				animation: shake_3 0.3s linear infinite normal forwards;
			}

			@keyframes shake_4 {
				0% {
					transform: rotateZ(-4deg);
				}
				33% {
					transform: rotateZ(0deg);
				}
				66% {
					transform: rotateZ(4deg);
				}
				100% {
					transform: rotateZ(-4deg);
				}
			}

			&:nth-child(4n + 4) {
				animation: shake_4 0.3s linear infinite normal forwards;
			}
		`}
`;

export const Title = styled.div`
	text-align: center;
	word-break: normal;
	white-space: pre-wrap;
	color: ${(props) => props.theme.color.primary100};
	text-shadow: ${(props) => props.theme.shadow.text} ${(props) => props.theme.color.primary800};
`;

export const ImageDeleteApp = styled.div<{ $isShakeMode: boolean }>`
	width: 3rem;
	height: 3rem;
	position: absolute;
	top: 0rem;
	left: 0rem;

	& svg {
		fill: ${(props) => props.theme.color.danger900};
	}

	display: ${(props) => (props.$isShakeMode ? "flex" : "none")};
`;
