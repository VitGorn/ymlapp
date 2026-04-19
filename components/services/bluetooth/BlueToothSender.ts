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


export default class BlueToothSender {

    private currentDevice: Device | null = null
    private currentBleDeviceId: DeviceId | false = false
    private myRequestMtu: number = 20
    private settingServiceUUID: string = ''
    private updateServiceUUID: string = ''

    private readonly BleManager: BleManager

    public constructor () {
        this.BleManager = new BleManager()
    }

    public setDevice(device: Device)               { this.currentDevice = device }
    public getBleDevice(): Device | null           { return this.currentDevice }
    public setCurrentDeviceId(id: DeviceId | false){ this.currentBleDeviceId = id }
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
            throw new Error('BLE not ready')
        }
        const base64 = Buffer.from(data).toString('base64')
        await this.BleManager.writeCharacteristicWithoutResponseForDevice(
            this.currentBleDeviceId,
            this.updateServiceUUID,
            CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART + this.updateServiceUUID.substring(8),
            base64,
        )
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
        if (!this.currentBleDeviceId || !serviceUUID) {
            return
        }

        const msgParts = this.getMsgParts(message)
        if (msgParts !== null) {
            for (let i in msgParts) {
                if (!(msgParts) || msgParts[i] == null) {
                    continue
                }
                await this.BleManager.writeCharacteristicWithoutResponseForDevice(
                    this.currentBleDeviceId,
                    serviceUUID,
                    characterPartUUID + serviceUUID.substring(8),
                    Buffer.from(msgParts[i]).toString('base64'),
                )
            }
        }
    }
    // -------------------- internals --------------------
    private async writeTextMessage(
        message: string,
        serviceUUID: string,
        characterPartUUID: string,
    ): Promise<void> {
        if (!this.currentBleDeviceId || !serviceUUID) return

        const msgParts = this.getMsgParts(message)
        if (!msgParts) return

        for (const part of msgParts) {
            if (part == null) continue
            await this.BleManager.writeCharacteristicWithoutResponseForDevice(
                this.currentBleDeviceId,
                serviceUUID,
                characterPartUUID + serviceUUID.substring(8),
                Buffer.from(part).toString('base64'),
            )
        }
    }

    private getMsgParts(msg: string): string[] | null {
        return msg.match(new RegExp('.{1,' + this.myRequestMtu + '}', 'g'))
    }
}
