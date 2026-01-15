
export const INSTALL_SOFT_STAGE_NONE = 0
export const INSTALL_SOFT_STAGE_START = 1
export const INSTALL_SOFT_STAGE_GET_LENGTH = 2
export const INSTALL_SOFT_STAGE_GET_CONTENT = 3
export const INSTALL_SOFT_STAGE_GET_START_SEND = 4
export const INSTALL_SOFT_STAGE_RESULT = 5


export const SETTINGS_MODE_ACTION_ADD_DEVICE = 'addDevice'
export const SETTINGS_MODE_ACTION_SET_WIFI = 'wifi'
export const SETTINGS_MODE_ACTION_INSTALL_SOFT = 'soft'


/**
 * характеристики кешируются андроидом, надо забыть устройство на телефоне
 * если меняешь порядок или список характеристик
 */

export const CHARACTERISTIC_MY_ID = '0000abaa'
export const CHARACTERISTIC_WIFI_SETTINGS = '0000abab' //write {$ssid}||{$pass}||e ; noty - old ssid
export const CHARACTERISTIC_GUID_AND_AUTH = '0000abac' //n, w
export const CHARACTERISTIC_ADDITION_AUTH_VAR = '0000abad' //n

export const CHARACTERISTIC_SOFT_NEW_VERSION_LENGTH = '0000ccab' //w
export const CHARACTERISTIC_SOFT_INSTALL_STOP = '0000ccac' //w
export const CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART = '0000ccad' //w
export const CHARACTERISTIC_SOFT_INSTALL_CONTENT_PART_OK = '0000ccae' //n


/**
 * 00001 - wire water temp
 */
export const SENSOR_TYPE_WIRE_WATER_TEMP = 1

/**
 * 00011 - wireless water temp
 */
export const SENSOR_TYPE_WIRELESS_WATER_TEMP = 3

/**
 * 00010 - wire room temp
 */
export const SENSOR_TYPE_WIRE_ROOM_TEMP = 2

/**
 * 00100 - wireless room temp
 */
export const SENSOR_TYPE_WIRELESS_ROOM_TEMP = 4

/**
 * 00101 - wireless out temp
 */
export const SENSOR_TYPE_WIRELESS_OUT_TEMP = 5
