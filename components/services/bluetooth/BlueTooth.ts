//@ts-ignore
import { Buffer } from 'buffer'
import { Platform } from 'react-native'
import {
    BleError,
    BleManager,
    Characteristic,
    Device,
    DeviceId,
    State,
} from 'react-native-ble-plx'
//import { Permission, PERMISSIONS, requestMultiple } from 'react-native-permissions'
import * as Permissions from 'expo-location';
import Geolocation from 'react-native-geolocation-service'

//yml
import YmlLocalStorage from '@/components/services/YmlLocalStorage'
import BlueToothSender from '@/components/services/bluetooth/BlueToothSender'
import {
    CHARACTERISTIC_ADDITION_AUTH_VAR,
    CHARACTERISTIC_GUID_AND_AUTH,
    CHARACTERISTIC_MY_ID,
    CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART_OK,
    CHARACTERISTIC_WIFI_SETTINGS,
} from '@/app/(tabs)/consts'
import YcBleEventEmitter, {
    YC_BLE_EVENT_CHANGE_AUTH,
    YC_BLE_EVENT_CHANGE_CONNECTED,
    YC_BLE_EVENT_CHANGE_STATE,
    YC_BLE_EVENT_END_SCAN,
    YC_BLE_EVENT_ERROR,
    YC_BLE_EVENT_FIND_DEVICE,
    YC_BLE_EVENT_GET_INSTALL_CONTENT_OK,
    YC_BLE_EVENT_START_SCAN,
}
 from '@/components/services/bluetooth/YcBleEventEmitter'

export default class BlueTooth {

    public myRequestMtu: number = 20

    /*private permissions_android_lt_12 = [
        Permissions.LOCATION_FOREGROUND,
    ];
    private permissions_android_gte_12= [
        Permissions.LOCATION_FOREGROUND,
    ];*/

    private readonly BleManager: BleManager
    private YmlLocalStorage: YmlLocalStorage

    private firstDeviceId = null

    private currentBleDeviceId: DeviceId | false = false
    private receivedId: number | false = false
    private receivedWifiSsid: string = ''
    private receivedGUID: string = ''
    private receivedAddAuthParam: string = ''
    private sendAuthMessage: boolean = false
    private deviceIsAuth: boolean = false

    /**
     * ид устройства, если добавляем на новый смартфон
     * @private
     */
    private deviceId: number | null = null

    /**
     * имя устройства для поиска
     * @private
     */
    private deviceName: string = 'YmlTr'

    /**
     * @private
     */
    private currentBleState: string = 'unknown'

    /**
     * send msg`s
     */
    public sender: BlueToothSender

    /**
     * for events
     */
    public emitter: YcBleEventEmitter

    public constructor () {
        this.BleManager = new BleManager()
        this.YmlLocalStorage = new YmlLocalStorage()
        this.sender = new BlueToothSender()

        this.emitter = new YcBleEventEmitter()

        this.monitoring = this.monitoring.bind(this)
        this.onDisconnect = this.onDisconnect.bind(this)
        this.bleScanListener = this.bleScanListener.bind(this)
        this.checkPermissions = this.checkPermissions.bind(this)
        this.afterConnectToDevice = this.afterConnectToDevice.bind(this)
        this.onChangeBleState = this.onChangeBleState.bind(this)

        //subscribe to ble state change
        this.BleManager.state().then((bleState: State) => {
            this.onChangeBleState(bleState)
        })
        this.BleManager.onStateChange((bleState: State) => {
            this.onChangeBleState(bleState)
        })
    }

    /**
     * @param {string} deviceName имя устройства
     * @param {number|null} deviceId ид устройства, если добавляем на новый смартфон
     */
    public setDeviceOptions(deviceName: string, deviceId: number | null = null) {
        this.deviceId = deviceId
        this.deviceName = deviceName
    }


    /**
     * @returns {Promise<boolean>}
     */
    public async checkBluetoothState (): Promise<boolean> {
        try {
            const permissionResult = await this.checkPermissions()
            if (!permissionResult) {
                return false
            }

            const bleState = await this.BleManager.state()
            if (bleState.toString() === 'PoweredOn') {
                return true
            }
        } catch (e) {
            console.log('checkBluetoothState exception', e)
        }
        return false
    }

