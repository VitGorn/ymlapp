import { EmitterSubscription } from 'react-native'

import BlueToothSender from '@/components/services/bluetooth/BlueToothSender'
import YcBleEventEmitter, {
    YC_BLE_EVENT_CHANGE_CONNECTED,
    YC_BLE_EVENT_GET_INSTALL_CONTENT_OK,
    YcBleDataChangeConnected,
    YcBleDataInstallContentOk,
} from '@/components/services/bluetooth/YcBleEventEmitter'
import YcInstallEventEmitter, {
    YC_INSTALL_FATAL_ERROR,
    YC_INSTALL_GET_SOFT_CONTENT_C,
    YC_INSTALL_GET_SOFT_LENGTH,
    YC_INSTALL_RESULT,
    YC_INSTALL_SEND_SOFT_PART,
    YC_INSTALL_START_SEND_CONTENT,
} from '@/components/services/install/YcInstallEventEmitter'
import WebApi from '@/components/services/WebApi'
import { IAttachedDevice } from '@/components/types'

export default class YmlInstallSoftC {

    public emitter: YcInstallEventEmitter

    private versionFileContent: Uint8Array = new Uint8Array()
    private currentMTU: number = 20
    private currentOffset: number = 0
    private sentOffset: number = 0

    private bleSender: BlueToothSender | null = null
    private bleEmitter: YcBleEventEmitter | null = null
    private webClient: WebApi
    private device: IAttachedDevice | null = null

    private listenerInstallContentOk: EmitterSubscription | null = null
    private listenerChangeConnected: EmitterSubscription | null = null

    private watchdogHandle: ReturnType<typeof setTimeout> | null = null
    private readonly WATCHDOG_MS = 20000

    private aborted: boolean = false
    private completed: boolean = false

    public constructor () {
        this.emitter = new YcInstallEventEmitter()
        this.webClient = new WebApi()
    }

    public setDevice (device: IAttachedDevice | null) { this.device = device }
    public setBleSender(sender: BlueToothSender)      { this.bleSender = sender }
    public setBleEmitter(emitter: YcBleEventEmitter)  { this.bleEmitter = emitter }

    public async startUpdateSoft (version: string): Promise<boolean> {
        if (!this.isHaveAllSettings()) return false

        this.aborted = false
        this.completed = false
        this.currentOffset = 0
        this.sentOffset = 0

        this.subscribeToBleEvents()

        try {
            const nextVersionLength = await this.webClient.getNextSoftLength(
                this.device!.myId, this.device!.GUID, version,
            )
            if (nextVersionLength === 0) {
                this.stopError('Произошла ошибка #1 при получении прошивки с сервера, попробуйте позже')
                return false
            }
            this.emitter.emit(YC_INSTALL_GET_SOFT_LENGTH, { length: nextVersionLength })

            this.versionFileContent = await this.webClient.getNextSoftDataC(
                this.device!.myId, this.device!.GUID, version,
            )
            if (!this.versionFileContent.length) {
                this.stopError('Произошла ошибка #2 при получении прошивки с сервера, попробуйте позже')
                return false
            }
            this.emitter.emit(YC_INSTALL_GET_SOFT_CONTENT_C, { content: this.versionFileContent })

            await this.negotiateMtu()

            this.emitter.emit(YC_INSTALL_START_SEND_CONTENT, {})
            console.log('versionFileContent.length', this.versionFileContent.length)
            await this.bleSender!.writeSoftStartLoad(this.versionFileContent.length)

            // даём ESP32 время на Update.begin()
            await this._sleep(300)

            this.kickWatchdog()
            await this.streamAllChunks()

            if (this.aborted) return false

            // Успех — помечаем ДО writeSoftStopLoad, чтобы поздние notify/disconnect игнорились
            this.completed = true

            try {
                await this.bleSender!.writeSoftStopLoad()
            } catch (_) { /* ESP32 может уже ребутиться */ }

            this.emitter.emit(YC_INSTALL_RESULT, { result: true })
            this.cleanup()
            return true

        } catch (error: any) {
            console.log('OTA exception:', error)
            this.stopError('Произошла системная ошибка: ' + (error?.message ?? 'unknown'))
            return false
        }
    }

