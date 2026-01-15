import React, { useState } from 'react'
import {
    Button,
    Modal,
    Text,
    useTheme,
} from 'react-native-paper'

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    TCbChangeNumberControlValue,
    TCbVoid,
} from '@/components/types'
import HourMinute from '@/components/modules/Common/HourMinute'

interface IProps {
    visible: boolean,
    onDismiss: TCbVoid,
    title: string,
    value: number,
    min: number,
    max: number,
    step?: number,
    onSave: TCbChangeNumberControlValue,
}

export default function HourMinuteControlParamModal(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    let [newControlValue, setNewControlValue] = useState<number>(props.value)

    const onDismiss = () => {
        props.onDismiss()
        setNewControlValue(props.value)
    }

    return (
        <Modal visible={props.visible} onDismiss={onDismiss} contentContainerStyle={YmlStyles.modalStyle}>
            <Text variant="titleMedium" style={{marginBottom: 15}}>{props.title}:</Text>
            <HourMinute
                max={props.max}
                min={props.min}
                step={props.step ?? 1}
                initialValue={props.value}
                onChange={(num: number) => {
                    setNewControlValue(num);
                }}
            />
            <Button
                mode='contained'
                icon="content-save-edit-outline"
                onPress={() => {props.onSave(newControlValue)}}
                style={[YmlStyles.successBtn, {marginBottom: 5}]}
                textColor={YmlStyles.successBtn.color}
                contentStyle={{justifyContent: 'flex-start'}}
            >
                Сохранить
            </Button>
            <Button
                mode='contained'
                icon="cancel"
                style={[YmlStyles.cancelBtn,{marginBottom:5}]}
                textColor={YmlStyles.cancelBtn.color}
                onPress={onDismiss}
                contentStyle={{justifyContent: 'flex-start'}}
            >
                Отмена
            </Button>
        </Modal>

    )
}
