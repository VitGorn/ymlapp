import { activateKeepAwake, deactivateKeepAwake } from 'expo-keep-awake'
import { useContext, useEffect, useState } from 'react'
import { ScrollView } from 'react-native'
import {
    ActivityIndicator,
    Button, Card,
    MD2Colors,
    Modal,
    Portal,
    ProgressBar,
    Text,
    useTheme,
} from 'react-native-paper'

//yml-c
import {
    INSTALL_SOFT_STAGE_GET_CONTENT,
    INSTALL_SOFT_STAGE_GET_LENGTH,
    INSTALL_SOFT_STAGE_GET_START_SEND,
    INSTALL_SOFT_STAGE_NONE,
    INSTALL_SOFT_STAGE_RESULT,
    INSTALL_SOFT_STAGE_START,
} from '@/components/consts'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import {
    YC_BLE_EVENT_CHANGE_CONNECTED,
    YcBleDataChangeConnected,
} from '@/components/services/bluetooth/YcBleEventEmitter'
import {
    YC_INSTALL_FATAL_ERROR,
    YC_INSTALL_GET_SOFT_CONTENT,
    YC_INSTALL_GET_SOFT_CONTENT_C,
    YC_INSTALL_GET_SOFT_LENGTH,
    YC_INSTALL_RESULT,
    YC_INSTALL_SEND_SOFT_PART,
    YC_INSTALL_START_SEND_CONTENT,
    YcInstallFatalError,
    YcInstallGetSoftLength,
    YcInstallResult,
    YcInstallSendSoftPart,
} from '@/components/services/install/YcInstallEventEmitter'
import YmlInstallSoft from '@/components/services/install/YmlInstallSoft'
import YmlInstallSoftC from '@/components/services/install/YmlInstallSoftC'
import { IAppTheme } from '@/components/theme'
import { IAttachedDevice, TCbVoid } from '@/components/types'
import { useRouter } from 'expo-router'

interface IProps {
    deviceId: number
    deviceType: string
    nextVersion: string
    onCloseSettings: TCbVoid
}

let softInstaller = new YmlInstallSoft()
let softInstallerC = new YmlInstallSoftC()

