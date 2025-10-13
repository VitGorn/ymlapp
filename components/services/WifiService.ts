import { PermissionsAndroid } from 'react-native'
import WifiManager, { WifiEntry } from 'react-native-wifi-reborn'
import { IDropdownItem } from '@/components/types'

export default class WifiService {

    private getInfoDone: boolean = false
    private nets: {ssid: string, level: number}[] = []
    private currentNetSsid: string = ''


    public getNetsOptions (): IDropdownItem<string>[] {
        let options: IDropdownItem<string>[] = []
        this.nets.forEach((item) => {
            let icon = "wifi-strength-4"
            if (item.level <= -80) {
                icon = "wifi-strength-1"
            } else if (item.level <= -75) {
                icon = "wifi-strength-2"
            } else if (item.level <= -70) {
                icon = "wifi-strength-3"
            }

            let name = item.ssid
            if (item.ssid === this.currentNetSsid) {
                name += " (ваша сеть)"
            }

            options.push({
                name,
                value: item.ssid,
                icon,
            })
        })

        return options
    }

    public getCurrentNetSsid (): string {
        return this.currentNetSsid
    }

    public issetInfo (): boolean {
        return this.getInfoDone
    }

    public async loadInfo (): Promise<void> {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            {
                title: 'Разрешите получить список доступных wifi-сетей',
                message: 'Это поможет Вам заполнить форму и избежать опечаток',
                buttonNegative: 'DENY',
                buttonPositive: 'ALLOW',
            },
        )
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            this.getInfoDone = false
            return
        }

        this.currentNetSsid = await WifiManager.getCurrentWifiSSID()

        this.nets = []

        const nets: Array<WifiEntry> = await WifiManager.loadWifiList()
        nets.forEach((net: WifiEntry) => {

            if (net.frequency > 2500) {
                return
            }
            //TODO уровень сигнала выводить иконкой или цветом net.level

            this.nets.push({
                ssid: net.SSID,
                level: net.level,
            })
        })

        this.getInfoDone = true
    }

}
