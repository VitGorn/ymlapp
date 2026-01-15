// Web stub for Bluetooth service
// Bluetooth is not available in web browsers

import { Platform } from 'react-native'

export default class BlueTooth {
    public myRequestMtu: number = 20
    private isWeb: boolean = Platform.OS === 'web'

    constructor() {
        if (this.isWeb) {
            console.log('BlueTooth: Running on web - Bluetooth not available')
        }
    }

    public isAvailable(): boolean {
        return !this.isWeb
    }

    public async init(): Promise<void> {
        if (this.isWeb) {
            console.log('BlueTooth.init: Skipped on web')
            return
        }
    }

    public async checkPermission(): Promise<boolean> {
        if (this.isWeb) return false
        return false
    }

    public async requestPermission(): Promise<boolean> {
        if (this.isWeb) return false
        return false
    }

    public async startScan(): Promise<void> {
        if (this.isWeb) {
            console.log('BlueTooth.startScan: Not available on web')
            return
        }
    }

    public stopScan(): void {
        if (this.isWeb) return
    }

    public async connectToDevice(deviceId: string): Promise<boolean> {
        if (this.isWeb) return false
        return false
    }

    public async disconnectFromDevice(): Promise<void> {
        if (this.isWeb) return
    }

    public getConnectedDevice(): any {
        return null
    }

    public isConnected(): boolean {
        return false
    }
}
