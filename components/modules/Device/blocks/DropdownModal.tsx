import React from 'react'
import {
    Button,
    Divider,
    Modal,
    Text,
    useTheme,
} from 'react-native-paper'
import { ScrollView } from 'react-native'

//yml-c components
import { IAppTheme } from '@/components/theme'
import {
    IDropdownItem,
    TCbChangeDropdownValue,
    TCbVoid,
} from '@/components/types'

interface IProps<V> {
    visible: boolean,
    onDismiss: TCbVoid,
    title: string,
    value: V,
    values: IDropdownItem<V>[],
    onSave: TCbChangeDropdownValue<V>,
}

export default function DropdownModal<T>(props: IProps<T>)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    const onDismiss = () => {
        props.onDismiss()
    }

    const renderItem = (item: IDropdownItem<T>, key: number) => {
        let btnStyle = item.value === props.value ? YmlStyles.infoBtn : YmlStyles.successBtn
        if (item.variant === 'success') {
            btnStyle = YmlStyles.successBtn
        } else if (item.variant === 'info') {
            btnStyle = YmlStyles.infoBtn
        } else if (item.variant === 'warning') {
            btnStyle = YmlStyles.warningBtn
        } else if (item.variant === 'danger') {
            btnStyle = YmlStyles.dangerBtn
        } else if (item.variant === 'cancel') {
            btnStyle = YmlStyles.cancelBtn
        }

        return (
            <Button
                key={'dd-btn-' + key}
                mode='outlined'
                onPress={() => {props.onSave(item.value)}}
                style={[btnStyle, {marginBottom: 5}]}
                textColor={btnStyle.color}
                contentStyle={{justifyContent: 'flex-start'}}
                icon={item.icon ? item.icon : undefined}
            >
                {item.name}
            </Button>
        )
    }

    return (
        <Modal visible={props.visible} onDismiss={onDismiss} contentContainerStyle={YmlStyles.modalStyle}>
            <Text variant="titleMedium" style={{marginBottom: 15}}>{props.title}:</Text>
            <ScrollView style={{width: "100%", maxHeight:500}}>
                {props.values.map(renderItem)}
            </ScrollView>
            <Divider />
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
