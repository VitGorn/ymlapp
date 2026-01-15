import React, { useContext, useEffect, useState, useCallback, useRef } from 'react'
import {
    Card,
    useTheme
} from 'react-native-paper';
import {ScrollView, Platform, RefreshControl} from 'react-native';

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    IApiBadResponse,
    IApiClientDevicesResponse,
    IClientDevice,
} from '@/components/types'
import CreateNewDevice from '@/components/modules/Devices/CreateNewDevice'
import AccountSettings from '@/components/modules/Devices/AccountSettings'

//devices
import YmlTrBlock from '@/components/modules/Devices/YmlTrBlock'
import Sten3Block from '@/components/modules/Devices/Sten3Block'
import Sten3HeaterBlock from '@/components/modules/Devices/Sten3HeaterBlock'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { SETTINGS_MODE_ACTION_ADD_DEVICE } from '@/components/consts'
import { useRouter } from 'expo-router'

const isWeb = Platform.OS === 'web'
const AUTO_REFRESH_INTERVAL = 15000 // 15 секунд

export default function DevicesList()  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors} = useTheme<IAppTheme>()
    const router = useRouter()

    let [inLoadDevices, setInLoadDevices] = useState<boolean>(true)
    let [loadedDevices, setLoadedDevices] = useState<IClientDevice[]>([])
    let [refreshing, setRefreshing] = useState<boolean>(false)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)

    // Функция загрузки устройств
    const loadDevices = useCallback(async (showLoading: boolean = true) => {
        if (!ctx.webApi.isLogIn()) {
            setInLoadDevices(false)
            return
        }

        if (showLoading) {
            setInLoadDevices(true)
        }
        
        try {
            const data: IApiClientDevicesResponse | IApiBadResponse = await ctx.webApi.loadClientDevices()
            
            if (data.ok === 0) {
                if (showLoading) {
                    ctx.toaster.send(
                        'danger',
                        'Ошибка при получении списка устройств',
                        data.error ? data.error : 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку'
                    )
                }
                return
            }

            setLoadedDevices(data.devices)
        } catch (error) {
            if (showLoading) {
                ctx.toaster.send('danger', 'Ошибка', 'Не удалось загрузить устройства')
            }
        } finally {
            setInLoadDevices(false)
            setRefreshing(false)
        }
    }, [ctx])

    // Первоначальная загрузка и автообновление каждые 15 секунд
    useEffect(() => {
        // Первоначальная загрузка
        loadDevices(true)
        
        // Автообновление каждые 15 секунд
        intervalRef.current = setInterval(() => {
            loadDevices(false) // Без показа индикатора загрузки
        }, AUTO_REFRESH_INTERVAL)

        // Очистка интервала при размонтировании
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
            }
        }
    }, [loadDevices])

    // Pull-to-refresh (для мобильных)
    const onRefresh = useCallback(() => {
        setRefreshing(true)
        loadDevices(false)
    }, [loadDevices])

    const selectOneDevice = (deviceId: number, deviceType: string) => {
        console.log('selectOneDevice', deviceId, deviceType)
        
        // На web переходим напрямую на устройство (без Bluetooth привязки)
        if (isWeb || ctx.devices[deviceId]) {
            return router.navigate({
                pathname: '/device/[id]',
                params: { id: deviceId }
            })
        }

        // На мобильных - через настройку если устройство не привязано
        return router.navigate({
            pathname: '/settings/[action]/[id]/edit',
            params: {
                id: deviceId,
                action: SETTINGS_MODE_ACTION_ADD_DEVICE,
                type: deviceType,
                version: ''
            }
        })
    }

    const createNewDeviceByType = (deviceType: string) => {
        console.log('startCreateDevice', deviceType)
        return router.navigate({
            pathname: '/settings/[action]/[id]/edit',
            params: {
                id: 0,
                action: SETTINGS_MODE_ACTION_ADD_DEVICE,
                type: deviceType,
                version: ''
            }
        })
    }

    const showOneDeviceBlock = (item: IClientDevice, key: number) => {
        const savedDevice = ctx.devices[item.id] ? ctx.devices[item.id] : null
        switch (item.deviceCode) {
            case 'yml-tr':
                return (
                    <YmlTrBlock
                        savedDevice={savedDevice}
                        device={item}
                        onSelectDevice={selectOneDevice}
                        key={'device-list-' + key}
                    />
                )
            case 'STEN3':
                return (
                    <Sten3Block
                        savedDevice={savedDevice}
                        device={item}
                        onSelectDevice={selectOneDevice}
                        key={'device-list-' + key}
                    />
                )
            case 'STEN3Heater':
                return (
                    <Sten3HeaterBlock
                        savedDevice={savedDevice}
                        device={item}
                        onSelectDevice={selectOneDevice}
                        key={'device-list-' + key}
                    />
                )
            case 'yml-ot':
            case 'pwt-sf':
            case 'pwt-swf':
            default:
                //TODO может писать что устройство не поддерживается этим приложением?
                return null
        }
    }

    if (inLoadDevices) {
        return (
            <Card style={YmlStyles.card.info.body} mode="contained">
                <Card.Title
                    title="Идет загрузка списка устройств..."
                    style={YmlStyles.card.info.title}
                    titleStyle={YmlStyles.card.info.titleText}
                />
            </Card>
        )
    }

    return (
        <ScrollView 
            style={{backgroundColor:colors.mainBackground}}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={[colors.primary]}
                    tintColor={colors.primary}
                />
            }
        >
            {loadedDevices.map(showOneDeviceBlock)}
            {/* Создание нового устройства доступно только на мобильных (требует Bluetooth) */}
            {!isWeb && (
                <CreateNewDevice
                    onSelectType={createNewDeviceByType}
                />
            )}
            {/* Web-версия: информация об ограничениях */}
            {isWeb && (
                <Card style={{...YmlStyles.card.info.body, marginTop: 16}} mode="contained">
                    <Card.Title
                        title="Веб-версия"
                        style={YmlStyles.card.info.title}
                        titleStyle={YmlStyles.card.info.titleText}
                    />
                    <Card.Content>
                        <Card.Content style={{paddingHorizontal: 0}}>
                            {/* @ts-ignore */}
                            <Card.Content style={{fontSize: 14, color: colors.onBackground}}>
                                Для добавления новых устройств используйте мобильное приложение (требуется Bluetooth).
                            </Card.Content>
                        </Card.Content>
                    </Card.Content>
                </Card>
            )}
            <AccountSettings />
        </ScrollView>
    )
}
