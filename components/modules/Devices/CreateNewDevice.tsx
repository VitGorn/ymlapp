import React, { useContext, useState } from 'react'
import {
    Button,
    Card,
    RadioButton,
    Text,
    useTheme,
} from 'react-native-paper'
import { View } from 'react-native'

//yml-c components
import { TCbSelectDeviceType } from '@/components/types'
import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    onSelectType: TCbSelectDeviceType,
}

export default function CreateNewDevice(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const [openForm, setOpenForm] = useState<boolean>(false)
    const [selectedType, setSelectedType] = useState<string>('')

    const onClickBlock = () => {
        setOpenForm(true)
    }

    const onSubmit = () => {
        if (!selectedType) {
            ctx.toaster.send(
                'danger',
                'Ошибка при добавлении устройства',
                'Пожалуйста, укажите тип устройства'
            )
            return
        }

        setOpenForm(false)
        props.onSelectType(selectedType)
    }

    const onChangeDeviceType = (type: string) => {
        setSelectedType(type)
    }

    const renderBlockBody = () => {
        if (!openForm) {
            return (
                <Text variant="bodyLarge" style={{paddingBottom: 3, paddingTop: 20}}>новое устройство (активация)</Text>
            )
        }

        return (
            <View>
                <RadioButton.Group
                    onValueChange={onChangeDeviceType}
                    value={selectedType}
                >
                    <RadioButton.Item
                        label="YML-C (tr)"
                        value="yml-tr"
                        disabled={false}
                        color={colors.successText}
                    />
                    <RadioButton.Item
                        label="YML-C (ot)"
                        value="yml-ot"
                        disabled={false}
                        color={colors.successText}
                    />
                    <RadioButton.Item
                        label="YML-C (uh)"
                        value="yml-uh"
                        disabled={false}
                        color={colors.successText}
                    />
                    <RadioButton.Item
                        label="Котел PLUS"
                        value="STEN3"
                        disabled={false}
                        color={colors.successText}
                    />
                    <RadioButton.Item
                        label="Каменка PLUS"
                        value="STEN3Heater"
                        disabled={false}
                        color={colors.successText}
                    />
                </RadioButton.Group>
                <Button
                    mode='contained'
                    icon="arrow-right-bold-circle"
                    onPress={onSubmit}
                    style={YmlStyles.successBtn}
                    textColor={YmlStyles.successBtn.color}
                >
                    Перейти к добавлению
                </Button>
            </View>
        )
    }

    return (
        <Card
            style={YmlStyles.card.success.body}
            mode="outlined"
            key="create-device-block"
            onPress={onClickBlock}
        >
            <Card.Title
                style={YmlStyles.card.success.title}
                titleStyle={YmlStyles.card.success.titleText}
                titleVariant="titleLarge"
                title="Добавить"
            />
            <Card.Content>
                {renderBlockBody()}
            </Card.Content>
        </Card>
    )
}
