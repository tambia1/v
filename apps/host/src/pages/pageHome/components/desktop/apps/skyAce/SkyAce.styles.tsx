import styled from "@emotion/styled";

export const SkyAce = styled.div`
	position: relative;
	width: 100%;
	height: 100%;
	overflow: hidden;
	user-select: none;

	color: ${(props) => props.theme.color.primary900};
	background-color: ${(props) => props.theme.color.primary200};
`;

export const Board = styled.div`
	position: absolute;
	inset: 0;
	display: flex;
	align-items: center;
	justify-content: center;

	& canvas {
		display: block;
		touch-action: none;
	}
`;

export const Info = styled.div`
	position: absolute;
	top: ${(props) => props.theme.size.size100};
	left: 50%;
	transform: translateX(-50%);
	display: flex;
	gap: ${(props) => props.theme.size.size150};
	padding: ${(props) => props.theme.size.size50} ${(props) => props.theme.size.size150};
	border-radius: ${(props) => props.theme.size.size100};
	white-space: nowrap;
	pointer-events: none;

	background-color: ${(props) => props.theme.color.primary100}cc;
`;

export const Roll = styled.div`
	position: absolute;
	left: ${(props) => props.theme.size.size100};
	bottom: ${(props) => props.theme.size.size100};
`;

export const Menu = styled.div`
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${(props) => props.theme.size.size150};
	width: 80%;
	max-width: ${(props) => props.theme.size.size900};
	padding: ${(props) => props.theme.size.size200};
	box-sizing: border-box;
	border-radius: ${(props) => props.theme.size.size100};
	text-align: center;

	background-color: ${(props) => props.theme.color.primary100}ee;
`;

export const Title = styled.div`
	font-size: ${(props) => props.theme.font.font900.size};
	font-weight: ${(props) => props.theme.font.font900.weight};
`;
