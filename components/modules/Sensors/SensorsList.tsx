import React, { useContext, useState } from 'react'
import {
    List, Portal,
    useTheme,
} from 'react-native-paper'

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    IApiBadResponse,
    IApiGoodResponse,
    IClientDevice,
    IClientDeviceSensor,
    TCbVoid,
} from '@/components/types'
import SensorRow from '@/components/modules/Sensors/SensorRow'
import SensorHelper from '@/components/services/sensors/SensorHelper'
import StringControlParamModal from '@/components/modules/Device/blocks/StringControlParamModal'
import WebApi from '@/components/services/WebApi'
import DropdownModal from '@/components/modules/Device/blocks/DropdownModal'
import ConfirmDialog from '@/components/modules/Device/blocks/ConfirmDialog'
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    device: IClientDevice
    id: number,
    guid: string,
    onNeedUpdateDevice: TCbVoid,
    styleSubHead: object,
    styleText: object,
}

const roleNames = SensorHelper.getYmlTrRoles()


export default function SensorsList(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles} = useTheme<IAppTheme>()

    const [openedModal, setOpenedModal] = useState<string>('')
    const [currentNum, setCurrentNum] = useState<number>(-1)
    const [currentName, setCurrentName] = useState<string>('')
    const [currentRole, setCurrentRole] = useState<string>('')

    const sensorRoles = [
        {
            value: '',
            name: 'информационный'
        }
    ]
    Object.keys(roleNames).forEach((role: string) => {
        sensorRoles.push({
            value: role,
            name: roleNames[role]
        })
    })

    const removeSensor = () => {
        const api = new WebApi(props.id, props.guid)
        api.removeSensor(currentNum).then((response: IApiGoodResponse | IApiBadResponse) => {
            if (response.ok === 0) {
                if (response.error) {
                    ctx.toaster.send('danger', response.error)
                }
                return
            }
            hideModal()
            props.onNeedUpdateDevice()
        })
    }

    const saveNewSensorRole = (role: string) => {
        if (currentRole !== '' && role ==='') {
            ctx.toaster.send('danger', 'Пожалуйста, назначьте роль этого датчика другому датчику')
            return
        }

        const api = new WebApi(props.id, props.guid)
        api.changeSensorRole(currentNum, role).then((response: IApiGoodResponse | IApiBadResponse) => {
            if (response.ok === 0) {
                if (response.error) {
                    ctx.toaster.send('danger', response.error)
                }
                return
            }
            hideModal()
            props.onNeedUpdateDevice()
        })
    }

    const saveNewSensorName = (name: string) => {
        const api = new WebApi(props.id, props.guid)
        api.saveSensorName(currentNum, name).then((response: IApiGoodResponse | IApiBadResponse) => {
            if (response.ok === 0) {
                if (response.error) {
                    ctx.toaster.send('danger', response.error)
                }
                return
            }
            hideModal()
            props.onNeedUpdateDevice()
        })
    }

    const hideModal = () => {
        setOpenedModal('')
        setCurrentNum(-1)
    }

    const openModal = (name: string) => {
        setOpenedModal(name)
    }

    const onStartAction = (num: number, action: 'change-name' | 'change-role' | 'remove') => {
        const currentSensor = SensorHelper.getSensorForNum(props.device.sensors, num)
        setCurrentNum(num)
        if (action === 'change-name') {
            setCurrentName(currentSensor ? currentSensor.name! : '')
            openModal('changeName')
        } else if (action === 'change-role') {
            setCurrentRole(currentSensor ? currentSensor.role : '')
            openModal('changeRole')
        } else if (action === 'remove') {
            openModal('remove')
        }
    }

    const renderOneSensor = (sensor: IClientDeviceSensor, key: number) => {
        return <SensorRow
            key={'sensor-' + key}
            sensor={sensor}
            styleText={props.styleText}
            onStartAction={onStartAction}
        />
    }

    return (
        <>
            <List.Subheader style={props.styleSubHead}>Датчики</List.Subheader>
            {props.device.sensors.map(renderOneSensor)}
            <Portal>
                <StringControlParamModal
                    title={"Название датчика"}
                    value={currentName}
                    visible={openedModal === 'changeName'}
                    onDismiss={hideModal}
                    onSave={(value: string) => {saveNewSensorName(value)}}
                />
                <DropdownModal
                    visible={openedModal === 'changeRole'}
                    onDismiss={hideModal}
                    title={"Роль датчика"}
                    value={currentRole}
                    values={sensorRoles}
                    onSave={(role: string) => {saveNewSensorRole(role)}}
                />
                <ConfirmDialog
                    visible={openedModal === 'remove'}
                    title={"Удалить датчик из приложения?"}
                    description={"Датчик потеряет связь с контроллером. Для его работы потребуется повторить привязку"}
                    onDismiss={hideModal}
                    onConfirm={() => {removeSensor()}}
                />
            </Portal>
        </>
    )
}
