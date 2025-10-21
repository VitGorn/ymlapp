import React, { useCallback, useContext, useEffect, useState } from 'react'
import {
    Button,
    Card,
    Modal,
    Portal,
    Text,
    useTheme,
} from 'react-native-paper'
import {useForm} from 'react-hook-form'

//yml-c components
import {
    IApiBadResponse,
    IApiGoodResponse,
    IApiUserSettings,
    IDropdownItem,
} from '@/components/types'
import { IAppTheme } from '@/components/theme'
import Select from '@/components/modules/Common/Select'
import YmlLocalStorage from '@/components/services/YmlLocalStorage'
import { YmlAppContext } from '@/components/context/YmlAppContext'


interface IAccountSettingsFormData {
    tz: string
}

let timeZoneOffsets: {[zone in string]: number} = {}

export default function AccountSettings()  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colorsV2} = useTheme<IAppTheme>()

    const [openedModal, setOpenedModal] = useState<string>('')
    const [currentTZ, setCurrentTZ] = useState<string>('')
    const [timeZonesList, setTimeZonesList] = useState<IDropdownItem<string>[]>([])
    const [inLoadSettings, setInLoadSettings] = useState<boolean>(false)

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<IAccountSettingsFormData>()

    useEffect(() => {
        register('tz', {
            required : 'Укажите, пожалуйста, Ваш часовой пояс'
        })
    }, [register])

    useEffect(() => {
        if (!ctx.webApi.isLogIn()) {
            return
        }

        if (inLoadSettings) {
            return
        }
        setInLoadSettings(true)

        ctx.webApi.getUserSettings().then((data: IApiBadResponse | IApiUserSettings) => {
            if (data.ok === 0) {
                ctx.toaster.send(
                    'danger',
                    'Произошла ошибка при загрузке настроек',
                    data.error ? data.error :
                        'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку'
                )
                return
            }
            setCurrentTZ(data.client.timeZone)
            setValue('tz', data.client.timeZone)
            timeZoneOffsets = data.offset

            const zones: IDropdownItem<string>[] = []
            Object.keys(data.zones).forEach((zoneId: string) => {
                zones.push({
                    name: data.zones[zoneId],
                    value: zoneId
                })
            })
            setTimeZonesList(zones)
        })
    }, [])

    const onSubmit = useCallback((formData: IAccountSettingsFormData) => {
        hideModal()

        if (!ctx.webApi.isLogIn()) {
            ctx.toaster.send(
                'danger',
                'Произошла ошибка при сохранении настроек',
                'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку'
            )
            return
        }

        ctx.webApi.saveUserSettings(formData.tz).then((data: IApiBadResponse | IApiGoodResponse) => {
            if (data.ok === 0) {
                ctx.toaster.send(
                    'danger',
                    'Произошла ошибка при загрузке настроек',
                    data.error ? data.error :
                        'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку'
                )
            } else {
                ctx.toaster.send('success', 'Настройки успешно сохранены')
                setCurrentTZ(formData.tz)
                if (timeZoneOffsets[formData.tz]) {
                    const localStorage = new YmlLocalStorage()
                    localStorage.saveTimeZoneOffset(timeZoneOffsets[formData.tz] * 1000)
                }
            }
        })
    }, [])

    const hideModal = () => {
        setOpenedModal('')
    }

    const openModal = (name: string) => {
        setOpenedModal(name)
    }

    const onClickBlock = () => {
        openModal('settings')
    }

    return (
        <>
            <Card
                style={{...YmlStyles.card.warning.body, marginBottom: 80}}
                mode="outlined"
                key="create-device-block"
                onPress={onClickBlock}
            >
                <Card.Title
                    style={YmlStyles.card.warning.title}
                    titleStyle={YmlStyles.card.warning.titleText}
                    titleVariant="titleLarge"
                    title="Настроить"
                />
                <Card.Content style={{paddingTop: 20}}>
                    <Text variant="bodyMedium" style={{color: colorsV2.onBackground}}>
                        часовой пояс
                    </Text>
                </Card.Content>
            </Card>
            <Portal>
                <Modal
                    visible={openedModal === 'settings'}
                    onDismiss={hideModal}
                    contentContainerStyle={YmlStyles.modalStyle}
                >
                    <Text variant='titleLarge'>Настройка аккаунта</Text>
                    <Select
                        label={"Часовой пояс"}
                        value={currentTZ}
                        icon={"earth"}
                        error={!!errors?.tz}
                        errorMessage={errors?.tz?.message}
                        options={timeZonesList}
                        onChange={(value: number | string) => {
                            setValue('tz', value.toString())
                        }}
                    />
                    <Button
                        mode='contained'
                        style={[YmlStyles.successBtn,{marginBottom:5, marginTop: 10}]}
                        textColor={YmlStyles.successBtn.color}
                        onPress={handleSubmit(onSubmit)}
                        contentStyle={{justifyContent: 'flex-start'}}
                    >
                        Сохранить
                    </Button>
                </Modal>
            </Portal>
        </>
    )
}
