import styled from "@emotion/styled";

export const Scanner = styled.video`
	width: 100%;
	height: 100%;
	object-fit: cover;
	transform: scaleX(-1);
	border-radius: ${(props) => props.theme.size.size100};
	background-color: ${(props) => props.theme.color.primary300};
`;
