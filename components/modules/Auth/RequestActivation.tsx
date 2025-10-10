import React, { useContext, useState } from 'react'
import {Button, Card, Text, useTheme} from 'react-native-paper';

import WebApi from "@/components/services/WebApi";
import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    myEmail: string,
    onDone?: () => void,
    onClose?: () => void,
}

export default function RequestActivation(props: IProps) {

    const ctx = useContext(YmlAppContext)!
    const {YmlStyles} = useTheme<IAppTheme>()
    if (!props.myEmail) {
        return null;
    }

    let webApi = new WebApi();

    let [isActivationSubmitting, setIsActivationSubmitting] = useState(false)
    const afterSendActivation = () => {
        setIsActivationSubmitting(false)
        ctx.toaster.send(
            'success',
            'Успешно',
            'Новый код активации отправлен на ваш email'
        )
        if (props.onDone) {
            props.onDone()
        }
    }
    const sendActivation = () => {
        setIsActivationSubmitting(true)
        webApi.requestActivation(props.myEmail).then(afterSendActivation)
    }

    const getCloseBtn = () => {
        if (!props.onClose) {
            return
        }
        return (
            <Button
                mode='text'
                onPress={props.onClose}
                textColor={YmlStyles.textBtnColor}
            >
                Вернуться
            </Button>
        )
    }

    return (
        <Card style={YmlStyles.successCard} mode="contained">
            <Card.Title
                title="Запрос кода активации"
                titleStyle={YmlStyles.successCardTitle}
            />
            <Card.Content>
                <Text variant="bodyMedium" style={YmlStyles.successCardText}>
                    Если Вы не получили письмо с кодом активации, Вы можете
                    отправить его повторно
                </Text>
                <Text variant="bodyMedium" style={YmlStyles.successCardText}>
                    Код будет отправлен на адрес {props.myEmail}
                </Text>
                <Text variant="bodyMedium" style={YmlStyles.successCardText}>
                    Код можно запрашивать раз в 10 минут
                </Text>
            </Card.Content>
            <Card.Actions>
                {getCloseBtn()}
                <Button
                    mode='contained'
                    loading={isActivationSubmitting}
                    disabled={isActivationSubmitting}
                    icon="arrow-right-bold-circle"
                    onPress={sendActivation}
                    style={YmlStyles.successDarkBtn}
                    textColor={YmlStyles.successDarkBtn.color}
                >
                    Отправить
                </Button>
            </Card.Actions>
        </Card>
    );
};