    public getCurrentBleState (): string {
        return this.currentBleState
    }

    public getCurrentBleAuth (): boolean {
        return this.deviceIsAuth
    }

    /**
     * @returns {Promise<boolean>}
     * @private
     */
    private async checkPermissions () {
        let error = ''
        /*let currentNeedPermissions = this.permissions_android_lt_12
        if (Platform.OS === 'android' && Platform.Version >= 31) {
            currentNeedPermissions = this.permissions_android_gte_12
        }*/
        let allResults = true
        //const result = await requestMultiple(currentNeedPermissions)
        /*const result = await Permissions.getAsync(Permissions.LOCATION_FOREGROUND);
        for (const key in currentNeedPermissions) {
            if (result[currentNeedPermissions[key]]?.status !== 'granted') {
                error = 'Платформа - ' + Platform.Version + '. Разрешение - ' +
                    currentNeedPermissions[key].toString()
                allResults = false
                break
            }
        }*/
        const { status } = await Permissions.requestForegroundPermissionsAsync();
        if (status !== 'granted'){
            allResults = false
        }

        if (!allResults) {
            this.emitter.emit(YC_BLE_EVENT_ERROR, {
                title: "Недостаточно прав",
                error: error,
            })
        }
        return allResults
    }

     /**
     * find device! and subscribe
     */
    public async startScan () {
        if (!this.BleManager) {
            return
        }

        this.emitter.emit(YC_BLE_EVENT_START_SCAN, {})

        const result = await this.checkBluetoothState()
        if (!result) {
            this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
            return
        }

        Geolocation.getCurrentPosition(
            (_position: Geolocation.GeoPosition) => {
                this.realStartScan()
            },
            (_error: Geolocation.GeoError) => {
                console.log(_error)
                this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
                this.emitter.emit(YC_BLE_EVENT_ERROR, {
                    title: 'Ошибка при поиске устройства',
                    error: 'Для работы с устройством нам понадобится доступ к геолокации.' +
                        ' Пожалуйста, включите определение местоположения'
                })
            },
        )
    }

    private realStartScan () {
        this.firstDeviceId = null
        this.BleManager.startDeviceScan(
            [],
            {
                allowDuplicates: false,
            },
            this.bleScanListener,
        )
    }

    public async disconnect() {
        if (!this.currentBleDeviceId) {
            return
        }

        await this.BleManager.cancelDeviceConnection(this.currentBleDeviceId)
    }

    public stopScan (error: string | null = null) {
        this.BleManager.stopDeviceScan()

        this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
        if (error !== null) {
            this.emitter.emit(YC_BLE_EVENT_ERROR, {
                title: 'Ошибка при поиске устройства',
                error: error
            })
        }
    }

    private bleScanListener (error: BleError | null, device: Device | null) {
        if (error) {
            this.stopScan('Произошла ошибка при сканировании')
            return
        }
        if (!device) {
            return
        }

        if (this.firstDeviceId === device.id) {
            this.stopScan('Устройство не найденo.' +
                ' Возможно не включен режим настроек на устройстве или вы далеко от него')
            return
        }

        //сканирование идет по кругу. Мы останавливаемся на 1м круге
        if (this.firstDeviceId === null) {
            this.firstDeviceId = device.id
        }


        if (device.localName === null || (device.localName.toString() !== 'YmlTr' &&
            device.localName.toString() !== 'H-BT' &&
            device.localName.toString() !== 'STEN-BT')) {
            return
        }

        this.firstDeviceId = null
        this.currentBleDeviceId = device.id
        this.sender.setCurrentDeviceId(device.id)

        this.stopScan()

        this.emitter.emit(YC_BLE_EVENT_FIND_DEVICE, {})

        this.BleManager.connectToDevice(
            device.id,
            { autoConnect: false }//not work, error - requestMTU:100,
        ).then(this.afterConnectToDevice)
    }

    private onChangeBleState (bleState: string) {
        this.currentBleState = bleState
        this.emitter.emit(YC_BLE_EVENT_CHANGE_STATE, {state: bleState})
    }

