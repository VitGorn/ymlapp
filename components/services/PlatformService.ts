// Platform detection utilities
import { Platform } from 'react-native'

export const isWeb = Platform.OS === 'web'
export const isAndroid = Platform.OS === 'android'
export const isIOS = Platform.OS === 'ios'

// Features availability
export const features = {
    bluetooth: !isWeb,
    wifi: !isWeb,
    pushNotifications: !isWeb,
    firmwareUpdate: !isWeb,
    deviceSetup: !isWeb,
}

export const getPlatformMessage = (feature: string): string => {
    if (isWeb) {
        return `${feature} недоступен в веб-версии. Используйте мобильное приложение.`
    }
    return ''
}
