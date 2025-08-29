import React, { Component } from 'react'
import FlashMessage, { MessageOptions, MessageType, showMessage } from 'react-native-flash-message'
//import {
//    Notification,
//    NotificationBackgroundFetchResult,
//    Notifications,
//    Registered,
//} from 'react-native-notifications'
//import * as firebase from 'expo-firebase-app'
import { Platform } from 'react-native'

//yml-c services
import YmlLocalStorage from '@/components/services/YmlLocalStorage'
import WebApi from '@/components/services/WebApi'

//yml-c components
import {
    IApiBadResponse,
    IApiGoodResponse,
    IStartLoadedFromLocalStorage,
    TDevicesList,
    TWifiNetsList,
} from '@/components/types'
import {
    SETTINGS_MODE_ACTION_ADD_DEVICE,
    SETTINGS_MODE_ACTION_INSTALL_SOFT,
    SETTINGS_MODE_ACTION_SET_WIFI,
} from './consts'
import FrontLogIn from '@/components/modules/Auth/FrontLogIn'
import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import DevicesList from '@/components/modules/Devices/DevicesList'
import SettingsMode from '@/components/modules/SettingsMode/SettingsMode'
import DeviceWrapper from '@/components/modules/Device/DeviceWrapper'

import {
    initializeApp,
    getApp
} from '@react-native-firebase/app'
import {
    setBackgroundMessageHandler,
    onMessage,
    onNotificationOpenedApp,
    getInitialNotification,
    getToken,
    requestPermission,
    onTokenRefresh
} from '@react-native-firebase/messaging'

/*import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
})

function handleRegistrationError(errorMessage: string) {
    alert(errorMessage);
    throw new Error(errorMessage);
}

async function registerForPushNotificationsAsync() {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('YML', {
            name: 'YML',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            handleRegistrationError('Разрешение не предоставлено для сообщений!');
            return;
        }
        const projectId = "93c303b1-7255-423f-b1aa-3c45bfabac6b"
        //    Constants?.expoConfig?.extra?.eas?.package ?? Constants?.easConfig?.projectId;
        if (!projectId) {
            handleRegistrationError('ID проекта не найдено');
        }
        try {
            const pushTokenString = (
                await Notifications.getExpoPushTokenAsync({
                    projectId,
                })
            ).data;
            console.log(pushTokenString);
            return pushTokenString;
        } catch (e: unknown) {
            handleRegistrationError(`${e}`);
        }
    } else {
        handleRegistrationError('Необходимо использовать физическое устройство');
    }
}*/

// Проверка уведомления при запуске приложения
export const checkInitialNotification = async () => {
    try {
        const remoteMessage = await getInitialNotification();
        if (remoteMessage) {
            console.log('📱 INITIAL NOTIFICATION:', remoteMessage);
            console.log('Title:', remoteMessage.notification?.title);
            console.log('Body:', remoteMessage.notification?.body);
            console.log('Data:', remoteMessage.data);
        } else {
            console.log('📱 Нет начального уведомления');
        }
    } catch (error) {
        console.error('❌ Ошибка проверки начального уведомления:', error);
    }
}
interface IState {

    //one device
    devices: TDevicesList,
    wifiNets: TWifiNetsList,
    currentDeviceId: number | null,
    currentDeviceType: string | null,
    currentInstalledVersion: string | null,

    //web
    webClientIsLogIn: boolean,
    webMyEmail: string | false,
    webMyName: string | false,
    webMyAuthKey: string | false,

    //navigation
    settingAction: string | null,
}

class NewApp extends Component<any, IState> {

    private localStorage: YmlLocalStorage

