import AsyncStorage from '@react-native-async-storage/async-storage'
import { KeyValuePair } from '@react-native-async-storage/async-storage/lib/typescript/types'
//import { CallbackWithResult } from '@react-native-async-storage/async-storage/src/types'

import {
    IStartLoadedFromLocalStorage,
    TDevicesList, TStartLoadedFromLocalStorageKeys,
    TWifiNetsList,
} from '@/components/types'

const KEY_DEVICES = 'devices'
const KEY_WIFI_NETS = 'wifiNets'
const KEY_ISSET_AUTH = 'webClientIsLogIn'
const KEY_MY_EMAIL = 'webMyEmail'
const KEY_MY_NAME = 'webMyName'
const KEY_MY_AUTH_KEY = 'webMyAuthKey'
const KEY_TIME_ZONE_OFFSET = 'myTimeZoneOffset'

export default class YmlLocalStorage {

    public async saveAuthInfo (isLogIn: boolean, email: string, name: string, authKey: string): Promise<void> {
        try {
            await this.save(KEY_ISSET_AUTH, isLogIn ? '1' : '0')
            await this.save(KEY_MY_EMAIL, email)
            await this.save(KEY_MY_NAME, name)
            await this.save(KEY_MY_AUTH_KEY, authKey)
        } catch (e) {
            console.log('error save auth', e)
        }
    }


    public async saveDevices (devices: TDevicesList) {
        try {
            await this.save(KEY_DEVICES, JSON.stringify(devices))
        } catch (e) {
            console.log('error save deices', e)
        }
    }

    public async saveWifiNets (nets: TWifiNetsList) {
        try {
            await this.save(KEY_WIFI_NETS, JSON.stringify(nets))
        } catch (e) {
            console.log('error save wifi nets', e)
        }
    }

    public async saveIssetAuth (value: boolean) {
        try {
            await this.save(KEY_ISSET_AUTH, value ? '1' : '0')
        } catch (e) {
            console.log('error save auth', e)
        }
    }

    public async saveTimeZoneOffset (value: number) {
        try {
            await this.save(KEY_TIME_ZONE_OFFSET, value.toString())
        } catch (e) {
            console.log('error saveTimeZoneOffset', e)
        }
    }

    public async getTimeZoneOffset (): Promise<number> {
        try {
            const offset = await this.load(KEY_TIME_ZONE_OFFSET)
            return offset === null ? 0 : parseInt(offset)
        } catch (e) {
            console.log('error getTimeZoneOffset', e)
            return 0
        }
    }

    public async getAppInfo (): Promise<IStartLoadedFromLocalStorage|null>  {
        const result: readonly KeyValuePair[] = await AsyncStorage.multiGet([
            KEY_DEVICES,
            KEY_WIFI_NETS,

            KEY_ISSET_AUTH,
            KEY_MY_EMAIL,
            KEY_MY_NAME,
            KEY_MY_AUTH_KEY,
        ])

        if (!result) {
            return null
        }

        let updState: IStartLoadedFromLocalStorage = {
            devices: {},
            wifiNets: {},
            webClientIsLogIn: false,
            webMyEmail: false,
            webMyName: false,
            webMyAuthKey: false,
        }

        //IStartLoadedFromLocalStorage
        result.forEach((item: [string, string | null]) => {
            const curKey = item[0] as TStartLoadedFromLocalStorageKeys
            if (curKey === KEY_DEVICES || curKey === KEY_WIFI_NETS) {
                updState[curKey] = item[1] ? JSON.parse(item[1] + '') : {}
            } else {
                updState[curKey] = item[1]
            }
        })

        if (updState[KEY_MY_EMAIL] === null) {
            updState[KEY_MY_EMAIL] = false
        }

        if (updState[KEY_MY_NAME] === null) {
            updState[KEY_MY_NAME] = false
        }

        updState[KEY_ISSET_AUTH] = updState[KEY_ISSET_AUTH] === '1'
        return updState

    }

    public async clear () {
        await AsyncStorage.clear()
    }

    private save (key: string, value: any) {
        return AsyncStorage.setItem(key, value)
    }

    private load (key: string) {
        return AsyncStorage.getItem(key)
    }

    private remove (key: string) {
        return AsyncStorage.removeItem(key)
    }
}

