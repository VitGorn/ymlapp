import { EmitterSubscription } from 'react-native'


import WebApi from '@/components/services/WebApi'
import { IAttachedDevice } from '@/components/types'
import BlueToothSender from '@/components/services/bluetooth/BlueToothSender'
import YcBleEventEmitter, {
    YC_BLE_EVENT_CHANGE_CONNECTED,
    YC_BLE_EVENT_GET_INSTALL_CONTENT_OK,
    YcBleDataChangeConnected,
    YcBleDataInstallContentOk,
} from '@/components/services/bluetooth/YcBleEventEmitter'
import YcInstallEventEmitter, {
    YC_INSTALL_FATAL_ERROR,
    YC_INSTALL_GET_SOFT_CONTENT,
    YC_INSTALL_GET_SOFT_LENGTH,
    YC_INSTALL_SEND_SOFT_PART,
    YC_INSTALL_START_SEND_CONTENT,
    YC_INSTALL_RESULT,
} from '@/components/services/install/YcInstallEventEmitter'

export default class YmlInstallSoft {

    public emitter: YcInstallEventEmitter

    private versionFileContent: string = ''
    private currentMTU: number = 20
    private currentOffset: number = 0
    private sendOffset: number = 0

    private bleSender: BlueToothSender | null = null
    private bleEmitter: YcBleEventEmitter | null = null
    private webClient: WebApi
    private device: IAttachedDevice | null = null

    //ble event listeners
    private listenerInstallContentOk: EmitterSubscription | null = null
    private listenerChangeConnected: EmitterSubscription | null = null

    /**
     * таймаут ожидания подтверждения получения части кода от устройства
     * @private
     */
    private handleAwaitAnswerForSendingPart: number | null = null

    public constructor () {
        this.emitter = new YcInstallEventEmitter()
        this.webClient = new WebApi()

        this.acceptNewSoftPart = this.acceptNewSoftPart.bind(this)
        this.declineNewSoftPart = this.declineNewSoftPart.bind(this)
    }

    public setDevice (device: IAttachedDevice | null) {
        this.device = device
    }

    public setBleSender(sender: BlueToothSender) {
        this.bleSender = sender
    }

    public setBleEmitter(emitter: YcBleEventEmitter) {
        this.bleEmitter = emitter
    }

    /**
     * @param {string} version
     * @returns {Promise<boolean>}
     */
    public async startUpdateSoft (version: string) {
        if (!this.isHaveAllSettings()) {
            return false
        }

        this.subscribeToBleEvents()

        this.currentOffset = 0
        this.sendOffset = 0

        try {
            const nextVersionLength = await this.webClient!.getNextSoftLength(
                this.device!.myId,
                this.device!.GUID,
                version
            )
            if (nextVersionLength === 0) {
                this.stopError('Произошла ошибка #1 при получении прошивки с сервера, ' +
                    'попробуйте позже')
                return false
            }

            this.emitter.emit(YC_INSTALL_GET_SOFT_LENGTH, {length: nextVersionLength})

            this.versionFileContent = await this.webClient!.getNextSoftData(
                this.device!.myId,
                this.device!.GUID,
                version
            )
            if (!this.versionFileContent.length) {
                this.stopError(
                    'Произошла ошибка #2 при получении прошивки с сервера, попробуйте позже')
                return false
            }

            this.emitter.emit(YC_INSTALL_GET_SOFT_CONTENT, {content: this.versionFileContent})

            return await this.sendFirstPartSoft(this.versionFileContent)
        } catch (error) {
            console.log(error)
            this.stopError('Произошла системная ошибка, обратитесь в тех.поддержку')
            return false
        }
    }

    public stopError (error: string) {
        this._clearHandleAwaitAnswer()

        //сообщаем устройству что установка завершена с ошибкой если можем
        if (this.bleSender !== null) {
            this.bleSender.writeSoftStopLoad()
        }

        this.emitter.emit(YC_INSTALL_FATAL_ERROR, {error: error})
        this.unsubscribeFromBleEvents()
    }

    public async sendNextPartOfContent () {
        if (!this.isHaveAllSettings()) {
            return false
        }

        if (this.currentOffset === this.versionFileContent.length) {
            await this.bleSender!.writeSoftStopLoad()
            this.unsubscribeFromBleEvents()
            this.emitter.emit(YC_INSTALL_RESULT, {result: true})
        } else {
            let curLength: number = this.currentMTU
            if (this.currentOffset + curLength > this.versionFileContent.length) {
                curLength = this.versionFileContent.length - this.currentOffset
            }

            this.sendOffset = this.currentOffset + curLength
            await this.bleSender!.writeSoftSendPart(
                this.versionFileContent.substr(this.currentOffset, curLength),
            )

            this.handleAwaitAnswerForSendingPart = setTimeout(this.declineNewSoftPart, 2000) as number
        }
        return true
    }

    public async declineNewSoftPart () {
        this._clearHandleAwaitAnswer()

        this.sendOffset = this.currentOffset
        await this.sendNextPartOfContent()
    }

    public async acceptNewSoftPart (offset: number) {
        if (this.sendOffset !== offset) {
            this.stopError('Произошла ошибка при передаче данных, попробуйте перезагрузить устройство')
            return
        }

        this._clearHandleAwaitAnswer()

        this.currentOffset = this.sendOffset
        this.emitter.emit(YC_INSTALL_SEND_SOFT_PART, {sending: this.currentOffset})
        await this.sendNextPartOfContent()
    }

    private _clearHandleAwaitAnswer () {
        if (this.handleAwaitAnswerForSendingPart !== null) {
            clearTimeout(this.handleAwaitAnswerForSendingPart)
            this.handleAwaitAnswerForSendingPart = null
        }
    }

    /**
     * @param content
     * @returns {Promise<boolean>}
     */
    private async sendFirstPartSoft (content: string) {
        this.emitter.emit(YC_INSTALL_START_SEND_CONTENT, {})

        this.currentOffset = 0
        this.currentMTU = Math.min(this.bleSender!.getMtu(), 20)
        await this.bleSender!.writeSoftStartLoad(this.versionFileContent.length)

        return await this.sendNextPartOfContent()
    }


    private unsubscribeFromBleEvents () {
        this.listenerInstallContentOk && this.listenerInstallContentOk.remove()
        this.listenerChangeConnected && this.listenerChangeConnected.remove()
    }

    private subscribeToBleEvents () {
        this.listenerInstallContentOk = this.bleEmitter!.addListener(
            YC_BLE_EVENT_GET_INSTALL_CONTENT_OK,
            (data: YcBleDataInstallContentOk) => {
                this.acceptNewSoftPart(data.offset)
            },
        )
        this.listenerChangeConnected = this.bleEmitter!.addListener(
            YC_BLE_EVENT_CHANGE_CONNECTED,
            (data: YcBleDataChangeConnected) => {
                if (data.connected) {
                    return
                }
                this.unsubscribeFromBleEvents()
                this._clearHandleAwaitAnswer()
            },
        )
    }

    private isHaveAllSettings (): boolean {
        return !(this.device === null || this.bleSender === null || this.bleEmitter === null)
    }

    //_sleep(ms) {
    //    return new Promise((resolve) => {
    //        setTimeout(resolve, ms);
    //    });
    //}
}