    constructor (props = {}) {
        super(props)

        this.state = {
            devices: {},
            wifiNets: {},
            currentDeviceId: null,
            currentDeviceType: null,
            currentInstalledVersion: null,

            //web
            webClientIsLogIn: false,
            webMyEmail: false,
            webMyName: false,
            webMyAuthKey: false,

            //navigation
            settingAction: null,
        }

        this.toast = this.toast.bind(this)
        //for web
        this.onWebClientLogIn = this.onWebClientLogIn.bind(this)
        this.onWebClientLogOut = this.onWebClientLogOut.bind(this)

        this.renderMainContent = this.renderMainContent.bind(this)
        this.renderDeviceList = this.renderDeviceList.bind(this)
        this.renderCurrentDevice = this.renderCurrentDevice.bind(this)
        this.selectOneDevice = this.selectOneDevice.bind(this)
        this.returnToDevices = this.returnToDevices.bind(this)
        this.onOpenWiFiSettings = this.onOpenWiFiSettings.bind(this)
        this.onOpenInstallSoft = this.onOpenInstallSoft.bind(this)
        this.afterDeviceAuth = this.afterDeviceAuth.bind(this)
        this.onCloseSettings = this.onCloseSettings.bind(this)
        this.onSaveDeviceWifi = this.onSaveDeviceWifi.bind(this)

        this.localStorage = new YmlLocalStorage()
        console.log('deviceToken')
        try {

            // Инициализация Firebase
           /* const initializeFirebase = async () => {
                try {
                    if (!getApp()) {
                        await initializeApp();
                    }
                } catch (error) {
                    console.log('Firebase уже инициализирован или ошибка:', error.message);
                }
            }

            initializeFirebase()*/

                // Обработчик фоновых сообщений
                setBackgroundMessageHandler(async (remoteMessage) => {
                    console.log('📱 BACKGROUND MESSAGE RECEIVED:', remoteMessage);
                    console.log('Title:', remoteMessage.notification?.title);
                    console.log('Body:', remoteMessage.notification?.body);
                    console.log('Data:', remoteMessage.data);

                    // ВАЖНО: Всегда возвращайте Promise.resolve()
                    //return Promise.resolve();
                }

                // Обработчик сообщений в foreground
                const unsubscribeForeground = onMessage((remoteMessage) => {
                    console.log('📱 FOREGROUND MESSAGE RECEIVED:', remoteMessage);
                    console.log('Title:', remoteMessage.notification?.title);
                    console.log('Body:', remoteMessage.notification?.body);
                    console.log('Data:', remoteMessage.data);
                })

                // Обработчик обновления токена
                const unsubscribeTokenRefresh = onTokenRefresh((newToken) => {
                    console.log('📱 FCM TOKEN REFRESHED:', newToken);
                })

                return {
                    unsubscribeForeground,
                    //unsubscribeOpened,
                    unsubscribeTokenRefresh
                }
            }
            // Настройка обработчиков
            const unsubscribes = setupNotificationHandlers();

            // Проверка начального уведомления
            //checkInitialNotification();

            // Получение FCM токена
            const getFCMTokenAndSetup = async () => {
                try {
                    // Запрашиваем разрешение на уведомления
                    const authStatus = await requestPermission();
                    const enabled = authStatus === 1 || authStatus === 2;

                    if (enabled) {
                        console.log('✅ Уведомления разрешены');
                    } else {
                        console.log('❌ Уведомления запрещены');
                        return null;
                    }
                    // Получаем FCM токен
                    const fcmToken = await getToken();
                    if (fcmToken) {
                        console.log('🔑 FCM TOKEN:', fcmToken);
                        return fcmToken;
                    } else {
                        console.log('❌ Не удалось получить FCM токен');
                        return null;
                    }
                } catch (error) {
                    console.error('❌ Ошибка получения FCM токена:', error);
                    return null;
                }
            }

            // Получение FCM токена
            const token = getFCMTokenAndSetup();

            if (token) {
                console.log(token)
            } else {
                console.log('Не удалось получить FCM токен');
            }

        } catch (error) {
            console.error('❌ Ошибка инициализации:', error);
        }

        /*registerForPushNotificationsAsync()
        .then(token =>
            {const api = new WebApi()
                api.setAuthKey(this.state.webMyAuthKey)
                api.saveNotyToken(token)}
           {console.log(token)}
        )
        .catch((error: any) =>
            {this.toast('danger', 'Ошибка', error)}
        )
        const notificationListener = Notifications.addNotificationReceivedListener(notification => {
                        this.toast('danger', 'Сообщение от устройства',notification)
            console.log(notification);
                        //                setNotification(notification);
        })

        const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
            console.log(response);
        })*/

        // Request permissions on iOS, refresh token on Android
        //Notifications.events().registerRemoteNotificationsRegistered((event: Registered) => {
        //    console.log(event.deviceToken)
        //    if (event.deviceToken && this.state.webMyAuthKey) {
        //        const api = new WebApi()
        //        api.setAuthKey(this.state.webMyAuthKey)
        //        api.saveNotyToken(event.deviceToken)
        //    }

        //    if (Platform.OS === 'android') {
        //        Notifications.setNotificationChannel({
        //            channelId: 'YML',
        //            name: 'YML',
        //            importance: 5,
        //            description: 'YML',
        //            enableLights: true,
        //            enableVibration: true,
        //            showBadge: true,
        //            soundFile: 'doorbell1.mp3',  // place this in
                                                 // <project_root>/android/app/src/main/res/raw/custom_sound.mp3
        //            vibrationPattern: [200, 1000, 500, 1000, 500],
        //        })
        //    }
        //})

        //Notifications.events().
        //    registerNotificationReceivedForeground((notification: Notification, completion) => {
        //        if (notification.payload['gcm.notification.body']) {
        //            this.toast('danger', 'Сообщение от устройства',
        //                notification.payload['gcm.notification.body'])
        //        }

        //        completion({ alert: true, sound: true, badge: false })
        //    })

        //Notifications.events().
        //    registerNotificationReceivedBackground((
        //        notification: Notification,
        //        completion: (response: NotificationBackgroundFetchResult) => void,
        //    ) => {
                // Calling completion on iOS with `alert: true` will present the native iOS inApp
                // notification @ts-ignore
                //@ts-ignore
        //        completion({ alert: true, sound: true, badge: false })
        //    })

    }

