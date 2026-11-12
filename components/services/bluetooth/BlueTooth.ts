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
    Subscription,
} from 'react-native-ble-plx'

import * as Geolocation from 'expo-location'

import BlueToothSender from '@/components/services/bluetooth/BlueToothSender'
import BleLog from '@/components/services/bluetooth/BleLog'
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

    private scanTimeoutHandle: ReturnType<typeof setTimeout> | null = null
    private authTimeoutHandle: ReturnType<typeof setTimeout> | null = null
    private monitorSubscriptions: Subscription[] = []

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

            let bleState = await this.BleManager.state()
            //на iOS сразу после запуска состояние может быть Unknown/Resetting — ждём, пока CoreBluetooth определится
            for (let i = 0; i < 10 && (bleState === State.Unknown || bleState === State.Resetting); i++) {
                await new Promise(resolve => setTimeout(resolve, 200))
                bleState = await this.BleManager.state()
            }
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
        if (Number(Platform.Version) >= 31) {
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
            this.emitBleStateError()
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

    //если Bluetooth недоступен — сообщаем пользователю причину
    private emitBleStateError () {
        const messages: {[key: string]: string} = {
            PoweredOff: 'Bluetooth выключен. Включите Bluetooth и повторите попытку.',
            Unauthorized: 'Приложению запрещён доступ к Bluetooth. Разрешите доступ в настройках телефона.',
            Unsupported: 'Bluetooth LE не поддерживается на этом устройстве.',
        }
        const message = messages[this.currentBleState]
        if (message) {
            this.emitter.emit(YC_BLE_EVENT_ERROR, {
                title: 'Bluetooth недоступен',
                error: message,
            })
        }
    }

    private realStartScan () {
        this.firstDeviceId = null
        BleLog.add('scan', 'start (timeout 15s)')

        //на iOS при allowDuplicates=false устройства не повторяются и логика "первого круга"
        //не срабатывает — без таймаута скан шёл бы бесконечно
        this.clearScanTimeout()
        this.scanTimeoutHandle = setTimeout(() => {
            BleLog.add('scan', 'timeout: device not found')
            this.stopScan('Устройство не найдено. Возможно не включен режим настроек на устройстве или вы далеко от него')
        }, 15000)

        this.BleManager.startDeviceScan(
            [],
            {
                allowDuplicates: false,
            },
            this.bleScanListener,
        )
    }

    private clearScanTimeout (): void {
        if (this.scanTimeoutHandle !== null) {
            clearTimeout(this.scanTimeoutHandle)
            this.scanTimeoutHandle = null
        }
    }

    private clearAuthTimeout (): void {
        if (this.authTimeoutHandle !== null) {
            clearTimeout(this.authTimeoutHandle)
            this.authTimeoutHandle = null
        }
    }

    public async disconnect(): Promise<void> {
        if (!this.currentBleDeviceId) {
            return
        }

        await this.BleManager.cancelDeviceConnection(this.currentBleDeviceId)
    }

    public stopScan (error: string | null = null): void {
        BleLog.add('scan', 'stop' + (error !== null ? ': ' + error : ''))
        this.clearScanTimeout()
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
            BleLog.add('scan', 'error: ' + error)
            this.stopScan('Произошла ошибка при сканировании: ' + error)
            return
        }
        if (!device) {
            return
        }

        BleLog.add('scan', 'device ' + device.id + ' name=' + device.localName)

        //Android: сканирование идёт по кругу, повтор первого устройства = круг завершён.
        //На iOS не работает: устройство может прийти дважды подряд (advertising + scan
        //response), это не признак круга — там скан завершает таймаут
        if (Platform.OS !== 'ios' && this.firstDeviceId === device.id) {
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
            //TODO добавить новые устройства
        )
        ) {
            return
        }

        this.firstDeviceId = null
        this.currentBleDeviceId = device.id
        this.sender.setCurrentDeviceId(device.id)

        BleLog.add('connect', 'match ' + device.localName + ', connecting to ' + device.id)
        this.stopScan()

        this.emitter.emit(YC_BLE_EVENT_FIND_DEVICE, {})

        this.BleManager.connectToDevice(
            device.id,
            { autoConnect: false }
        ).then(this.afterConnectToDevice).catch((e) => {
            console.log('connectToDevice error:', e)
            BleLog.add('connect', 'ERROR: ' + e)
            this.currentBleDeviceId = false
            this.sender.setCurrentDeviceId(false)
            this.emitter.emit(YC_BLE_EVENT_ERROR, {
                title: 'Ошибка подключения',
                error: 'Не удалось подключиться к устройству: ' + e,
            })
        })
    }

    private onChangeBleState (bleState: string) {
        BleLog.add('state', bleState)
        this.currentBleState = bleState
        this.emitter.emit(YC_BLE_EVENT_CHANGE_STATE, {state: bleState})
    }

    private async afterConnectToDevice (device: Device) {
        BleLog.add('connect', 'connected, mtu=' + device.mtu)
        this.sendAuthMessage = false

        device.onDisconnected(this.onDisconnect)

        try {
            if (Platform.OS === 'android') {
                const newDevice = await this.BleManager.requestMTUForDevice(device.id, 100)
                if (Platform.Version >= 30) {
                    this.myRequestMtu = newDevice.mtu
                    this.sender.setMtu(newDevice.mtu)
                }
                BleLog.add('connect', 'write payload size=' + this.myRequestMtu)
            }

            const discoveredDevice = await device.discoverAllServicesAndCharacteristics()

            if (Platform.OS === 'ios') {
                //iOS согласует MTU сам, но ПОСЛЕ подключения — сразу после connect
                //device.mtu ещё содержит стартовые 23. Читаем из объекта после discovery,
                //к этому моменту обмен MTU завершён; mtu здесь равен
                //maximumWriteValueLength(for: .withoutResponse) + 3
                const payloadSize = Math.max(20, (discoveredDevice.mtu || 23) - 3)
                this.myRequestMtu = payloadSize
                this.sender.setMtu(payloadSize)
                BleLog.add('connect', 'negotiated mtu=' + discoveredDevice.mtu + ', write payload size=' + payloadSize)
            }
            const services = await discoveredDevice.services()
            const writeWithoutResponseSupport: {[key: string]: boolean} = {}
            for (const service of services) {
                switch (service.uuid.toString().substring(0, 8).toLowerCase()) {
                    case '0000bcde':
                        BleLog.add('discovery', 'service ' + service.uuid + ' -> SETTINGS')
                        this.sender.setSettingServiceUUID(service.uuid.toString())
                        break
                    case '0000bcdf':
                        BleLog.add('discovery', 'service ' + service.uuid + ' -> OTA')
                        this.sender.setUpdateServiceUUID(service.uuid.toString())
                        break
                    default:
                        BleLog.add('discovery', 'service ' + service.uuid + ' (ignored)')
                }

                const characteristics = await service.characteristics()
                for (const characteristic of characteristics) {
                    BleLog.add('discovery', 'char ' + characteristic.uuid +
                        ' notify=' + characteristic.isNotifiable +
                        ' writeNR=' + characteristic.isWritableWithoutResponse +
                        ' write=' + characteristic.isWritableWithResponse)

                    const charPrefix = characteristic.uuid.toString().substring(0, 8).toLowerCase()
                    writeWithoutResponseSupport[charPrefix] = characteristic.isWritableWithoutResponse

                    if (!characteristic.isNotifiable) {
                        continue
                    }
                    this.monitorSubscriptions.push(characteristic.monitor(this.monitoring))
                }
            }
            this.sender.setWriteWithoutResponseSupport(writeWithoutResponseSupport)
            BleLog.add('discovery', 'done, subscribed to ' + this.monitorSubscriptions.length + ' notify chars')
        } catch (e) {
            console.log('afterConnectToDevice error:', e)
            BleLog.add('discovery', 'ERROR: ' + e)
            this.emitter.emit(YC_BLE_EVENT_ERROR, {
                title: 'Ошибка подключения',
                error: 'Не удалось настроить сервисы устройства: ' + e,
            })
            //устройство подключено, но работать с ним нельзя — рвём соединение,
            //onDisconnect полностью сбросит сессию
            this.disconnect().catch(() => {})
        }
    }

    public onDisconnect () {
        console.log('onDisconnect device BT')
        BleLog.add('connect', 'disconnected, session reset')

        this.clearAuthTimeout()
        for (const subscription of this.monitorSubscriptions) {
            subscription.remove()
        }
        this.monitorSubscriptions = []

        this.currentBleDeviceId = false
        this.sender.setCurrentDeviceId(false)

        this.receivedId = 0
        this.receivedWifiSsid = ''
        this.receivedGUID = ''
        this.receivedAddAuthParam = ''

        this.sendAuthMessage = false
        this.deviceIsAuth = false

        this.emitter.emit(YC_BLE_EVENT_CHANGE_CONNECTED, {connected: false})
        this.isConnected = false
    }

    /**
     * @param error
     * @param characteristic
     */
    private monitoring (error: BleError | null, characteristic: Characteristic | null) {
        // RECEIVED THE ERROR HERE (character.notifiable === true)
        if (error) {
            console.log('error in monitoring', error)
            BleLog.add('notify', 'monitor ERROR: ' + error)
            return
        }

        if (characteristic === null) {
            console.log('monitoring characteristic null')
            BleLog.add('notify', 'characteristic is null')
            return
        }

        //@ts-ignore
        let val = Buffer.from(characteristic.value, 'base64').toString()

        const curUid = characteristic.uuid.toString().substring(0, 8).toLowerCase()
        console.log('monitoring', curUid, val + '')
        //GUID — долгоживущий ключ устройства, в расшариваемый журнал его содержимое не пишем
        BleLog.add('notify', curUid + ' value=' + (
            curUid === CHARACTERISTIC_GUID_AND_AUTH ? this.maskValue(val) : '"' + val + '"'
        ))
        switch (curUid) {
            case CHARACTERISTIC_GUID_AND_AUTH:
                if (val !== '') {
                    this.receivedGUID = this.receivedGUID + val
                }

                if (this.receivedGUID.length === 36) {
                    console.log('receivedGUID = ', this.receivedGUID)
                    BleLog.add('auth', 'GUID complete: ' + this.maskValue(this.receivedGUID))

                    if (this.receivedId) {
                        this.deviceIsAuth = true
                        this.emitter.emit(YC_BLE_EVENT_CHANGE_AUTH, this.getConnectedDevice())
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
                //ответ после получения части кода прошивки
                this.emitter.emit(YC_BLE_EVENT_GET_INSTALL_CONTENT_OK, {offset: +val})
                break
            default:
                BleLog.add('notify', 'UNKNOWN characteristic ' + characteristic.uuid + ' — no handler matched')
        }

        if (this.receivedId !== 0 && this.receivedAddAuthParam && !this.sendAuthMessage) {
            this.sendAuthMessage = true
            BleLog.add('auth', 'id=' + this.receivedId + ' + authParam received, sending auth in 3s')
            this.authTimeoutHandle = setTimeout(() => {
                this.authTimeoutHandle = null

                //за время задержки устройство могло отключиться
                if (this.currentBleDeviceId === false) {
                    BleLog.add('auth', 'skipped: device disconnected during 3s delay')
                    return
                }

                console.log('send auth', this.receivedId + '' + this.receivedAddAuthParam)
                BleLog.add('auth', 'sending auth message: ' + this.receivedId + this.receivedAddAuthParam)
                this.sender.writeAuth(this.receivedId + '' + this.receivedAddAuthParam)
                    .catch((e) => {
                        console.log('writeAuth error:', e)
                        BleLog.add('auth', 'write ERROR: ' + e)
                        this.emitter.emit(YC_BLE_EVENT_ERROR, {
                            title: 'Ошибка подключения',
                            error: 'Не удалось отправить данные авторизации: ' + e,
                        })
                    })
            }, 3000)
        }
    }

    private maskValue (val: string): string {
        if (val.length <= 8) {
            return val.length + ' chars'
        }
        return val.substring(0, 4) + '…' + val.substring(val.length - 4) + ' (' + val.length + ' chars)'
    }

    public getIsConnected(): boolean {
        return this.isConnected
    }

    public getConnectedDevice(): YcBleDataChangeAuth {
        return {
            id: this.receivedId,
            guid: this.receivedGUID,
            ssid: this.receivedWifiSsid,
        }
    }

    /**
     * @param {string} serviceUUID
     * @param {string} characterPartUUID
     * @returns {Promise<Characteristic>|null}
     */
    public readMessage (serviceUUID: string, characterPartUUID: string) {
        if (this.currentBleDeviceId && serviceUUID) {
            return this.BleManager.readCharacteristicForDevice(
                this.currentBleDeviceId,
                serviceUUID,
                characterPartUUID + serviceUUID.substring(8).toLowerCase(),
                ).catch((error: any) => {
                    if (error?.message?.includes("is not connected")) {
                        console.log("Не удалось прочитать: устройство отключилось.");
                        return null; // Возвращаем null, чтобы код дальше знал, что данных нет
                    }
                    throw error; // Если ошибка другая (например, неверный UUID), пробрасываем её дальше
                })
        }
        return null
    }
}