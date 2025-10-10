//@ts-ignore
import { Buffer } from 'buffer'
import {
    BleManager,
    DeviceId,
} from 'react-native-ble-plx'
import {
    CHARACTERISTIC_GUID_AND_AUTH,
    CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART,
    CHARACTERISTIC_SOFT_INSTALL_STOP,
    CHARACTERISTIC_SOFT_NEW_VERSION_LENGTH,
    CHARACTERISTIC_WIFI_SETTINGS,
} from '@/components/consts'


export default class BlueToothSender {

    private currentBleDeviceId: DeviceId | false = false
    private myRequestMtu: number = 20
    private settingServiceUUID: string = ''
    private updateServiceUUID: string = ''

    private readonly BleManager: BleManager

    public constructor () {
        this.BleManager = new BleManager()
    }

    public setCurrentDeviceId(id: DeviceId | false): void {
        this.currentBleDeviceId = id
    }

    public setSettingServiceUUID(uuid: string): void {
        this.settingServiceUUID = uuid
    }

    public setUpdateServiceUUID(uuid: string): void {
        this.updateServiceUUID = uuid
    }

    public setMtu(mtu: number): void {
        this.myRequestMtu = mtu
    }

    public getMtu(): number {
        return this.myRequestMtu
    }

    public getCurrentDeviceId(): DeviceId | false {
        return this.currentBleDeviceId
    }

    /**
     * @param {string} ssid
     * @param {string} pass
     */
    public async writeNewWifiSettings (ssid: string, pass: string) {
        await this.writeMessage(
            ssid + '||' + pass + '||e',
            this.settingServiceUUID,
            CHARACTERISTIC_WIFI_SETTINGS,
        )
    }

    public async writeSoftStartLoad (newLength: number) {
        await this.writeMessage(
            newLength.toString(),
            this.updateServiceUUID,
            CHARACTERISTIC_SOFT_NEW_VERSION_LENGTH,
        )
    }

    /**
     * end of content send
     */
    public async writeSoftStopLoad () {
        await this.writeMessage(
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
     * send auth to esp32
     * @param {string} authSig
     */
    public async writeAuth (authSig: string) {
        await this.writeMessage(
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

    private getMsgParts (msg: string): string[] | null {
        return msg.match(new RegExp('.{1,' + this.myRequestMtu + '}', 'g'))
    }
}