    onWebClientLogIn (email: string, name: string, authKey: string) {
        this.toast(
            'success',
            'Вы успешно авторизовались!',
            'Обновляем информацию о Ваших устройствах ...',
        )
        this.setState((prevState: IState) => {
            prevState.webClientIsLogIn = true
            prevState.webMyEmail = email
            prevState.webMyName = name
            prevState.webMyAuthKey = authKey
            return prevState
        })

        //Notifications.registerRemoteNotifications() не знаю чем заменить

        this.localStorage.saveAuthInfo(true, email, name, authKey)
    }

    onWebClientLogOut () {
        this.setState((_prevState: IState) => {
            return { webClientIsLogIn: false }
        })
        this.localStorage.saveIssetAuth(false)
    }

    toast (
        type: MessageType,
        title: string,
        text?: string,
        autoHide?: boolean,
    ) {
        console.log('toast', type, title, text)
        const msgOptions: MessageOptions = {
            message: title,
            description: text,
            type: type,
            duration: 3500,
            //renderFlashMessageIcon - можно использовать для рендера
            autoHide: autoHide ? autoHide : true,
        }
        showMessage(msgOptions)
    }

    componentDidMount () {
        //test devices, использовать если нет возможности добавить реальные устрйоства
        // this.localStorage.saveDevices({491: {
        //     myId: 491,
        //     GUID: '7EF4E300-362C-4307-B302-824667EA2ED9',
        //     type: 'STEN3',
        // }, 490: {
        //     myId: 490,
        //     GUID: 'CE74BF49-8321-4991-823F-F4D6DA8AA97D',
        //     type: 'yml-tr',
        // }})

        // this.localStorage.clear()
        setTimeout(this.afterLoadDataFromLocalStorage.bind(this), 300)
    }

    private async afterLoadDataFromLocalStorage() {
        const data: IStartLoadedFromLocalStorage|null = await this.localStorage.getAppInfo()
        if (data === null) {
            return
        }

        this.setState((_prevState: IState) => {
            let currentDeviceId = _prevState.currentDeviceId
            if (!data.devices || !data.devices[_prevState.currentDeviceId]) {
                currentDeviceId = null
            }
            return {
                devices: data.devices,
                wifiNets: data.wifiNets,
                currentDeviceId: currentDeviceId,
                webClientIsLogIn: data.webClientIsLogIn,
                webMyEmail: data.webMyEmail,
                webMyName: data.webMyName,
                webMyAuthKey: data.webMyAuthKey,
            }
        })
    }

    private async onCloseSettings() {
        this.setState((_prevState: IState) => {
            return { settingAction: null, currentInstalledVersion: null }
        })
    }

