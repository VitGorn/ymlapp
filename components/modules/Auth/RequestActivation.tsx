import React, { useContext, useState } from 'react'
import {Button, Card, Text, useTheme} from 'react-native-paper';

import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { View } from 'react-native'

interface IProps {
    myEmail: string,
    onDone?: () => void,
    onClose?: () => void,
}

export default function RequestActivation(props: IProps) {

    const ctx = useContext(YmlAppContext)!
    const {YmlStyles} = useTheme<IAppTheme>()

    let [isActivationSubmitting, setIsActivationSubmitting] = useState<boolean>(false)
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
        ctx.webApi.requestActivation(props.myEmail).then(afterSendActivation)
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
        <Card style={YmlStyles.card.success.body} mode="contained">
            <Card.Title
                titleStyle={YmlStyles.card.success.titleText}
                style={YmlStyles.card.success.title}
                titleVariant="titleLarge"
                title="Запрос кода активации"
            />
            <Card.Content>
                <Text variant="bodyMedium" style={{...YmlStyles.card.success.text, marginTop: 20}}>
                    Если Вы не получили письмо с кодом активации, Вы можете
                    отправить его повторно
                </Text>
                <Text variant="bodyMedium" style={YmlStyles.card.success.text}>
                    Код будет отправлен на адрес {props.myEmail}
                </Text>
                <Text variant="bodyMedium" style={YmlStyles.card.success.text}>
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
                    style={YmlStyles.successBtn}
                    textColor={YmlStyles.successBtn.color}
                >
                    Отправить
                </Button>
            </Card.Actions>
        </Card>
    );
};
