import React from 'react';
import {
    Button,
    Modal,
    Text,
    useTheme,
} from 'react-native-paper'

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    TCbChangeBooleanControlValue,
    TCbVoid,
} from '@/components/types'

interface IProps {
    visible: boolean,
    onDismiss: TCbVoid,
    title: string,
    value: boolean,
    onSave: TCbChangeBooleanControlValue,
}

export default function BoolControlParamModal(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    return (
        <Modal visible={props.visible} onDismiss={props.onDismiss} contentContainerStyle={YmlStyles.modalStyle}>
            <Text variant="titleMedium" style={{marginBottom: 15}}>{props.title}:</Text>
            <Button
                mode='contained'
                disabled={props.value}
                icon="checkbox-marked"
                onPress={() => {props.onSave(true)}}
                style={[YmlStyles.successBtn, {marginBottom: 5}]}
                textColor={YmlStyles.successBtn.color}
                contentStyle={{justifyContent: 'flex-start'}}
            >
                Да
            </Button>
            <Button
                mode='contained'
                disabled={!props.value}
                icon="checkbox-blank-off"
                onPress={() => {props.onSave(false)}}
                style={[YmlStyles.dangerBtn, {marginBottom: 5}]}
                textColor={YmlStyles.dangerBtn.color}
                contentStyle={{justifyContent: 'flex-start'}}
            >
                Нет
            </Button>
            <Button
                mode='contained'
                icon="cancel"
                style={[YmlStyles.cancelBtn,{marginBottom:5}]}
                textColor={YmlStyles.cancelBtn.color}
                onPress={props.onDismiss}
                contentStyle={{justifyContent: 'flex-start'}}
            >
                Отмена
            </Button>
        </Modal>

    )
}