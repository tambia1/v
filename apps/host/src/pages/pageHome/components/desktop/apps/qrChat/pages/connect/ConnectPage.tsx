import { Button } from "@src/components/button/Button";
import { Icon } from "@src/components/icon/Icon";
import { Loader } from "@src/components/loader/Loader";
import { useNavigator } from "@src/components/navigator/hooks/UseNavigator";
import { Text } from "@src/components/text/Text";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { usePairing } from "../../hooks/UsePairing";
import { decodeCode } from "../../QrChat.utils";
import { StoreQrChat } from "../../stores/StoreQrChat";
import { Qr } from "./components/qr/Qr";
import { Scanner } from "./components/scanner/Scanner";
import * as S from "./ConnectPage.styles";

export const ConnectPage = () => {
	const { t } = useTranslation();
	const navigator = useNavigator();
	const people = StoreQrChat((state) => state.people);
	const { code, connectedId, start, scan, reset } = usePairing();
	const [isCameraError, setIsCameraError] = useState(false);
	const connectedPerson = people.find(({ id }) => id === connectedId);

	const handleOpenChat = () => {
		const peopleIndex = navigator.pages.findIndex(({ page }) => page.props.name === "people");

		if (peopleIndex >= 0) {
			navigator.removePage(peopleIndex);
		}

		navigator.popPage();
	};

	if (connectedId) {
		return (
			<S.ConnectPage>
				<Icon iconName="iconCheckCircle" size="size600" />
				<Text variant="header">{connectedPerson ? t(lang.qrChat.connectedTo, { name: connectedPerson.name }) : <T>{lang.qrChat.connecting}</T>}</Text>
				<Text>{t(lang.qrChat.peopleInChat, { count: people.length + 1 })}</Text>
				<Button variant="full" size="size800" onClick={handleOpenChat}>
					<T>{lang.qrChat.openChat}</T>
				</Button>
				<Button variant="stroke" size="size800" onClick={reset}>
					<T>{lang.qrChat.connectAnother}</T>
				</Button>
			</S.ConnectPage>
		);
	}

	if (isCameraError) {
		return (
			<S.ConnectPage>
				<Text>
					<T>{lang.qrChat.cameraError}</T>
				</Text>
				<Button variant="full" size="size800" onClick={() => setIsCameraError(false)}>
					<T>{lang.qrChat.tryAgain}</T>
				</Button>
			</S.ConnectPage>
		);
	}

	return (
		<S.ConnectPage>
			<S.Code>{code ? <Qr text={code} /> : <Loader size="size500" />}</S.Code>
			<Text>
				<T>{lang.qrChat.holdPhones}</T>
			</Text>
			<S.Camera>
				<Scanner onReady={start} onScan={scan} onError={() => setIsCameraError(true)} />
			</S.Camera>
			<Text>
				<T>{decodeCode(code)?.type === "reply" ? lang.qrChat.showReply : lang.qrChat.looking}</T>
			</Text>
		</S.ConnectPage>
	);
};