    private async negotiateMtu(): Promise<void> {
        try {
            const bleDevice = this.bleSender!.getBleDevice()
            if (bleDevice) {
                const updated = await bleDevice.requestMTU(517)
                const payload = Math.max(20, Math.min(updated.mtu, 512) - 3)
                this.currentMTU = payload
                this.bleSender!.setNegotiatedMtu(payload)
                console.log('MTU negotiated:', updated.mtu, 'payload:', payload)
                return
            }
        } catch (e) {
            console.log('MTU request failed, fallback to sender value', e)
        }
        //getBleDevice() всегда null (setDevice никто не вызывает), поэтому раньше
        //fallback сбрасывал MTU отправителя до 20 и OTA шла кусками по 20 байт.
        //MTU уже согласован при подключении — берём готовое значение из sender;
        //-3 — запас на ATT-заголовок (на Android sender хранит полный MTU)
        this.currentMTU = Math.max(20, this.bleSender!.getMtu() - 3)
        console.log('MTU from sender, chunk size:', this.currentMTU)
    }

    private async streamAllChunks(): Promise<void> {
        const total = this.versionFileContent.length
        const chunkSize = this.currentMTU

        while (this.sentOffset < total && !this.aborted) {
            const end = Math.min(this.sentOffset + chunkSize, total)
            const chunk = this.versionFileContent.subarray(this.sentOffset, end)

            try {
                await this.bleSender!.writeSoftSendPartC(chunk)
            } catch (e: any) {
                this.stopError('Ошибка передачи: ' + (e?.message ?? 'write failed'))
                return
            }

            this.sentOffset = end

            if ((this.sentOffset / chunkSize) % 32 === 0) {
                await this._sleep(0)
            }
        }
    }

    // ---- Используем существующую подписку из BlueTooth.ts ----
    private subscribeToBleEvents() {
        this.listenerInstallContentOk = this.bleEmitter!.addListener(
            YC_BLE_EVENT_GET_INSTALL_CONTENT_OK,
            (data: YcBleDataInstallContentOk) => {
                if (this.aborted || this.completed) return
                if (data.offset < this.currentOffset) return
                this.currentOffset = data.offset
                this.emitter.emit(YC_INSTALL_SEND_SOFT_PART, { sending: this.currentOffset })
                this.kickWatchdog()
            },
        )

        this.listenerChangeConnected = this.bleEmitter!.addListener(
            YC_BLE_EVENT_CHANGE_CONNECTED,
            (data: YcBleDataChangeConnected) => {
                if (data.connected) return
                if (this.completed) return   // штатный ребут ESP32 после OTA — не ошибка
                this.stopError('Соединение BLE потеряно во время обновления')
            },
        )
    }

    // ---- Watchdog ----
    private kickWatchdog() {
        if (this.watchdogHandle) clearTimeout(this.watchdogHandle)
        this.watchdogHandle = setTimeout(() => {
            this.stopError('Устройство не отвечает. Проверьте соединение и попробуйте заново.')
        }, this.WATCHDOG_MS)
    }

    private clearWatchdog() {
        if (this.watchdogHandle) {
            clearTimeout(this.watchdogHandle)
            this.watchdogHandle = null
        }
    }

    public stopError (error: string) {
        if (this.aborted || this.completed) return
        this.aborted = true
        this.clearWatchdog()
        console.log('OTA stopError:', error)
        try { this.bleSender?.writeSoftStopLoad() } catch {}
        this.emitter.emit(YC_INSTALL_FATAL_ERROR, { error })
        this.cleanup()
    }

    private cleanup() {
        this.clearWatchdog()
        this.listenerInstallContentOk?.remove(); this.listenerInstallContentOk = null
        this.listenerChangeConnected?.remove();   this.listenerChangeConnected = null
    }

    private isHaveAllSettings(): boolean {
        return !(this.device === null || this.bleSender === null || this.bleEmitter === null)
    }

    private _sleep(ms: number) {
        return new Promise((r) => setTimeout(r, ms))
    }
}