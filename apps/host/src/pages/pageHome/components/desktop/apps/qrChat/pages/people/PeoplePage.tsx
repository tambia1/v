import { Button } from "@src/components/button/Button";
import { useNavigator } from "@src/components/navigator/hooks/UseNavigator";
import { Navigator } from "@src/components/navigator/Navigator";
import { Text } from "@src/components/text/Text";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useTranslation } from "react-i18next";

import { StoreQrChat } from "../../stores/StoreQrChat";
import { ConnectPage } from "../connect/ConnectPage";
import * as S from "./PeoplePage.styles";

export const PeoplePage = () => {
	const { t } = useTranslation();
	const navigator = useNavigator();
	const { name, people } = StoreQrChat();

	const handleConnect = () => {
		navigator.pushPage(
			<Navigator.Page name="connect" title={<T>{lang.qrChat.connect}</T>}>
				<ConnectPage />
			</Navigator.Page>,
		);
	};

	return (
		<S.PeoplePage>
			<S.Person>
				<Text variant="header">{t(lang.qrChat.you, { name })}</Text>
				<Text color="secondary600">
					<T>{lang.qrChat.thisDevice}</T>
				</Text>
			</S.Person>
			{people.map((person) => (
				<S.Person key={person.id}>
					<Text variant="header">{person.name}</Text>
					<Text color={person.isDirect ? "success600" : "info600"}>
						<T>{person.isDirect ? lang.qrChat.direct : lang.qrChat.relayed}</T>
					</Text>
				</S.Person>
			))}
			<Button variant="full" size="size800" onClick={handleConnect}>
				<T>{lang.qrChat.connectAnother}</T>
			</Button>
		</S.PeoplePage>
	);
};
