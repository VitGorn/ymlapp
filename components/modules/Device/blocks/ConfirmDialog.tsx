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
    TCbOnConfirm,
    TCbVoid,
} from '@/components/types'

interface IProps {
    visible: boolean,
    title: string,
    description?: string,
    onConfirm: TCbOnConfirm,
    onDismiss: TCbVoid,
}

export default function ConfirmDialog(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    return (
        <Modal visible={props.visible} onDismiss={props.onDismiss} contentContainerStyle={YmlStyles.modalStyle}>
            <Text variant="titleMedium" style={{marginBottom: 15}}>{props.title}:</Text>
            {props.description && <Text variant={'bodyMedium'} style={{marginBottom: 15}}>{props.description}:</Text>}
            <Button
                mode='contained'
                icon="checkbox-marked"
                onPress={() => {props.onConfirm()}}
                style={[YmlStyles.successBtn, {marginBottom: 5}]}
                textColor={YmlStyles.successBtn.color}
                contentStyle={{justifyContent: 'flex-start'}}
            >
                Продолжить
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