export default function UpdateSoftPage(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const router = useRouter()
    const {YmlStyles} = useTheme<IAppTheme>()

    const [curDevice] = useState<IAttachedDevice>(ctx.devices[props.deviceId]!)
    const type = props.deviceType

    let [stage, setStage] = useState<number>(INSTALL_SOFT_STAGE_NONE)
    let [softLength, setSoftLength] = useState<number>(0)
    let [sendByte, setSendByte] = useState<number>(0)
    let [isConnected, setIsConnected] = useState<boolean>(ctx.bleClient.getIsConnected())

    const onBleChangeConnected = (data: YcBleDataChangeConnected) => {
        setIsConnected(data.connected)
    }

    const returnToDevices = () => {
        props.onCloseSettings()
        //return router.navigate('/deviceList')
    }

    const onSoftStartInstall = () => {
        setStage(INSTALL_SOFT_STAGE_START)
    }

    const onSoftGetLength = (data: YcInstallGetSoftLength) => {
        setStage(INSTALL_SOFT_STAGE_GET_LENGTH)
        setSoftLength(data.length)
    }

    const onSoftGetContent = () => {
        setStage(INSTALL_SOFT_STAGE_GET_CONTENT)
    }

    const onSoftStartSend = () => {
        setStage(INSTALL_SOFT_STAGE_GET_START_SEND)
    }

    const onSoftPartSending = (data: YcInstallSendSoftPart) => {
        setSendByte(data.sending)
    }

    const onError = (data: YcInstallFatalError) => {
        deactivateKeepAwake()

        ctx.toaster.send(
            'danger',
            'Установка прошивки завершилась ошибкой',
            data.error
        )
        setStage(INSTALL_SOFT_STAGE_NONE)
        setSoftLength(0)
        setSendByte(0)
    }

    const onGetInstallResult = (data: YcInstallResult) => {
        setStage(INSTALL_SOFT_STAGE_RESULT)

        if (data.result) {
            deactivateKeepAwake()
            ctx.toaster.send(
                'success',
                'Установка завершена',
                'Для завершения установки устройство будет перезагружено'
            )
            returnToDevices()
        } else {
            onError({
                error: 'Произошла ошибка при записи прошивки в память контроллера. Повторите попытку'
            })
        }
    }

    const startSoftUpdate = () => {
        // Запрет OTA при пустом/неизвестном типе — риск неверного протокола прошивки
        if (!type) {
            ctx.toaster.send(
                'danger',
                'Обновление невозможно',
                'Тип устройства не определён. Обратитесь в тех. поддержку.'
            )
            return
        }

        activateKeepAwake()
        onSoftStartInstall()
        if (type != 'yml-tr') {
            softInstallerC.startUpdateSoft(props.nextVersion)
        } else {
            softInstaller.startUpdateSoft(props.nextVersion)
        }
    }

    useEffect(
        () => {
            ctx.bleClient.emitter.addListener(YC_BLE_EVENT_CHANGE_CONNECTED, onBleChangeConnected)

            // Запрет OTA при пустом/неизвестном типе
            if (!type) {
                return () => {
                    ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_CHANGE_CONNECTED)
                }
            }

            if (type != 'yml-tr') {
                softInstallerC.setBleSender(ctx.bleClient.sender)
                softInstallerC.setBleEmitter(ctx.bleClient.emitter)
                softInstallerC.setDevice(curDevice)

                softInstallerC.emitter.addListener(YC_INSTALL_GET_SOFT_LENGTH, onSoftGetLength)
                softInstallerC.emitter.addListener(YC_INSTALL_GET_SOFT_CONTENT_C, onSoftGetContent)
                softInstallerC.emitter.addListener(YC_INSTALL_START_SEND_CONTENT, onSoftStartSend)
                softInstallerC.emitter.addListener(YC_INSTALL_SEND_SOFT_PART, onSoftPartSending)
                softInstallerC.emitter.addListener(YC_INSTALL_FATAL_ERROR, onError)
                softInstallerC.emitter.addListener(YC_INSTALL_RESULT, onGetInstallResult)

                return () => {
                    ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_CHANGE_CONNECTED)

                    softInstallerC.emitter.clearAllListeners()
                }
            } else {
                softInstaller.setBleSender(ctx.bleClient.sender)
                softInstaller.setBleEmitter(ctx.bleClient.emitter)
                softInstaller.setDevice(curDevice)

                softInstaller.emitter.addListener(YC_INSTALL_GET_SOFT_LENGTH, onSoftGetLength)
                softInstaller.emitter.addListener(YC_INSTALL_GET_SOFT_CONTENT, onSoftGetContent)
                softInstaller.emitter.addListener(YC_INSTALL_START_SEND_CONTENT, onSoftStartSend)
                softInstaller.emitter.addListener(YC_INSTALL_SEND_SOFT_PART, onSoftPartSending)
                softInstaller.emitter.addListener(YC_INSTALL_FATAL_ERROR, onError)
                softInstaller.emitter.addListener(YC_INSTALL_RESULT, onGetInstallResult)

                return () => {
                    ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_CHANGE_CONNECTED)

                    softInstaller.emitter.clearAllListeners()
                }
            }
        },
        []
    )

    const isStartedInstall = stage > INSTALL_SOFT_STAGE_NONE

    if (!isConnected) {
        if (!isStartedInstall || stage === INSTALL_SOFT_STAGE_RESULT) {
            returnToDevices()
            return null
        } else {
            return <Card style={YmlStyles.card.warning.body} mode="contained">
                <Card.Title
                    title="Установка не завершена"
                    style={YmlStyles.card.warning.title}
                    titleStyle={YmlStyles.card.warning.titleText}
                />
                <Card.Content>
                    <Text variant="bodyMedium" style={YmlStyles.card.warning.text}>
                        Похоже, в процессе установки произошел разрыв соединения с устройством. Перед повторной
                        попыткой перезагрузите, пожалуйста, устройство.
                    </Text>
                    <Button
                        mode='contained'
                        icon="arrow-right-bold-circle"
                        onPress={returnToDevices}
                        style={{...YmlStyles.successBtn, marginTop:10, marginBottom: 10}}
                        textColor={YmlStyles.successBtn.color}
                    >
                        Вернуться к устройству
                    </Button>
                </Card.Content>
            </Card>
        }
    }

    // Запрет OTA при пустом/неизвестном типе
    if (!type) {
        return <ScrollView>
            <Card style={YmlStyles.card.danger.body} mode="contained">
                <Card.Title
                    title="Обновление невозможно"
                    style={YmlStyles.card.danger.title}
                    titleStyle={YmlStyles.card.danger.titleText}
                />
                <Card.Content>
                    <Text variant="bodyMedium" style={YmlStyles.card.danger.text}>
                        Тип устройства не определён. Обновление прошивки невозможно, так как может привести
                        к использованию неверного протокола.
                    </Text>
                    <Button
                        mode='contained'
                        icon="arrow-left-bold-circle"
                        onPress={returnToDevices}
                        style={{...YmlStyles.dangerBtn, marginTop:10, marginBottom: 10}}
                        textColor={YmlStyles.dangerBtn.color}
                    >
                        Вернуться
                    </Button>
                </Card.Content>
            </Card>
        </ScrollView>
    }

    return <ScrollView>
        <Card style={YmlStyles.card.success.body} mode="contained">
            <Card.Title
                title="Доступно обновление прошивки"
                style={YmlStyles.card.success.title}
                titleStyle={YmlStyles.card.success.titleText}
            />
            <Card.Content>
                <Text variant="bodyLarge" style={YmlStyles.card.success.text}>
                    Вы можете обновить прошивку до версии
                      <Text style={{fontWeight:'bold'}}> {props.nextVersion}</Text>
                </Text>
            </Card.Content>
            <Card.Actions>
                <Button
                    mode='contained'
                    buttonColor={MD2Colors.blue600}
                    style={[YmlStyles.successBtn,{marginTop:5}]}
                    textColor={YmlStyles.successBtn.color}
                    onPress={startSoftUpdate}
                    disabled={false}
                    icon="arrow-right-bold-circle"
                >
                    Обновить
                </Button>
            </Card.Actions>
        </Card>
        <Portal>
            <Modal
                visible={isStartedInstall}
                dismissable={false}
                contentContainerStyle={YmlStyles.updateSoftModal}
            >
                <Text variant="bodyLarge">Идет установка</Text>
                <Text variant="bodyMedium">Пожалуйста, не выключайте телефон и устройство...</Text>
                {(stage >= INSTALL_SOFT_STAGE_GET_LENGTH) &&
                    <Text variant="bodyMedium">* Загружен размер новой прошивки {softLength ? (softLength/1000).toFixed(2)+' кБ' : '...'}</Text>
                }
                {(stage >= INSTALL_SOFT_STAGE_GET_CONTENT) &&
                    <Text variant="bodyMedium">* Загружен код новой прошивки</Text>
                }
                {(stage >= INSTALL_SOFT_STAGE_GET_START_SEND) &&
                    <Text variant="bodyMedium">* Отправляем прошивку в устройство</Text>
                }
                {(stage >= INSTALL_SOFT_STAGE_GET_START_SEND) &&
                    <ProgressBar animatedValue={(sendByte/softLength)} color={MD2Colors.red500} />
                }
                {(stage !== INSTALL_SOFT_STAGE_RESULT) &&
                    <ActivityIndicator
                        animating={true}
                        color={MD2Colors.orange800}
                        size={30}
                        style={{ marginTop: 20 }}
                    />
                }
                {(stage >= INSTALL_SOFT_STAGE_RESULT) &&
                    <Button
                        mode='contained'
                        icon="arrow-right-bold-circle"
                        onPress={returnToDevices}
                        style={{...YmlStyles.successBtn, marginTop:10, marginBottom: 10}}
                        textColor={YmlStyles.successBtn.color}
                    >
                        Вернуться к устройствам
                    </Button>
                }
            </Modal>
        </Portal>
    </ScrollView>
}