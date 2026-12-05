import styled from "@emotion/styled";

export const ConnectPage = styled.div`
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: ${(props) => props.theme.size.size100};
	padding: ${(props) => props.theme.size.size100};
	box-sizing: border-box;
	text-align: center;
`;

export const Code = styled.div`
	width: min(100%, 50vh);
	aspect-ratio: 1;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
`;

export const Camera = styled.div`
	width: min(100%, 50vh);
	flex: 1;
	min-height: 0;
`;
