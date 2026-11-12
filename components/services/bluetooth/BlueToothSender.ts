//@ts-ignore
import { Buffer } from 'buffer'
import {
    Device,
    BleManager,
    DeviceId,
    Subscription,
    Characteristic,
} from 'react-native-ble-plx'
import {
    CHARACTERISTIC_GUID_AND_AUTH,
    CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART,
    CHARACTERISTIC_SOFT_INSTALL_STOP,
    CHARACTERISTIC_SOFT_NEW_VERSION_LENGTH,
    CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART_OK,
    CHARACTERISTIC_WIFI_SETTINGS,
} from '@/components/consts'
import BleLog from '@/components/services/bluetooth/BleLog'


export default class BlueToothSender {

    private currentDevice: Device | null = null
    private currentBleDeviceId: DeviceId | false = false
    private myRequestMtu: number = 20
    private settingServiceUUID: string = ''
    private updateServiceUUID: string = ''

    /**
     * какие характеристики поддерживают Write Without Response (ключ — первые 8 символов UUID).
     * Android шлёт Write Command даже если GATT его не заявляет, iOS молча отбрасывает —
     * поэтому тип записи выбирается по реальным флагам из discovery
     */
    private writeWithoutResponseSupport: {[key: string]: boolean} = {}

    private readonly BleManager: BleManager

    public constructor () {
        this.BleManager = new BleManager()
    }

    public setDevice(device: Device)               { this.currentDevice = device }
    public getBleDevice(): Device | null           { return this.currentDevice }
    public setCurrentDeviceId(id: DeviceId | false){ this.currentBleDeviceId = id }
    public setWriteWithoutResponseSupport(map: {[key: string]: boolean}) { this.writeWithoutResponseSupport = map }
    public setSettingServiceUUID(uuid: string)     { this.settingServiceUUID = uuid }
    public setUpdateServiceUUID(uuid: string)      { this.updateServiceUUID = uuid }
    public setMtu(mtu: number)                     { this.myRequestMtu = mtu }
    public getMtu(): number                        { return this.myRequestMtu }
    public getCurrentDeviceId(): DeviceId | false  { return this.currentBleDeviceId }

    /** Назначается после успешного requestMTU. Хранит payload-size (mtu-3). */
    public setNegotiatedMtu(payloadSize: number) {
        // безопасный диапазон
        this.myRequestMtu = Math.max(20, Math.min(payloadSize, 509))
    }

    // -------------------- WiFi --------------------
    public async writeNewWifiSettings (ssid: string, pass: string) {
        await this.writeTextMessage(
            ssid + '||' + pass + '||e',
            this.settingServiceUUID,
            CHARACTERISTIC_WIFI_SETTINGS,
        )
    }

    // -------------------- OTA --------------------
    public async writeSoftStartLoad (newLength: number) {
        await this.writeTextMessage(
            newLength.toString(),
            this.updateServiceUUID,
            CHARACTERISTIC_SOFT_NEW_VERSION_LENGTH,
        )
    }

    /**
     * end of content send
     */
    public async writeSoftStopLoad () {
        await this.writeTextMessage(
            '1',
            this.updateServiceUUID,
            CHARACTERISTIC_SOFT_INSTALL_STOP,
        )
    }

    /**
     * send part of js file
     * @param {string} code
     */
    public async writeSoftSendPart (code: string) {
        await this.writeMessage(
            code,
            this.updateServiceUUID,
            CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART,
        )
    }

    /**
     * Отправка бинарного чанка прошивки (writeWithoutResponse).
     * data должна быть <= negotiated MTU payload size.
     */
    public async writeSoftSendPartC (data: Uint8Array): Promise<void> {
        if (!this.currentBleDeviceId || !this.updateServiceUUID) {
            BleLog.add('write', 'SKIPPED ota part: deviceId=' + this.currentBleDeviceId +
                ' updateServiceUUID="' + this.updateServiceUUID + '"')
            throw new Error('BLE not ready')
        }
        const withoutResponse = this.canWriteWithoutResponse(CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART)
        BleLog.add('write', CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART + ' ota part, ' + data.length + ' bytes, ' +
            (withoutResponse ? 'noResponse' : 'withResponse'))
        const base64 = Buffer.from(data).toString('base64')
        try {
            if (withoutResponse) {
                try {
                    await this.BleManager.writeCharacteristicWithoutResponseForDevice(
                        this.currentBleDeviceId,
                        this.updateServiceUUID,
                        CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART + this.updateServiceUUID.substring(8),
                        base64,
                    )
                } catch (error) {
                    const bleError = error as any; // Приведение к any
                    if (bleError.message?.includes("is not connected")) {
                        console.log("Запись отменена: устройство отключилось от BLE.");
                    } else {
                        // Если упало по другой причине (например, неверный UUID), лучше логировать
                        console.error("Ошибка записи BLE:", error);
                    }
                }
            } else {
                try {
                    await this.BleManager.writeCharacteristicWithResponseForDevice(
                        this.currentBleDeviceId,
                        this.updateServiceUUID,
                        CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART + this.updateServiceUUID.substring(8),
                        base64,
                    )
                } catch (error) {
                    const bleError = error as any; // Приведение к any
                    if (bleError.message?.includes("is not connected")) {
                        console.log("Запись отменена: устройство отключилось от BLE.");
                    } else {
                        // Если упало по другой причине (например, неверный UUID), лучше логировать
                        console.error("Ошибка записи BLE:", error);
                    }
                }
            }
        } catch (e) {
            BleLog.add('write', CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART + ' ERROR: ' + e)
            throw e
        }
    }