    private async onSaveDeviceWifi (ssid: string, pass: string) {
        const newWifiNets = { ...this.state.wifiNets }
        newWifiNets[ssid] = pass
        await this.localStorage.saveWifiNets(newWifiNets)
        this.setState((_prevState: IState) => {
            return { wifiNets: newWifiNets, settingAction: null }
        })
    }

    private async afterDeviceAuth(id: number, guid: string, type: string) {
        if (!this.state.webMyEmail) {
            this.toast('danger', 'Для добавления устройства требуется активная авторизация')
            return
        }

        const api = new WebApi(id, guid)
        const response: IApiGoodResponse | IApiBadResponse = await api.attachDevice(this.state.webMyEmail)
        if (response.ok === 0) {
            if (response.error) {
                this.toast('danger', response.error)
            }
            return
        }

        this.setState((_prevState: IState) => {
            _prevState.devices[id] = {
                myId: id,
                GUID: guid,
                type: type
            }

            return {
                devices: _prevState.devices, //обновили список
                currentDeviceId: id //выбрали устройство, которое откроется после закрытия настроек
            }
        }, () => {
            this.localStorage.saveDevices(this.state.devices)
        })
    }

    private renderSettings() {
        return (
            <SettingsMode
                action={this.state.settingAction}
                deviceId={this.state.currentDeviceId}
                deviceType={this.state.currentDeviceType}
                nextVersion={this.state.currentInstalledVersion}
                attachedDevice={this.state.devices[this.state.currentDeviceId] ?? null}
                wifiNets={this.state.wifiNets}
                onToast={this.toast}
                onAuth={this.afterDeviceAuth}
                onCloseSettings={this.onCloseSettings}
                onSaveWifi={this.onSaveDeviceWifi}
                onReturnToDevices={this.returnToDevices}
            />
        )
    }

    private selectOneDevice(deviceId: number | null, deviceType: string) {
        this.setState((_prevState: IState) => {
            let settingAction = null
            if (deviceId === null || !_prevState.devices[deviceId]) {
                settingAction = SETTINGS_MODE_ACTION_ADD_DEVICE
            }

            return {
                currentDeviceId: deviceId,
                currentDeviceType: deviceType,
                settingAction: settingAction
            }
        })
    }

    private onOpenWiFiSettings() {
        this.setState((_prevState: IState) => {
            return {
                settingAction: SETTINGS_MODE_ACTION_SET_WIFI,
                currentInstalledVersion: null
            }
        })
    }

    private onOpenInstallSoft(version: string) {
        this.setState((_prevState: IState) => {
            return {
                settingAction: SETTINGS_MODE_ACTION_INSTALL_SOFT,
                currentInstalledVersion: version
            }
        })
    }

    private returnToDevices() {
        this.setState((_prevState: IState) => {
            return {
                currentDeviceId: null,
                currentDeviceType: null,
                settingAction: null,
                currentInstalledVersion: null
            }
        })
    }

    private renderCurrentDevice() {
        return (
            <DeviceWrapper
                savedDevice={this.state.devices[this.state.currentDeviceId]}
                onToast={this.toast}
                onBack={this.returnToDevices}
                onOpenWiFiSettings={this.onOpenWiFiSettings}
                onOpenInstallSoft={this.onOpenInstallSoft}
            />
        )
    }

    private renderDeviceList() {
        return (<>
            <DevicesTopBar
                title="Ваши устройства"
                onLogOut={this.onWebClientLogOut}
            />
            <DevicesList
                savedDevices={this.state.devices}
                apiAuthKey={this.state.webMyAuthKey}
                onToast={this.toast}
                onSelectDevice={this.selectOneDevice}
            />
        </>)
    }

    private renderMainContent() {
        if (!this.state.webClientIsLogIn) {
            return (
                <FrontLogIn
                    onToast={this.toast}
                    onLogIn={this.onWebClientLogIn}
                />
            )
        }

        if (this.state.settingAction !== null) {
            return this.renderSettings()
        }

        if (this.state.currentDeviceId && this.state.devices[this.state.currentDeviceId]) {
            return this.renderCurrentDevice()
        }

        return this.renderDeviceList()
    }

    render () {
        return (
            <>
                {this.renderMainContent()}
                <FlashMessage position="top"/>
            </>
        )
    }
}

export default NewApp
