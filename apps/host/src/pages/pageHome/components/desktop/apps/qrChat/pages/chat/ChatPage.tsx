import { Button } from "@src/components/button/Button";
import { Input } from "@src/components/input/Input";
import { useNavigator } from "@src/components/navigator/hooks/UseNavigator";
import { Navigator } from "@src/components/navigator/Navigator";
import { Text } from "@src/components/text/Text";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { StoreQrChat } from "../../stores/StoreQrChat";
import { PeoplePage } from "../people/PeoplePage";
import * as S from "./ChatPage.styles";

export const ChatPage = () => {
	const { t } = useTranslation();
	const navigator = useNavigator();
	const { network, people, messages } = StoreQrChat();
	const messagesRef = useRef<HTMLDivElement>(null);
	const [text, setText] = useState("");
	const isAlone = people.length === 0;

	useEffect(() => {
		messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight });
	}, [messages]);

	const handlePeople = () => {
		navigator.pushPage(
			<Navigator.Page name="people" title={<T>{lang.qrChat.people}</T>}>
				<PeoplePage />
			</Navigator.Page>,
		);
	};

	const handleSend = () => {
		if (text.trim() && !isAlone) {
			network?.sendMessage(text.trim());
			setText("");
		}
	};

	return (
		<S.ChatPage>
			<S.Top>
				<Button variant="stroke" size="size800" onClick={handlePeople}>
					{t(lang.qrChat.peopleInChat, { count: people.length + 1 })}
				</Button>
			</S.Top>

			<S.Messages ref={messagesRef}>
				{isAlone && messages.length === 0 && (
					<S.Empty>
						<Text>
							<T>{lang.qrChat.empty}</T>
						</Text>
					</S.Empty>
				)}
				{messages.map((message) => {
					const isMe = message.from === network?.id;

					return (
						<S.Message key={message.id} $isMe={isMe}>
							{!isMe && <S.Name>{message.name}</S.Name>}
							{message.text}
						</S.Message>
					);
				})}
			</S.Messages>

			<S.Bar>
				<Input value={text} placeholder={t(lang.qrChat.message)} maxLength={2000} onTextChange={setText} onPressEnter={handleSend} />
				<Button variant="full" size="size600" disabled={isAlone || !text.trim()} onClick={handleSend}>
					<T>{lang.qrChat.send}</T>
				</Button>
			</S.Bar>
		</S.ChatPage>
	);
};