    // -------------------- AUTH --------------------
    public async writeAuth (authSig: string) {
        await this.writeTextMessage(
            authSig,
            this.settingServiceUUID,
            CHARACTERISTIC_GUID_AND_AUTH,
        )
    }

    /**
     * @param {string} message
     * @param {string} serviceUUID
     * @param {string} characterPartUUID
     * @returns {Promise<void>}
     */
    private async writeMessage (message: string, serviceUUID: string, characterPartUUID: string): Promise<void> {
        await this.writeTextMessage(message, serviceUUID, characterPartUUID)
    }
    // -------------------- internals --------------------
    private async writeTextMessage(
        message: string,
        serviceUUID: string,
        characterPartUUID: string,
    ): Promise<void> {
        if (!this.currentBleDeviceId || !serviceUUID) {
            //молчаливый пропуск — главный кандидат на "приложение не отвечает":
            //discovery не распознал сервис или устройство уже отключено
            BleLog.add('write', 'SKIPPED ' + characterPartUUID + ': deviceId=' + this.currentBleDeviceId +
                ' serviceUUID="' + serviceUUID + '"')
            return
        }

        const msgParts = this.getMsgParts(message)
        const withoutResponse = this.canWriteWithoutResponse(characterPartUUID)

        //пароль Wi-Fi в журнал не пишем — журналом делятся при отладке
        let logMessage = characterPartUUID === CHARACTERISTIC_WIFI_SETTINGS
            ? message.replace(/\|\|.*\|\|e$/, '||***||e')
            : message
        if (logMessage.length > 60) {
            logMessage = logMessage.substring(0, 60) + '…'
        }
        BleLog.add('write', characterPartUUID + ' "' + logMessage + '" (' + msgParts.length +
            ' chunk(s), payload=' + this.myRequestMtu +
            ', ' + (withoutResponse ? 'noResponse' : 'withResponse') + ')')

        for (const part of msgParts) {
            try {
                if (withoutResponse) {
                    try{
                        await this.BleManager.writeCharacteristicWithoutResponseForDevice(
                            this.currentBleDeviceId,
                            serviceUUID,
                            characterPartUUID + serviceUUID.substring(8),
                            part.toString('base64'),
                        )
                    } catch (error) {
                        const bleError = error as any; // Приведение к any
                        if (bleError.message?.includes("is not connected")) {
                            console.log("Запись отменена: устройство отключилось от BLE.");
                        } else {
                            // Если упало по другой причине (например, неверный UUID), лучше логировать
                            console.error("Ошибка записи BLE:", error);
                        }
                    }
                } else {
                    try{
                        await this.BleManager.writeCharacteristicWithResponseForDevice(
                            this.currentBleDeviceId,
                            serviceUUID,
                            characterPartUUID + serviceUUID.substring(8),
                            part.toString('base64'),
                        )
                    } catch (error) {
                        const bleError = error as any; // Приведение к any
                        if (bleError.message?.includes("is not connected")) {
                            console.log("Запись отменена: устройство отключилось от BLE.");
                        } else {
                            // Если упало по другой причине (например, неверный UUID), лучше логировать
                            console.error("Ошибка записи BLE:", error);
                        }
                    }
                }
            } catch (e) {
                BleLog.add('write', characterPartUUID + ' ERROR: ' + e)
                throw e
            }
        }
    }

    /**
     * Write Without Response — только если характеристика реально его заявляет.
     * Пока флаги не получены (нет discovery) — прежнее поведение, без подтверждения
     */
    private canWriteWithoutResponse (characterPartUUID: string): boolean {
        return this.writeWithoutResponseSupport[characterPartUUID] !== false
    }

    //режем по UTF-8 байтам, а не по JS-символам: кириллица занимает 2 байта на символ,
    //и чанк из N символов может превысить допустимый размер записи
    private getMsgParts(msg: string): Buffer[] {
        const bytes = Buffer.from(msg, 'utf8')
        const parts: Buffer[] = []
        for (let offset = 0; offset < bytes.length; offset += this.myRequestMtu) {
            parts.push(Buffer.from(bytes.subarray(offset, offset + this.myRequestMtu)))
        }
        return parts
    }
}
