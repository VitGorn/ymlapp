import React  from 'react'
import {Card, Text, useTheme} from 'react-native-paper';

//yml-c components
import BleScanBtn from './BleScanBtn';
import {TCbVoid} from '@/components/types';
import { IAppTheme } from '@/components/theme'
import {
    SETTINGS_MODE_ACTION_ADD_DEVICE,
    SETTINGS_MODE_ACTION_INSTALL_SOFT,
    SETTINGS_MODE_ACTION_SET_WIFI,
} from '@/components/consts'


interface IProps {
    action: string
    onStartScan: TCbVoid,
    isScanning: boolean,
    bleState: string,
    isInAuth: boolean,
}

export default function NeedEnterToSettings(props: IProps)  {
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    let comment = ""
    switch (props.action) {
        case SETTINGS_MODE_ACTION_ADD_DEVICE:
            comment = "Для активации устройства приложение соединится с ним при помощи bluetooth, и завершит все настройки"
            break
        case SETTINGS_MODE_ACTION_SET_WIFI:
            comment = "Для настройки соединения WIFI приложение соединится с устройством при помощи " +
                "bluetooth, и передаст на него параметры вашей сети"
            break
        case SETTINGS_MODE_ACTION_INSTALL_SOFT:
            comment = "Для обновления ПО приложение соединится с устройством при помощи " +
                "bluetooth, и выполнит установку новой версии софта"
            break
    }

    const getButton = () => {
        return (
            <BleScanBtn
                isScanning={props.isScanning}
                isInAuth={props.isInAuth}
                onStartScan={props.onStartScan}
                disabled={props.bleState !== 'PoweredOn'}
            />
        )
    }

    return (
        <Card style={YmlStyles.successCard} mode="outlined">
            <Card.Title
                titleStyle={YmlStyles.successCardTitle}
                title={"Соединение с устройством"}
            />
            <Card.Content>
                <Text variant="bodyMedium" style={YmlStyles.infoCardTitle}>{comment}</Text>
                <Text variant="bodyMedium" style={{...YmlStyles.successCardTitle, marginTop: 20}}>Для этого:</Text>
                {(props.bleState !== 'PoweredOn') ? <Text variant="bodyMedium"
                  style={{color: colors.dangerText}}>0. Включите bluetooth на вашем мобильном устройстве</Text> : ''}
                <Text variant="bodyMedium" style={YmlStyles.successCardTitle}>1. Войдите в режим настроек, согласно инструкции устройства</Text>
                <Text variant="bodyMedium" style={YmlStyles.successCardTitle}>2. Нажмите на кнопку ниже, чтобы приложение начало поиск</Text>
                <Text variant="bodyMedium" style={YmlStyles.successCardTitle}>3. В процессе поиска телефон запросит разрешения, необходимые для работы приложения</Text>
            </Card.Content>
            <Card.Actions>
                {getButton()}
            </Card.Actions>
        </Card>
    )
}
