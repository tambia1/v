import { css } from "@emotion/react";
import styled from "@emotion/styled";

export const ChatPage = styled.div`
	height: 100%;
	display: flex;
	flex-direction: column;
`;

export const Top = styled.div`
	display: flex;
	justify-content: center;
	padding: ${(props) => props.theme.size.size50};
	border-bottom: 1px solid ${(props) => props.theme.color.primary300};
`;

export const Messages = styled.div`
	flex: 1;
	min-height: 0;
	overflow-y: auto;
	display: flex;
	flex-direction: column;
	gap: ${(props) => props.theme.size.size100};
	padding: ${(props) => props.theme.size.size100};
`;

export const Message = styled.div<{ $isMe: boolean }>`
	max-width: 80%;
	display: flex;
	flex-direction: column;
	align-self: ${(props) => (props.$isMe ? "flex-end" : "flex-start")};
	padding: ${(props) => props.theme.size.size100};
	border-radius: ${(props) => props.theme.size.size100};
	overflow-wrap: anywhere;
	color: ${(props) => props.theme.color.primary800};
	background-color: ${(props) => props.theme.color.primary200};

	${(props) =>
		props.$isMe &&
		css`
			color: ${props.theme.color.secondary900};
			background-color: ${props.theme.color.secondary200};
		`}
`;

export const Name = styled.div`
	font-size: ${(props) => props.theme.font.font300.size};
	font-weight: bold;
`;

export const Empty = styled.div`
	margin: auto;
`;

export const Bar = styled.div`
	display: flex;
	gap: ${(props) => props.theme.size.size100};
	padding: ${(props) => props.theme.size.size100};
	border-top: 1px solid ${(props) => props.theme.color.primary300};

	input {
		flex: 1;
		min-width: 0;
	}
`;
