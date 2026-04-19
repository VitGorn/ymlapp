import React, { useCallback, useContext, useEffect, useState } from 'react'
import { Button, Card, HelperText, Text, TextInput, useTheme } from 'react-native-paper'
import { useForm, Controller } from 'react-hook-form'
import {ScrollView} from 'react-native';

//yml-c
import { IAppTheme } from '@/components/theme'
import { IDropdownItem, TWifiNetsList } from '@/components/types'
import WifiService from '@/components/services/WifiService'
import Select from '@/components/modules/Common/Select'
import {
    YC_BLE_EVENT_CHANGE_CONNECTED,
    YcBleDataChangeConnected,
} from '@/components/services/bluetooth/YcBleEventEmitter'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { Redirect, useRouter } from 'expo-router'

interface IProps {
    oldSsid: string,
    wifiNets: TWifiNetsList,
}

interface IBleWifiFormData {
    ssid: string
    pass: string
}

const wifiService = new WifiService()

export default function BleWifiForm(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()
    const ctx = useContext(YmlAppContext)!

    let [isSubmitting, setIsSubmitting] = useState<boolean>(false)
    let [availableNets, setAvailableNets] = useState<IDropdownItem<string>[]>([])
    let [useSecureField, setUseSecureField] = useState<boolean>(true)
    let [isConnected, setIsConnected] = useState<boolean>(ctx.bleClient.getIsConnected())
    let [isSaved, setIsSaved] = useState<boolean>(false)
    let [isCanceled, setIsCanceled] = useState<boolean>(false)
    const [connectedDeviceId] = useState<number>(ctx.bleClient.getConnectedDevice().id)

    const {
        control,
        handleSubmit,
        formState: {errors},
    } = useForm<IBleWifiFormData>();

    useEffect(() => {
        ctx.bleClient.emitter.addListener(YC_BLE_EVENT_CHANGE_CONNECTED, onBleChangeConnected)

        wifiService.loadInfo().then(() => {
            if (!wifiService.issetInfo()) {
                return
            }
            setAvailableNets(wifiService.getNetsOptions())
        })

        return () => {
            ctx.bleClient.emitter.removeAllListeners(YC_BLE_EVENT_CHANGE_CONNECTED)
        }
    }, []);

    const changePwdSee = useCallback(() => {
        setUseSecureField(!useSecureField)
    }, [useSecureField])

    const onBleChangeConnected = (data: YcBleDataChangeConnected) => {
        setIsConnected(data.connected)
    }

    const onCancelWifiSettings = async () => {
        ctx.toaster.send('success', 'Отмена', 'Выйдите из режима настроек в устройстве')
        setIsCanceled(true)
        await ctx.bleClient.disconnect()
    }

    const onChangeWifiSettings = async (ssid: string, pass: string) => {
        await ctx.bleClient.sender.writeNewWifiSettings(ssid, pass)
        ctx.toaster.send('success', 'Сохранение wifi', 'Настройки переданы в устройство')
        if(ssid !== "#"){
            const newWifiNets = { ...ctx.wifiNets }
            newWifiNets[ssid] = pass
            await ctx.localStorage.saveWifiNets(newWifiNets)
            ctx.wifiNets = newWifiNets
            setIsSaved(true)
        }
    }

    const onSubmit = useCallback((formData: IBleWifiFormData) => {
        setIsSubmitting(true)
        onChangeWifiSettings(formData.ssid, formData.pass)
    }, []);

    const selectOldWifi = (ssid: string, pass: string) => {
        onChangeWifiSettings(ssid, pass)
    }

    const renderOldWifiBtn = (ssid: string, key: number) => {
        return (
            <Button
                key={"old-ssid-btn-" + key}
                mode="contained"
                icon="wifi"
                onPress={() => selectOldWifi(ssid, props.wifiNets[ssid])}
                style={{...YmlStyles.successBtn, marginTop: 5, marginBottom: 5}}
                textColor={YmlStyles.successBtn.color}
            >
                {ssid}
            </Button>
        )
    }

    const renderMsgIssetWifi = () => {
        if (props.oldSsid === '') {
            return;
        }

        const textStyle = [YmlStyles.card.success.text, {marginBottom: 10}]

        return (
            <Card style={YmlStyles.card.success.body} mode="contained">
                <Card.Content>
                    <Text variant="titleMedium" style={textStyle}>
                        В устройстве сохранены настройки {props.oldSsid}.
                    </Text>
                    <Text variant="titleMedium" style={textStyle}>
                        Вы можете оставить старые или указать новые
                    </Text>
                </Card.Content>
                <Card.Actions>
                    <Button
                        mode="contained"
                        icon="arrow-right-bold-circle"
                        disabled={false}
                        onPress={onCancelWifiSettings}
                        style={YmlStyles.infoBtn}
                        textColor={YmlStyles.infoBtn.color}
                    >
                        Оставить старые настройки
                    </Button>
                </Card.Actions>
            </Card>
        );
    }

    const renderSavedWifi = () => {
//        if (!Object.keys(props.wifiNets).length) {
//            return
//        }
        return (
            <Card style={YmlStyles.card.info.body} mode="contained">
                <Card.Title
                    title={"Выбор WiFi доступа"}
                    style={YmlStyles.card.info.title}
                    titleStyle={YmlStyles.card.info.titleText}
                    subtitle=''
                    subtitleStyle={YmlStyles.card.info.titleText}
                />
                <Card.Content>
                    <Text variant="titleMedium" style={YmlStyles.card.info.text}>Вы можете выбрать одну из ранее настраиваемых сетей:</Text>
                        {Object.keys(props.wifiNets).map(renderOldWifiBtn)}
                    <Button
                        key={"old-ssid-btn-"+4}
                        mode="contained"
                        icon="wifi-off"
                        onPress={() => selectOldWifi("#", "#")}
                        style={{...YmlStyles.successBtn, marginTop: 5, marginBottom: 5}}
                        textColor={YmlStyles.successBtn.color}
                    >
                        Без Wi-Fi
                    </Button>
                </Card.Content>
            </Card>
        )
    }

    const renderSelectNameField = () => {
        if (!availableNets.length) {
            return (
                <Controller
                    control={control}
                    rules={{required: 'Укажите, пожалуйста, Вашу wifi сеть'}}
                    render={({ field: { onChange, value } }) => (
                        <>
                            <TextInput
                                mode="flat"
                                label="Название сети"
                                error={!!errors?.ssid}
                                placeholder="myWiFINet"
                                onChangeText={onChange}
                                value={value}
                                right={<TextInput.Icon icon="wifi"/>}
                            />
                            <HelperText type="error" visible={!!errors?.ssid}>
                                {errors?.ssid?.message}
                            </HelperText>
                        </>
                    )}
                    name="ssid"
                />
            )
        }

        return (
            <Controller
                control={control}
                rules={{required: 'Выберите, пожалуйста, Вашу wifi сеть'}}
                render={({ field: { onChange, value } }) => (
                    <Select
                        label={"Название сети"}
                        value={value}
                        icon={"wifi"}
                        error={!!errors?.ssid}
                        errorMessage={errors?.ssid?.message}
                        options={availableNets}
                        onChange={onChange}
                    />
                )}
                name="ssid"
            />
        )
    }

    const renderFormWifi = () => {
        return (
            <Card style={YmlStyles.card.info.body} mode="contained">
                <Card.Title
                    title={"Редактирование WiFi доступов"}
                    style={YmlStyles.card.info.title}
                    titleStyle={YmlStyles.card.info.title}
                />
                <Card.Content>
                    {renderSelectNameField()}

                    <Controller
                        control={control}
                        rules={{required: 'Укажите, пожалуйста, пароль'}}
                        render={({ field: { onChange, value } }) => (
                            <>
                                <TextInput
                                    secureTextEntry={useSecureField}
                                    mode="flat"
                                    label="Пароль"
                                    error={!!errors?.pass}
                                    onChangeText={onChange}
                                    value={value}
                                    right={<TextInput.Icon
                                        icon={useSecureField ? "eye" : "eye-off"}
                                        onPress={changePwdSee}
                                    />}
                                    style={{marginTop: 5}}
                                />
                                <HelperText type="error" visible={!!errors?.pass}>
                                    {errors?.pass?.message}
                                </HelperText>
                            </>
                        )}
                        name="pass"
                    />
                </Card.Content>
                <Card.Actions>
                    <Button
                        mode="contained"
                        loading={isSubmitting}
                        disabled={isSubmitting}
                        icon="content-save-outline"
                        onPress={handleSubmit(onSubmit)}
                        style={YmlStyles.successBtn}
                        textColor={YmlStyles.successBtn.color}
                    >
                        Сохранить
                    </Button>
                </Card.Actions>
            </Card>
        )
    }

    if (isCanceled) {
        return <Redirect href={{
            pathname: '/device/[id]',
            params: { id: connectedDeviceId }
        }} />
    }

    if (!isConnected || isSaved) {
        return <Redirect href='/deviceList' />
    }

    return (
        <ScrollView>
            {renderMsgIssetWifi()}
            {renderSavedWifi()}
            {renderFormWifi()}
        </ScrollView>
    );

}
