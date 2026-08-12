import {
    IApiComplexLoginResponse,
    IApiBadResponse,
    IApiCheckEmailResponse,
    IApiNextVersionInfoResponse,
    IApiGoodResponse,
    IApiClientDevicesResponse,
    IApiNextSoftLengthResponse,
    IApiOldBadResponse,
    IApiClientDeviceResponse,
    IApiDeviceChartResponse,
    IApiDeviceScheduleResponse,
    TDeviceSchedule,
    IApiUserSettings,
    IWebUser,
} from '@/components/types'

export default class WebApi {

    private user: IWebUser | null = null

    public isLogIn(): boolean {
        return this.user !== null
    }

    public saveLogIn(email: string | false, name: string | false, authKey: string | false): void {
        if (!email || !name || !authKey) {
            return
        }
        this.user = { email, name, authKey }
    }

    public saveLogOut(): void {
        this.user = null
    }

    public getUser(): IWebUser | null {
        return this.user
    }

    /**
     * @returns {Promise<IApiClientDevicesResponse|IApiBadResponse>}
     */
    public async loadClientDevices (): Promise<IApiClientDevicesResponse | IApiBadResponse> {
        try {
            const response = await this.sendGetRequest('app-v2/devices', {})
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiClientDevicesResponse | IApiBadResponse
        } catch (e) {
            console.log('error loadClientDevices', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async loadClientDevice (id: number, sig: string): Promise<IApiClientDeviceResponse | IApiBadResponse> {
        try {
            const response = await this.sendGetRequest('app-v2/device', { id, sig })
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiClientDeviceResponse | IApiBadResponse
        } catch (e) {
            console.log('error loadClientDevice', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async saveSensorName (
        id: number,
        sig: string,
        num: number,
        name: string
    ): Promise<IApiGoodResponse | IApiBadResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/save-sensor-name',
                { id, sig, name, num }
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse | IApiBadResponse
        } catch (e) {
            console.log('error saveSensorName', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async changeSensorRole (
        id: number,
        sig: string,
        num: number,
        role: string
    ): Promise<IApiGoodResponse | IApiBadResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/change-sensor-role',
                { id, sig, num, role}
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse | IApiBadResponse
        } catch (e) {
            console.log('error changeSensorRole', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async removeSensor (id: number, sig: string, num: number): Promise<IApiGoodResponse | IApiBadResponse> {
        try {
            const response = await this.sendPostRequest('app-v2/remove-sensor', { id, sig, num })
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse | IApiBadResponse
        } catch (e) {
            console.log('error removeSensor', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async getChartForYmlTr (
        id: number,
        sig: string,
        period: 'day' | 'month'
    ): Promise<IApiDeviceChartResponse | IApiBadResponse> {
        try {
            const response = await this.sendGetRequest(
                'app-v2/get-chart-yml-tr',
                { id, sig, period }
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiDeviceChartResponse | IApiBadResponse
        } catch (e) {
            console.log('error getChartForYmlTr', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async getChartForYmlOt (
        id: number,
        sig: string,
        period: 'day' | 'month'
    ): Promise<IApiDeviceChartResponse | IApiBadResponse> {
        try {
            const response = await this.sendGetRequest(
                'app-v2/get-chart-yml-ot',
                { id, sig, period }
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiDeviceChartResponse | IApiBadResponse
        } catch (e) {
            console.log('error getChartForYmlOt', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async getChartForYmlUh (
        id: number,
        sig: string,
        period: 'day' | 'month'
    ): Promise<IApiDeviceChartResponse | IApiBadResponse> {
        try {
            const response = await this.sendGetRequest(
                'app-v2/get-chart-yml-uh',
                { id, sig, period }
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiDeviceChartResponse | IApiBadResponse
        } catch (e) {
            console.log('error getChartForYmlUh', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async getChartForSten3 (
        id: number,
        sig: string,
        period: 'day' | 'month'
    ): Promise<IApiDeviceChartResponse | IApiBadResponse> {
        try {
            const response = await this.sendGetRequest(
                'app-v2/get-chart-sten3',
                { id, sig, period }
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiDeviceChartResponse | IApiBadResponse
        } catch (e) {
            console.log('error getChartForSten3', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async getChartForSten3Heater (
        id: number,
        sig: string,
        period: 'day' | 'month'
    ): Promise<IApiDeviceChartResponse | IApiBadResponse> {
        try {
            const response = await this.sendGetRequest('app-v2/get-chart-sten3-heater', { id, sig, period })
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiDeviceChartResponse | IApiBadResponse
        } catch (e) {
            console.log('error getChartForSten3Heater', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async getDeviceSchedule (id: number, sig: string): Promise<IApiDeviceScheduleResponse | IApiBadResponse> {
        try {
            const response = await this.sendGetRequest('app-v2/get-device-schedule', {id, sig})
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiDeviceScheduleResponse | IApiBadResponse
        } catch (e) {
            console.log('error getDeviceSchedule', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async saveUseSchedule (id: number, sig: string, use: string): Promise<IApiGoodResponse | IApiBadResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/save-device-use-schedule',
                { id, sig, use }
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse | IApiBadResponse
        } catch (e) {
            console.log('error saveUseSchedule', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async saveDeviceSchedule (
        id: number,
        sig: string,
        schedule: TDeviceSchedule
    ): Promise<IApiGoodResponse | IApiBadResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/save-device-schedule',
                { id, sig, schedule: JSON.stringify(schedule) },
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse | IApiBadResponse
        } catch (e) {
            console.log('error saveDeviceSchedule', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    /**
     * @param email
     * @returns {Promise<IApiCheckEmailResponse|IApiBadResponse>}
     */
    public async checkEmail(email: string): Promise<IApiCheckEmailResponse|IApiBadResponse> {
        try {
            const response = await this.sendGetRequest('app-v2/check-email',
                {email: email})
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiCheckEmailResponse|IApiBadResponse
        } catch (e) {
            console.log('error checkEmail', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async complexLogIn(
        email: string,
        password: string,
        code: string,
        name: string
    ): Promise<IApiComplexLoginResponse|IApiBadResponse> {
        try {
            const response = await this.sendGetRequest(
                'app-v2/complex-login',
                {
                    email: email,
                    password: password,
                    code: code,
                    name: name,
                }
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiComplexLoginResponse|IApiBadResponse
        } catch (e) {
            console.log('error complexLogIn', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    /**
     * save client_id for device in server
     * @param {number} id
     * @param {string} sig
     * @param {string} email
     */
    public async attachDevice(
        id: number,
        sig: string,
        email: string
    ): Promise<IApiGoodResponse|IApiBadResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/attach-device',
                { id, sig, email }
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse|IApiBadResponse
        } catch (e) {
            console.log('error attachDevice', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async saveControlParam(
        id: number,
        sig: string,
        param: string,
        value: string
    ): Promise<IApiBadResponse|IApiGoodResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/save-control-param',
                { id, sig, param, value },
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse|IApiBadResponse
        } catch (e) {
            console.log('error saveControlParam', e)
            return {
                ok: 0,
                error: 'При сохранении изменений произошла внутренняя ошибка сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    public async saveDeviceName(id: number, sig: string, name: string): Promise<IApiBadResponse|IApiGoodResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/save-device-name',
                { id, sig, name },
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse|IApiBadResponse
        } catch (e) {
            console.log('error saveDeviceName', e)
            return {
                ok: 0,
                error: 'При сохранении изменений произошла внутренняя ошибка сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    /**
     * current time zone  & time zones list
     * @returns {Promise<IApiBadResponse|IApiUserSettings>}
     */
    public async getUserSettings(): Promise<IApiBadResponse|IApiUserSettings> {
        try {
            const response = await this.sendGetRequest(
                'app-v2/get-user-settings',
                {},
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiBadResponse|IApiUserSettings
        } catch (e) {
            console.log('error getUserSettings', e)
            return {
                ok: 0,
                error: 'При получении настроек произошла внутренняя ошибка сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    /**
     * save time zone
     * @param timeZone
     * @returns {Promise<IApiBadResponse|IApiGoodResponse>}
     */
    public async saveUserSettings(timeZone: string): Promise<IApiBadResponse|IApiGoodResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/save-user-settings',
                {timeZone},
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiBadResponse|IApiGoodResponse
        } catch (e) {
            console.log('error saveUserSettings', e)
            return {
                ok: 0,
                error: 'При сохранении настроек произошла внутренняя ошибка сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    /**
     * request new activation email
     * @param {string} email
     * @returns {Promise<Response>}
     */
    public requestActivation(email: string): Promise<Response> {
        return this.sendPostRequest('app-v2/request-activation', {email:email})
    }

    /**
     * request code for change password
     * @param email
     * @returns {Promise<IApiBadResponse|IApiGoodResponse>}
     */
    public async requestPasswordReset(email: string): Promise<IApiBadResponse|IApiGoodResponse> {
        try {
            const response = await this.sendPostRequest('app-v2/request-password-reset', {email:email})
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse|IApiBadResponse
        }  catch (e) {
            console.log('error requestPasswordReset', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    /**
     * change password
     * @param code
     * @param password
     * @returns {Promise<IApiBadResponse|IApiGoodResponse>}
     */
    public async passwordReset(code: string, password: string): Promise<IApiBadResponse|IApiGoodResponse> {
        try {
            const response = await this.sendPostRequest(
                'app-v2/password-reset',
                {
                    code: code,
                    password: password,
                },
            )
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse|IApiBadResponse
        }  catch (e) {
            console.log('error passwordReset', e)
            return {
                ok: 0,
                error: 'Произошла внутренняя ошибка на сервере. Обратитесь в тех. поддержку',
            }
        }

    }

    public async getNextSoftVersion(id: number, sig: string) : Promise<string|null> {
        try{
            const response = await this.sendGetRequest(
                'app-v2/get-next-soft-version',
                { id, sig }
            )
            const data = this.prepareResponseForBadStatus(await response.json()) as
                IApiNextVersionInfoResponse|IApiBadResponse
            if (data.ok === 0) {
                return null
            }
            return data.version ? data.version : null
        } catch (e) {
            console.log('error getNextSoftVersion', e)
            return null
        }
    }

    /**
     * if return data.l=0 - not need update, else need getNextSoftData
     * @param id
     * @param sig
     * @param version
     * @returns {Promise<number>}
     */
    public async getNextSoftLength(id: number, sig: string, version: string): Promise<number> {
        try {
            const response = await this.sendGetRequest('di/update-soft-length', { id, sig, v: version })
            const data = this.prepareResponseForBadStatus(await response.json()) as
                IApiNextSoftLengthResponse|IApiBadResponse

            if (data.ok === 0) {
                return 0
            }
            return data.l ? data.l : 0
        } catch (e) {
            console.log('error getNextSoftLength', e)
            return 0
        }
    }

    /**
     * return string(content of next version)
     * @param {number} id
     * @param {string} sig
     * @param {string} version
     * @returns {Promise<string>}
     */
    public async getNextSoftData(id: number, sig: string, version: string): Promise<string> {
        try {
            const response = await this.sendGetRequest(
                'di/update-soft',
                { id, sig, v: version}
            )
            return await response.text()
        } catch (e) {
            console.log('error getNextSoftData', e)
            return ''
        }
    }
    public async getNextSoftDataC(id: number, sig: string, version: string): Promise<Uint8Array> {
        try {
            const response = await this.sendGetRequest(
                'di/update-soft',
                { id, sig, v: version}
            )
            //return await response.text()
            //console.log(await response.text().slice(0, 200))
            const arrayBuffer = await response.arrayBuffer()
            return new Uint8Array(arrayBuffer)

        } catch (e) {
            console.log('error getNextSoftData', e)
            //return ''
            return new Uint8Array()
        }
    }

    /**
     * set param
     * @param {string} paramName
     * @param {number} paramNewValue
     */
    public async setDisplayTumbler(paramName: string, paramNewValue: number) {
        try {
            const response = await this.sendGetRequest(
                'di/sdt',
                {p: paramName, v: paramNewValue}
            )
            const data = this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse|IApiOldBadResponse

            if (data.ok === 0) {
                return {
                    ok: 0,
                    error: data.errors[0]
                        ?
                        data.errors[0]
                        : 'При сохранении изменений произошла неизвестная ошибка',
                }
            }
            return data
        } catch (e) {
            console.log('error setDisplayTumbler', e)
            return {
                ok: 0,
                error: 'При сохранении изменений произошла внутренняя ошибка сервере. Обратитесь в тех. поддержку',
            }
        }
    }


    public async saveNotyToken(token: string): Promise<IApiBadResponse|IApiGoodResponse> {
        try {
            const response = await this.sendPostRequest('app-v2/save-noty-token', {token:token})
            return this.prepareResponseForBadStatus(await response.json()) as
                IApiGoodResponse|IApiBadResponse
        } catch (e) {
            console.log('error saveNotyToken', e)
            return {
                ok: 0,
                error: 'При сохранении токена произошла внутренняя ошибка сервере. Обратитесь в тех. поддержку',
            }
        }
    }

    /**
     * @param {string} uri
     * @param {object} params
     * @returns {Promise<Response>}
     */
    private sendGetRequest(uri: string, params: any): Promise<Response> {
        if (this.isLogIn()) {
            params.authKey = this.getUser()!.authKey
        }
        return fetch('https://yml-control.com/api/'+uri+'?' + WebApi.objectToRequest(params), {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        })
    }

    /**
     * @param {string} uri
     * @param {object} params
     * @returns {Promise<Response>}
     */
    private sendPostRequest(uri: string, params: any): Promise<Response> {
        if (this.isLogIn()) {
            params.authKey = this.getUser()!.authKey
        }
        return fetch('https://yml-control.com/api/'+uri, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: WebApi.objectToRequest(params)
        })
    }

    /**
     * @param {object} obj
     * @returns {string}
     */
    private static objectToRequest(obj: any): string {
        const keyValuePairs = []
        for (const key in obj) {
            keyValuePairs.push(encodeURIComponent(key) + '=' + encodeURIComponent(obj[key]))
        }
        return keyValuePairs.join('&')
    }


    private prepareResponseForBadStatus(data: any): IApiGoodResponse|IApiBadResponse {
        if (typeof data.ok !== 'undefined') {
            return data
        }

        if (typeof data.status !== 'undefined' && data.status === 403) {
            return {
                ok: 0,
                error: 'Ошибка авторизации при обращении к серверу'
            }
        }

        return {
            ok: 0,
            error: 'При обращении к серверу произошла непредвиденная ошибка'
        }
    }
}
