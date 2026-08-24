//@ts-ignore
import { Buffer } from 'buffer'
import { Platform, PermissionsAndroid, Permission } from 'react-native'
import {
    BleError,
    BleManager,
    Characteristic,
    Device,
    DeviceId,
    State,
} from 'react-native-ble-plx'

import * as Geolocation from 'expo-location'

//yml
import BlueToothSender from '@/components/services/bluetooth/BlueToothSender'
import {
    CHARACTERISTIC_ADDITION_AUTH_VAR,
    CHARACTERISTIC_GUID_AND_AUTH,
    CHARACTERISTIC_MY_ID,
    CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART_OK,
    CHARACTERISTIC_WIFI_SETTINGS,
} from '@/components/consts'
import YcBleEventEmitter, {
    YC_BLE_EVENT_CHANGE_AUTH,
    YC_BLE_EVENT_CHANGE_CONNECTED,
    YC_BLE_EVENT_CHANGE_STATE,
    YC_BLE_EVENT_END_SCAN,
    YC_BLE_EVENT_ERROR,
    YC_BLE_EVENT_FIND_DEVICE,
    YC_BLE_EVENT_GET_INSTALL_CONTENT_OK,
    YC_BLE_EVENT_START_SCAN, YcBleDataChangeAuth,
} from '@/components/services/bluetooth/YcBleEventEmitter'

export default class BlueTooth {

    public myRequestMtu: number = 20

