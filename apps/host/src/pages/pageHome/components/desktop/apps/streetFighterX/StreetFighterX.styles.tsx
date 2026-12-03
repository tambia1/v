import { css } from "@emotion/react";
import styled from "@emotion/styled";

export const StreetFighterX = styled.div`
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
	user-select: none;
	container-type: size;

	color: ${(props) => props.theme.color.primary900};
	background-color: ${(props) => props.theme.color.primary200};
`;

export const Stage = styled.div<{ $isRotated: boolean }>`
	position: absolute;
	top: 50%;
	left: 50%;
	width: 100cqw;
	height: 100cqh;
	transform: translate(-50%, -50%);

	${(props) =>
		props.$isRotated &&
		css`
			width: 100cqh;
			height: 100cqw;
			transform: translate(-50%, -50%) rotate(90deg);
		`}
`;
