import styled from "@emotion/styled";

export const StartPage = styled.div`
	min-height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: ${(props) => props.theme.size.size200};
	padding: ${(props) => props.theme.size.size200};
	box-sizing: border-box;
	text-align: center;
	white-space: pre-line;
`;
