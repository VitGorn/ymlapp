import {
    Card,
    Text,
    useTheme,
} from 'react-native-paper'

//yml-c components
import { IAppTheme } from '@/components/theme'
import { TCbVoid } from '@/components/types'

interface IProps {
    onAddDevice: TCbVoid,
}

/**
 * Карточка «Добавить» — сразу запускает BLE-поиск без выбора типа устройства.
 * Тип определяется автоматически после привязки из данных сервера (см. SettingsMode.addNewDevice).
 */
export default function CreateNewDevice(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    const onClickBlock = () => {
        props.onAddDevice()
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
                <Text variant="bodyLarge" style={{paddingBottom: 3, paddingTop: 20}}>
                    новое устройство (активация)
                </Text>
            </Card.Content>
        </Card>
    )
}
