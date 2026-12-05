import { Button } from "@src/components/button/Button";
import { Input } from "@src/components/input/Input";
import { useNavigator } from "@src/components/navigator/hooks/UseNavigator";
import { Navigator } from "@src/components/navigator/Navigator";
import { Text } from "@src/components/text/Text";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { StoreQrChat } from "../../stores/StoreQrChat";
import { ChatPage } from "../chat/ChatPage";
import { ConnectPage } from "../connect/ConnectPage";
import * as S from "./StartPage.styles";

export const StartPage = () => {
	const { t } = useTranslation();
	const navigator = useNavigator();
	const start = StoreQrChat((state) => state.start);
	const people = StoreQrChat((state) => state.people);
	const [name, setName] = useState(StoreQrChat.getState().name);

	const handleStart = () => {
		if (!name.trim()) {
			return;
		}

		start(name.trim());

		navigator.pushPage(
			<Navigator.Page name="chat" title={<T>{lang.qrChat.title}</T>}>
				<ChatPage />
			</Navigator.Page>,
		);

		if (people.length === 0) {
			navigator.pushPage(
				<Navigator.Page name="connect" title={<T>{lang.qrChat.connect}</T>}>
					<ConnectPage />
				</Navigator.Page>,
			);
		}
	};

	return (
		<S.StartPage>
			<Text>
				<T>{lang.qrChat.subtitle}</T>
			</Text>
			<Input value={name} placeholder={t(lang.qrChat.yourName)} maxLength={30} textAlign="center" onTextChange={setName} onPressEnter={handleStart} />
			<Button variant="full" size="size800" disabled={!name.trim()} onClick={handleStart}>
				<T>{lang.qrChat.start}</T>
			</Button>
		</S.StartPage>
	);
};
