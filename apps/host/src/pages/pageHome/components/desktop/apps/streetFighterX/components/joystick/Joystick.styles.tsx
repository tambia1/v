import styled from "@emotion/styled";

export const Joystick = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 13rem;
	height: 13rem;
	box-sizing: border-box;
	border-radius: 50%;
	touch-action: none;
	cursor: pointer;

	border: 2px solid ${(props) => props.theme.color.primary900}88;
	background-color: ${(props) => props.theme.color.primary100}66;
`;

export const Knob = styled.div`
	width: 45%;
	height: 45%;
	border-radius: 50%;
	pointer-events: none;

	background-color: ${(props) => props.theme.color.primary900}aa;
`;
