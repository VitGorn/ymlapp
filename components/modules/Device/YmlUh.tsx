import { useCallback, useContext, useEffect, useState } from 'react'
import {
    Card,
    List,
    Text,
    useTheme
} from 'react-native-paper'

import { useFocusEffect } from 'expo-router'

//yml-c components
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { IAppTheme } from '@/components/theme'
import {
    IClientDevice,
    TCbVoid
} from '@/components/types'

interface IProps {
    id: number
    guid: string
    inLoadDevice: boolean
    device: IClientDevice | null
    onNeedUpdateDevice: TCbVoid
    onSelectSchedule: TCbVoid
    onSelectCharts: TCbVoid
    isFocused: boolean
}

/**
 * YmlUh — экран устройства Comfort UH.
 * Стили НЕ изменены (тёмно-синий фон, светлый текст — инверсия).
 * Исправлена логика boilerContactOn: строгое сравнение === '1'.
 */
export default function YmlUh(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles, colors} = useTheme<IAppTheme>()
    const cardStyles = YmlStyles.ymlUhCard

    const [openedModal, setOpenedModal] = useState<string>('')
    const [openFab, setOpenFab] = useState<boolean>(false);
    const [screenFocused, setScreenFocused] = useState<boolean>(false)

    useFocusEffect(
        useCallback(() => {
            setScreenFocused(true)
            return () => {
                setScreenFocused(false)
                setOpenFab(false)
            }
        }, [])
    )

    useEffect(() => {
        if (!props.isFocused && openFab) {
            setOpenFab(false)
        }
    }, [props.isFocused])

    const hideModal = () => {
        setOpenedModal('')
    }

    const openModal = (name: string) => {
        setOpenedModal(name)
    }

    if (!props.device) {
        return (
            <Card style={YmlStyles.card.info.body} mode="contained">
                <Card.Title
                    title="Устройство еще не загружено"
                    style={YmlStyles.card.info.title}
                    titleStyle={YmlStyles.card.info.titleText}
                />
            </Card>
        )
    }

    // Логика значения: строгое сравнение === '1' (аналогично YmlTrC).
    // Стили карточки НЕ изменены — ymlUhCard остаётся тёмно-синим (#211256).
    const boilerContactOn = props.device.params.boilerContactOn?.value === '1'

    return (
        <>
            <Card style={{...cardStyles.card, marginBottom: 20}} mode="elevated">
                <Card.Content>
                    <List.Section style={{marginTop:0}}>
                        <List.Subheader style={cardStyles.subHead}>Comfort UH</List.Subheader>
                        <List.Item
                            title="Нагрев:"
                            titleStyle={cardStyles.bodyText}
                            right={() => { return (
                                <Text variant="bodyLarge" style={cardStyles.bodyText}>
                                    {boilerContactOn ? 'Да' : 'Нет'}
                                </Text>
                            ) }}
                        />
                    </List.Section>
                </Card.Content>
            </Card>
        </>
    )
}
