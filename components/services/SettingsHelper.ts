import {
    SETTINGS_MODE_ACTION_ADD_DEVICE,
    SETTINGS_MODE_ACTION_INSTALL_SOFT,
    SETTINGS_MODE_ACTION_SET_WIFI,
} from '@/components/consts'

export default class SettingsHelper {

    static getActionComment (action: string): string {
        let comment = ""
        switch (action) {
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

        return comment
    }

    static getActionName (action: string): string {
        let actionName = ''
        if (action === SETTINGS_MODE_ACTION_ADD_DEVICE) {
            actionName = 'Добавление устройства'
        } else if (action === SETTINGS_MODE_ACTION_SET_WIFI) {
            actionName = 'Настройка WiFI'
        } else if (action === SETTINGS_MODE_ACTION_INSTALL_SOFT) {
            actionName = 'Установка обновления'
        }

        return actionName
    }
}