    private permissions_android_lt_12: Permission[] = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ]

    private permissions_android_gte_12: Permission[] = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
    ]

    private readonly BleManager: BleManager

    private firstDeviceId: string | null = null

    private currentBleDeviceId: DeviceId | false = false
    private receivedId: number = 0
    private receivedWifiSsid: string = ''
    private receivedGUID: string = ''
    private receivedAddAuthParam: string = ''
    private sendAuthMessage: boolean = false
    private deviceIsAuth: boolean = false
    private isConnected: boolean = false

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

    /**
     * @returns {Promise<boolean>}
     * @private
     */
    private async checkPermissions (): Promise<boolean> {
        // На iOS разрешения через PermissionsAndroid не требуются
        if (Platform.OS === 'ios') {
            return true
        }

        let currentNeedPermissions = this.permissions_android_lt_12
        if (Platform.Version >= 31) {
            currentNeedPermissions = this.permissions_android_gte_12
        }
        const result = await PermissionsAndroid.requestMultiple(currentNeedPermissions)

        let error = ''
        let allResults = true
        // Используем for...of для корректной итерации по массиву разрешений
        for (const perm of currentNeedPermissions) {
            if (result[perm] !== PermissionsAndroid.RESULTS.GRANTED) {
                error = 'Платформа - ' + Platform.Version + '. Разрешение - ' + perm
                allResults = false
                break
            }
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
    public async startScan() {
        if (!this.BleManager) {
            return
        }

        this.emitter.emit(YC_BLE_EVENT_START_SCAN, {})

        const result = await this.checkBluetoothState()
        if (!result) {
            this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
            return
        }

        // На iOS геолокация для BLE не требуется, запускаем сканирование сразу
        if (Platform.OS === 'ios') {
            this.realStartScan()
            return
        }

        try {
            // Проверяем включена ли геолокация (только для Android)
            const enabled = await Geolocation.hasServicesEnabledAsync()

            if (!enabled) {
                this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
                this.emitter.emit(YC_BLE_EVENT_ERROR, {
                    title: 'Ошибка при поиске устройства',
                    error: 'Для работы с устройством необходимо включить определение местоположения.'
                })
                return
            }

            // Запрашиваем разрешение (только для Android)
            const { status } = await Geolocation.requestForegroundPermissionsAsync()

            if (status !== 'granted') {
                this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
                this.emitter.emit(YC_BLE_EVENT_ERROR, {
                    title: 'Недостаточно прав',
                    error: 'Необходимо предоставить доступ к геолокации.'
                })
                return
            }

            // Получаем координаты (только для Android)
            await Geolocation.getCurrentPositionAsync({
                accuracy: Geolocation.Accuracy.Balanced,
            })

            this.realStartScan()

        } catch (e) {
            console.log(e)

            this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
            this.emitter.emit(YC_BLE_EVENT_ERROR, {
                title: 'Ошибка при поиске устройства',
                error: 'Для работы с устройством необходимо включить определение местоположения.'
            })
        }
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

    public async disconnect(): Promise<void> {
        if (!this.currentBleDeviceId) {
            return
        }

        await this.BleManager.cancelDeviceConnection(this.currentBleDeviceId)
    }

    public stopScan (error: string | null = null): void {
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
            this.stopScan('Произошла ошибка при сканировании: ' + error)
            return
        }
        if (!device) {
            return
        }

        if (this.firstDeviceId === device.id) {
            this.stopScan('Устройство не найденo.' +
                ' Возможно не включен р//@ts-ignore
import { Buffer } from 'buffer'
import { Platform, PermissionsAndroid, Permission } from 'react-native'
import {
    BleError,
    BleManager,
    Characteristic,
    Device,
    DeviceId,
    State,
} from 'react-native-ble-plx'

import * as Geolocation from 'expo-location'

//yml
import BlueToothSender from '@/components/services/bluetooth/BlueToothSender'
import {
    CHARACTERISTIC_ADDITION_AUTH_VAR,
    CHARACTERISTIC_GUID_AND_AUTH,
    CHARACTERISTIC_MY_ID,
    CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART_OK,
    CHARACTERISTIC_WIFI_SETTINGS,
} from '@/components/consts'
import YcBleEventEmitter, {
    YC_BLE_EVENT_CHANGE_AUTH,
    YC_BLE_EVENT_CHANGE_CONNECTED,
    YC_BLE_EVENT_CHANGE_STATE,
    YC_BLE_EVENT_END_SCAN,
    YC_BLE_EVENT_ERROR,
    YC_BLE_EVENT_FIND_DEVICE,
    YC_BLE_EVENT_GET_INSTALL_CONTENT_OK,
    YC_BLE_EVENT_START_SCAN, YcBleDataChangeAuth,
} from '@/components/services/bluetooth/YcBleEventEmitter'

export default class BlueTooth {

    public myRequestMtu: number = 20

    private permissions_android_lt_12: Permission[] = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ]

    private permissions_android_gte_12: Permission[] = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_ADVERTISE,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
    ]

    private readonly BleManager: BleManager

    private firstDeviceId: string | null = null

    private currentBleDeviceId: DeviceId | false = false
    private receivedId: number = 0
    private receivedWifiSsid: string = ''
    private receivedGUID: string = ''
    private receivedAddAuthParam: string = ''
    private sendAuthMessage: boolean = false
    private deviceIsAuth: boolean = false
    private isConnected: boolean = false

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

    /**
     * @returns {Promise<boolean>}
     * @private
     */
    private async checkPermissions (): Promise<boolean> {
        if (Platform.OS === 'ios') {
            return true
        }

        let currentNeedPermissions = this.permissions_android_lt_12
        if (Platform.Version >= 31) {
            currentNeedPermissions = this.permissions_android_gte_12
        }
        const result = await PermissionsAndroid.requestMultiple(currentNeedPermissions)

        let error = ''
        let allResults = true
        for (const perm of currentNeedPermissions) {
            if (result[perm] !== PermissionsAndroid.RESULTS.GRANTED) {
                error = 'Платформа - ' + Platform.Version + '. Разрешение - ' + perm
                allResults = false
                break
            }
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
    public async startScan() {
        if (!this.BleManager) {
            return
        }

        this.emitter.emit(YC_BLE_EVENT_START_SCAN, {})

        const result = await this.checkBluetoothState()
        if (!result) {
            this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
            return
        }

        if (Platform.OS === 'ios') {
            this.realStartScan()
            return
        }

        try {
            const enabled = await Geolocation.hasServicesEnabledAsync()

            if (!enabled) {
                this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
                this.emitter.emit(YC_BLE_EVENT_ERROR, {
                    title: 'Ошибка при поиске устройства',
                    error: 'Для работы с устройством необходимо включить определение местоположения.'
                })
                return
            }

            const { status } = await Geolocation.requestForegroundPermissionsAsync()

            if (status !== 'granted') {
                this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
                this.emitter.emit(YC_BLE_EVENT_ERROR, {
                    title: 'Недостаточно прав',
                    error: 'Необходимо предоставить доступ к геолокации.'
                })
                return
            }

            await Geolocation.getCurrentPositionAsync({
                accuracy: Geolocation.Accuracy.Balanced,
            })

            this.realStartScan()

        } catch (e) {
            console.log(e)

            this.emitter.emit(YC_BLE_EVENT_END_SCAN, {})
            this.emitter.emit(YC_BLE_EVENT_ERROR, {
                title: 'Ошибка при поиске устройства',
                error: 'Для работы с устройством необходимо включить определение местоположения.'
            })
        }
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

    public async disconnect(): Promise<void> {
        if (!this.currentBleDeviceId) {
            return
        }

        await this.BleManager.cancelDeviceConnection(this.currentBleDeviceId)
    }

    public stopScan (error: string | null = null): void {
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
            this.stopScan('Произошла ошибка при сканировании: ' + error)
            return
        }
        if (!device) {
            return
        }

        if (this.firstDeviceId === device.id) {
            this.stopScan('Устройство не найдено. Возможно не включен режим настроек на устройстве или вы далеко от него')
            return
        }

        if (this.firstDeviceId === null) {
            this.firstDeviceId = device.id
        }

        if (device.localName === null || (
                device.localName.toString() !== 'YmlTr' &&
                device.localName.toString() !== 'YmlOt' &&
                device.localName.toString() !== 'YmlUh' &&
                device.localName.toString() !== 'H-BT' &&
                device.localName.toString() !== 'STEN-BT'
            )
        ) {
            return
        }

        this.firstDeviceId = null
        this.currentBleDeviceId = device.id
        this.sender.setCurrentDeviceId(device.id)

        this.stopScan()

        this.emitter.emit(YC_BLE_EVENT_FIND_DEVICE, {})

        this.BleManager.connectToDevice(
            device.id,
            { autoConnect: false }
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
            // КРИТИЧЕСКОЕ ИСПРАВЛЕНИЕ: Вызываем requestMTU только на Android.
            // На iOS этот вызов падал с ошибкой и блокировал дальнейшее чтение характеристик.
            if (Platform.OS === 'android') {
                const newDevice = await this.BleManager.requestMTUForDevice(device.id, 100)
                if (Platform.Version >= 30) {
                    this.myRequestMtu = newDevice.mtu
                    this.sender.setMtu(newDevice.mtu)
                }
            } else if (Platform.OS === 'ios') {
                // На iOS используем стандартный безопасный размер буфера для ATT пакетов (185 - 3 байта заголовка)
                this.myRequestMtu = 182
                this.sender.setMtu(182)
            }

            const discoveredDevice = await device.discoverAllServicesAndCharacteristics()
            const services = await discoveredDevice.services()
            for (const service of services) {
                switch (service.uuid.toString().substring(0, 8).toLowerCase()) {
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
            console.log('afterConnectToDevice error:', e)
        }
    }
    
    public onDisconnect () {
        console.log('onDisconnect device BT')
        this.currentBleDeviceId = falsethis.sender.setCurrentDeviceId(false)
        this.receivedId = 0
        this.receivedWifiSsid = ''
        this.receivedGUID = ''
        this.receivedAddAuthParam = ''
        this.sendAuthMessage = false
        this.deviceIsAuth = false
        this.emitter.emit(YC_BLE_EVENT_CHANGE_CONNECTED, {connected: false})
        this.isConnected = false
    }
    
    private monitoring (error: BleError | null, characteristic: Characteristic | null) {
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
        const curUid = characteristic.uuid.toString().substring(0, 8).toLowerCase()
        console.log('monitoring', curUid, val + '')
        switch (curUid) {
            case CHARACTERISTIC_GUID_AND_AUTH:
                if (val !== '') {
                    this.receivedGUID = this.receivedGUID + val
                }
                if (this.receivedGUID.length === 36) {
                    console.log('receivedGUID = ', this.receivedGUID)
                    if (this.receivedId) {
                        this.deviceIsAuth = truethis.emitter.emit(YC_BLE_EVENT_CHANGE_AUTH, this.getConnectedDevice())
                    }
                    this.emitter.emit(YC_BLE_EVENT_CHANGE_CONNECTED, {connected: true})
                    this.isConnected = true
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
                this.emitter.emit(YC_BLE_EVENT_GET_INSTALL_CONTENT_OK, {offset: +val})
                break
            default:
        }
        if (this.receivedId !== 0 && this.receivedAddAuthParam && !this.sendAuthMessage) {
            this.sendAuthMessage = truesetTimeout(() => {
                console.log('send auth', this.receivedId + '' + this.receivedAddAuthParam)
                this.sender.writeAuth(this.receivedId + '' + this.receivedAddAuthParam)
            }, 3000)
        }
    }
    public getIsConnected(): boolean {
        return this.isConnected
    }
    public getConnectedDevice(): YcBleDataChangeAuth {
        return {id: this.receivedId,guid: this.receivedGUID,ssid: this.receivedWifiSsid,}
    }
    public readMessage (serviceUUID: string, characterPartUUID: string) {
        if (this.currentBleDeviceId && serviceUUID) {
            return this.BleManager.readCharacteristicForDevice(this.currentBleDeviceId,serviceUUID,characterPartUUID + serviceUUID.substring(8),)
        }
        return null
    }
}
            
