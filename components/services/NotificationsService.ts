import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import * as Device from 'expo-device'
import WebApi from '@/components/services/WebApi'
//import Constants from 'expo-constants';

export default class NotificationsService {

    private isRegistered: boolean = false

    public constructor () {
        Notifications.setNotificationHandler({
            handleNotification: async () => ({
                shouldShowAlert:true,
                shouldPlaySound: true,
                shouldSetBadge: true,
                shouldShowBanner: true,
                shouldShowList: true,
            }),
        })
    }

    public async registerForPushNotificationsAsync(
        onNotyReceive:(event: Notifications.Notification) => void,
        onResponseReceive: (event: Notifications.NotificationResponse) => void,
        webMyAuthKey: string
    ): Promise<void> {

        if (this.isRegistered) {
            return
        }

        try {
            const token = await this.getToken()
            console.log('expo-token:' + token)
            Notifications.addNotificationReceivedListener(onNotyReceive)
            Notifications.addNotificationResponseReceivedListener(onResponseReceive)

            this.isRegistered = true

            const api = new WebApi()
            api.setAuthKey(webMyAuthKey)
            await api.saveNotyToken(token)
        } catch (e) {
            console.error('expo-noty error: ' + e);
        }
    }

    /**
     * @throws Error
     * @private
     */
    private async getToken(): Promise<string> {
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('default', {
                name: 'YML Control',
                importance: 5,
                sound: 'default',
                enableVibrate: true,
                enableLights: true,
                //enableSounds: true,
                vibrationPattern: [0, 250, 250, 250],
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
                throw new Error('Разрешение не предоставлено для сообщений!');
            }

            const projectId = "237fae6a-1a95-432e-b928-04c06091fc07"
            //    Constants?.expoConfig?.extra?.eas?.package ?? Constants?.easConfig?.projectId;
            if (!projectId) {
                throw new Error('ID проекта не найдено');
            }

            try {
                return (
                    await Notifications.getExpoPushTokenAsync({
                        projectId,
                    })
                ).data;
            } catch (e: unknown) {
                throw new Error(`${e}`);
            }
        } else {
            throw new Error('Необходимо использовать физическое устройство');
        }
    }

}
