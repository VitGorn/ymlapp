// Web stub for WiFi service
// WiFi scanning is not available in web browsers

import { Platform } from 'react-native'
import { TWifiNetsList } from '@/components/types'

export default class WifiService {
    private isWeb: boolean = Platform.OS === 'web'

    constructor() {
        if (this.isWeb) {
            console.log('WifiService: Running on web - WiFi scanning not available')
        }
    }

    public isAvailable(): boolean {
        return !this.isWeb
    }

    public async requestPermissions(): Promise<boolean> {
        if (this.isWeb) return false
        return false
    }

    public async loadNetList(): Promise<TWifiNetsList> {
        if (this.isWeb) {
            console.log('WifiService.loadNetList: Not available on web')
            return []
        }
        return []
    }

    public async connectToNetwork(ssid: string, password: string): Promise<boolean> {
        if (this.isWeb) return false
        return false
    }
}
