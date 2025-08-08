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
import InputSpinner from 'react-native-input-spinner'

interface IProps {
    visible: boolean,
    onDismiss: TCbVoid,
    title: string,
    value: number,
    min: number,
    max: number,
    step?: number,
    valueType?: string,
    onSave: TCbChangeNumberControlValue,
}

export default function NumberControlParamModal(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    let [newControlValue, setNewControlValue] = useState<number>(props.value)

    const onDismiss = () => {
        props.onDismiss()
        setNewControlValue(props.value)
    }

    return (
        <Modal visible={props.visible} onDismiss={onDismiss} contentContainerStyle={YmlStyles.modalStyle}>
            <Text variant="titleMedium" style={{marginBottom: 15}}>{props.title}:</Text>
            <InputSpinner
                skin="square"
                showBorder
                style={{marginBottom: 10, elevation: 0}}
                max={props.max}
                min={props.min}
                step={props.step ?? 1}
                type={props.valueType ?? 'int'}
                colorMax={"#f04048"}
                colorMin={"#40c5f4"}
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
