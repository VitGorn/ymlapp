import React, { useCallback, useContext, useEffect, useState } from 'react'
import { Card, Divider, Text, useTheme } from 'react-native-paper'

//yml-c components
import BleScanBtn from './BleScanBtn';
import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import {
    YC_BLE_EVENT_CHANGE_STATE,
    YC_BLE_EVENT_END_SCAN,
    YC_BLE_EVENT_ERROR,
    YcBleDataChangeState,
    YcBleDataError,
} from '@/components/services/bluetooth/YcBleEventEmitter'
import SettingsHelper from '@/components/services/SettingsHelper'
import ContentSubHeader from '@/components/modules/Common/ContentSubHeader'

interface IProps {
    action: string
    isInAuth: boolean

}

export default function NeedEnterToSettings(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors, colorsV2} = useTheme<IAppTheme>()

    let [isScanning, setIsScanning] = useState<boolean>(false)
    let [currentBleState, setCurrentBleState] = useState<string>(ctx.bleClient.getCurrentBleState())

    const onStartScan = useCallback(() => {
        if (isScanning) {
            return
        }

        setIsScanning(true)
        ctx.bleClient.startScan()
    }, [isScanning])

    useEffect(() => {
        ctx.bleClient.emitter.addListener(YC_BLE_EVENT_CHANGE_STATE, (data: YcBleDataChangeState) => {
            setCurrentBleState(data.state)
        })
        ctx.bleClient.emitter.addListener(YC_BLE_EVENT_END_SCAN,  () => {
            setIsScanning(false)
        })
        ctx.bleClient.emitter.addListener(YC_BLE_EVENT_ERROR,  (data: YcBleDataError) => {
            ctx.toaster.send('danger', data.title, data.error)
        })

        return () => {
            ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_CHANGE_STATE)
            ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_END_SCAN)
            ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_ERROR)
        }
    }, [])

    return (
        <Card style={YmlStyles.card.success.body} mode="outlined">
            <Card.Title
                style={YmlStyles.card.success.title}
                titleStyle={YmlStyles.card.success.titleText}
                title={"Соединение с устройством"}
            />
            <Card.Content style={{paddingTop: 10}}>

                <Text variant="bodyMedium">{SettingsHelper.getActionComment(props.action)}</Text>
                <Text variant="bodyMedium">{SettingsHelper.getActionComment(props.action)}</Text>

                <ContentSubHeader color={colorsV2.services.success2} title="Ваши действия" />

                {(currentBleState !== 'PoweredOn') ? <Text variant="bodyMedium"
                  style={{color: colors.dangerText}}>0. Включите bluetooth на вашем мобильном устройстве</Text> : ''}
                <Text variant="bodyMedium">1. Войдите в режим настроек, согласно инструкции устройства</Text>
                <Text variant="bodyMedium">2. Нажмите на кнопку ниже, чтобы приложение начало поиск</Text>
                <Text variant="bodyMedium">3. В процессе поиска телефон запросит разрешения, необходимые для работы приложения</Text>
            </Card.Content>
            <Card.Actions>
                <BleScanBtn
                    isScanning={isScanning}
                    isInAuth={props.isInAuth}
                    onStartScan={onStartScan}
                    disabled={currentBleState !== 'PoweredOn'}
                />
            </Card.Actions>
        </Card>
    )
}
