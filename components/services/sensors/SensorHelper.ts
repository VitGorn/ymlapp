import { IClientDeviceSensor } from '@/components/types'
import {
    SENSOR_TYPE_WIRE_ROOM_TEMP,
    SENSOR_TYPE_WIRE_WATER_TEMP,
    SENSOR_TYPE_WIRELESS_OUT_TEMP,
    SENSOR_TYPE_WIRELESS_ROOM_TEMP,
    SENSOR_TYPE_WIRELESS_WATER_TEMP,
} from '@/components/consts'

export default class SensorHelper {

    public static getSensorForRole (
        sensors: IClientDeviceSensor[],
        role: string
    ): IClientDeviceSensor | null {
        for (const sensor of sensors) {
            if (sensor.role === role) {
                return sensor
            }
        }

        return null
    }


    public static getSensorForNum (
        sensors: IClientDeviceSensor[],
        num: number
    ): IClientDeviceSensor | null {
        for (const sensor of sensors) {
            if (sensor.num === num) {
                return sensor
            }
        }

        return null
    }


    public static getNameByType(type: number): string {
        if (type === SENSOR_TYPE_WIRE_WATER_TEMP) {
            return 'Температура воды'
        }

        if (type === SENSOR_TYPE_WIRELESS_WATER_TEMP) {
            return 'Температура воды(радио)'
        }

        if (type === SENSOR_TYPE_WIRE_ROOM_TEMP) {
            return 'Температура в помещении'
        }

        if (type === SENSOR_TYPE_WIRELESS_ROOM_TEMP) {
            return 'Температура в помещении(радио)'
        }

        if (type === SENSOR_TYPE_WIRELESS_OUT_TEMP) {
            return 'Температура на улице(радио)'
        }

        // Устройство может прислать тип, о котором приложение ещё не знает —
        // без этого возврата имя датчика отрисовалось бы как "undefined".
        return 'Неизвестный датчик'
    }

    public static getYmlTrRoles(): {[role in string]: string} {
        return {
            'air1': 'Температура в помещении',
            'water1': 'Температура теплоносителя',
        }
    }


}
