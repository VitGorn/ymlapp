import React, { useCallback, useEffect, useState } from 'react'
import { Button, Card, HelperText, Text, TextInput, useTheme } from 'react-native-paper'
import { useForm, Controller } from 'react-hook-form'

//yml-c
import { IAppTheme } from '@/components/theme'
import { IDropdownItem, TWifiNetsList } from '@/components/types'
import WifiService from '@/components/services/WifiService'
import Select from '@/components/modules/Common/Select'

interface IProps {
    isNewDevice: boolean,
    oldSsid: string,
    wifiNets: TWifiNetsList,
    onChangeWifiSettings: (ssid: string, pass: string) => void,
    onCancelWifiSettings: () => void,
}

interface IBleWifiFormData {
    ssid: string
    pass: string
}

const wifiService = new WifiService()

export default function BleWifiForm(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    let [isSubmitting, setIsSubmitting] = useState<boolean>(false)
    let [availableNets, setAvailableNets] = useState<IDropdownItem<string>[]>([])
    let [useSecureField, setUseSecureField] = useState<boolean>(true)

    const {
        control,
        handleSubmit,
        formState: {errors},
    } = useForm<IBleWifiFormData>();

    useEffect(() => {
        wifiService.loadInfo().then(() => {
            if (!wifiService.issetInfo()) {
                return
            }
            setAvailableNets(wifiService.getNetsOptions())
        })
    }, []);


    const onSubmit = useCallback((formData: IBleWifiFormData) => {
        setIsSubmitting(true)
        props.onChangeWifiSettings(
            formData.ssid,
            formData.pass
        );
    }, []);



    const selectOldWifi = (ssid: string, pass: string) => {
        props.onChangeWifiSettings(ssid, pass)
    }

    const renderOldWifiBtn = (ssid: string, key: number) => {
        return (
            <Button
                key={"old-ssid-btn-" + key}
                mode="contained"
                icon="wifi"
                onPress={() => selectOldWifi(ssid, props.wifiNets[ssid])}
                style={{...YmlStyles.successDarkBtn, marginTop: 5, marginBottom: 5}}
                textColor={YmlStyles.successDarkBtn.color}
            >
                {ssid}
            </Button>
        )
    }


    const renderMsgIssetWifi = () => {
        if (props.oldSsid === '') {
            return;
        }

        const textStyle = [YmlStyles.successCardText, {marginBottom: 10}]

        return (
            <Card style={YmlStyles.successCard} mode="contained">
                <Card.Content>
                    <Text variant="titleMedium" style={textStyle}>
                        В устройстве сохранены настройки для сети {props.oldSsid}.
                    </Text>
                    <Text variant="titleMedium" style={textStyle}>
                        Вы можете оставить старые настройки или указать новые
                    </Text>
                </Card.Content>
                <Card.Actions>
                    <Button
                        mode="contained"
                        icon="arrow-right-bold-circle"
                        disabled={false}
                        onPress={() => {props.onCancelWifiSettings()}}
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
        if (!Object.keys(props.wifiNets).length) {
            return
        }

        return (
            <Card style={YmlStyles.primaryCard} mode="contained">
                <Card.Title
                    title={props.isNewDevice ? "Выбор WiFi для нового устройства" : "Выбор WiFi доступа"}
                    titleStyle={YmlStyles.primaryCardTitle}
                    subtitle=''
                    subtitleStyle={YmlStyles.primaryCardTitle}
                />
                <Card.Content>
                    <Text variant="titleMedium" style={YmlStyles.primaryCardText}>Вы можете выбрать одну из ранее настраиваемых сетей:</Text>
                    {Object.keys(props.wifiNets).map(renderOldWifiBtn)}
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
            <Card style={YmlStyles.primaryCard} mode="contained">
                <Card.Title
                    title={props.isNewDevice ? "Настройка WiFi для нового устройства" : "Редактирование WiFi доступов"}
                    titleStyle={YmlStyles.primaryCardTitle}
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
                                        onPress={() => {
                                            setUseSecureField(!useSecureField)
                                        }}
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

    return (
        <>
            {renderMsgIssetWifi()}
            {renderSavedWifi()}
            {renderFormWifi()}
        </>
    );

}
