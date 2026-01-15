import React, { useState } from 'react'
import {
    Button,
    Modal,
    Text,
    TextInput,
    useTheme,
} from 'react-native-paper'

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    TCbChangeStringControlValue,
    TCbVoid,
} from '@/components/types'

interface IProps {
    visible: boolean,
    onDismiss: TCbVoid,
    title: string,
    value: string,
    onSave: TCbChangeStringControlValue,
}

export default function StringControlParamModal(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    let [newControlValue, setNewControlValue] = useState<string>(props.value)

    const onDismiss = () => {
        props.onDismiss()
        setNewControlValue(props.value)
    }

    return (
        <Modal visible={props.visible} onDismiss={onDismiss} contentContainerStyle={YmlStyles.modalStyle}>
            <Text variant="titleMedium" style={{marginBottom: 15}}>{props.title}:</Text>
            <TextInput
                mode="flat"
                label={false}
                onChangeText={(num: string) => {
                    setNewControlValue(num);
                }}
                defaultValue={props.value}
                style={{marginBottom: 10, elevation: 0}}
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