    private async afterConnectToDevice (device: Device) {
        this.sendAuthMessage = false

        device.onDisconnected(this.onDisconnect)

        try {
            if (Platform.OS === 'android' && Platform.Version >= 30) {
                const newDevice = await this.BleManager.requestMTUForDevice(device.id, 100)
                this.myRequestMtu = newDevice.mtu
                this.sender.setMtu(newDevice.mtu)
            }

            const discoveredDevice = await device.discoverAllServicesAndCharacteristics()
            const services = await discoveredDevice.services()
            for (const service of services) {
                switch (service.uuid.toString().substring(0, 8)) {
                    case '0000bcde':
                        this.sender.setSettingServiceUUID(service.uuid.toString())
                        break
                    case '0000bcdf':
                        this.sender.setUpdateServiceUUID(service.uuid.toString())
                        break
                }

                const characteristics = await service.characteristics()
                for (const characteristic of characteristics) {
                    if (!characteristic.isNotifiable) {
                        continue
                    }
                    characteristic.monitor(this.monitoring)
                }
            }
        } catch (e) {
            console.log('afterConnectToDevice', e)
        }
    }

    public onDisconnect () {
        this.currentBleDeviceId = false
        this.sender.setCurrentDeviceId(false)

        this.receivedId = false
        this.receivedWifiSsid = ''
        this.receivedGUID = ''
        this.receivedAddAuthParam = ''

        this.sendAuthMessage = false
        this.deviceIsAuth = false

        this.emitter.emit(YC_BLE_EVENT_CHANGE_CONNECTED, {connected: false})
    }

    /**
     * @param error
     * @param characteristic
     */
    private monitoring (error: BleError | null, characteristic: Characteristic | null) {
        // RECEIVED THE ERROR HERE (character.notifiable === true)
        if (error) {
            console.log('error in monitoring', error)
            return
        }

        if (characteristic === null) {
            console.log('monitoring characteristic null')
            return
        }

        //@ts-ignore
        let val = Buffer.from(characteristic.value, 'base64').toString()

        const curUid = characteristic.uuid.toString().substring(0, 8)
        console.log('monitoring', curUid, val + '')
        switch (curUid) {
            case CHARACTERISTIC_GUID_AND_AUTH:
                if (val !== '') {
                    this.receivedGUID = this.receivedGUID + val
                }

                if (this.receivedGUID.length === 36) {
                    console.log('receivedGUID = ', this.receivedGUID)

                    if (this.receivedId) {
                        this.deviceIsAuth = true
                        this.emitter.emit(YC_BLE_EVENT_CHANGE_AUTH, {
                            id: this.receivedId,
                            guid: this.receivedGUID,
                            ssid: this.receivedWifiSsid,
                        })
                    }
                    this.emitter.emit(YC_BLE_EVENT_CHANGE_CONNECTED, {connected: true})
                }
                break
            case CHARACTERISTIC_WIFI_SETTINGS:
                this.receivedWifiSsid = val
                break
            case CHARACTERISTIC_ADDITION_AUTH_VAR:
                this.receivedAddAuthParam = val
                break

            case CHARACTERISTIC_MY_ID:
                this.receivedId = parseInt(val)
                break
            case CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART_OK:
                //ответ после получения части кода прошивки
                this.emitter.emit(YC_BLE_EVENT_GET_INSTALL_CONTENT_OK, {offset: +val})
                break
            default:
        }

        if (this.receivedId !== false && this.receivedAddAuthParam && !this.sendAuthMessage) {
            this.sendAuthMessage = true
            setTimeout(() => {
                console.log('send auth', this.receivedId + '' + this.receivedAddAuthParam)
                this.sender.writeAuth(this.receivedId + '' + this.receivedAddAuthParam)
            }, 3000)
        }
    }


    /**
     * @param {string} serviceUUID
     * @param {string} characterPartUUID
     * @returns {Promise<Characteristic>|null}
     */
    public readMessage (serviceUUID, characterPartUUID) {
        if (this.currentBleDeviceId && serviceUUID) {
            return this.BleManager.readCharacteristicForDevice(
                this.currentBleDeviceId,
                serviceUUID,
                characterPartUUID + serviceUUID.substring(8),
            )
        }
        return null
    }
}
