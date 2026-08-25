import React, { useEffect, useRef, useState } from 'react'
import { Platform, ScrollView, Share, View } from 'react-native'
import { Button, Text } from 'react-native-paper'

import DevicesTopBar from '@/components/modules/Devices/DevicesTopBar'
import BleLog from '@/components/services/bluetooth/BleLog'
import { useRouter } from 'expo-router'

/**
 * Экран диагностики Bluetooth: показывает журнал BLE-событий,
 * который можно отправить разработчику прямо с телефона
 */
export default function BleLogScreen() {
    const router = useRouter()

    let [, setVersion] = useState<number>(0)
    const scrollRef = useRef<ScrollView>(null)

    useEffect(() => {
        return BleLog.subscribe(() => setVersion(v => v + 1))
    }, [])

    const onShare = async () => {
        try {
            await Share.share({message: BleLog.getText() || 'Журнал пуст'})
        } catch (e) {
            console.log('share ble log error:', e)
        }
    }

    return (
        <View style={{flex: 1}}>
            <DevicesTopBar
                title="Журнал Bluetooth"
                onBack={() => router.back()}
            />
            <ScrollView
                ref={scrollRef}
                style={{flex: 1, paddingHorizontal: 10}}
                onContentSizeChange={() => scrollRef.current?.scrollToEnd({animated: false})}
            >
                <Text
                    selectable
                    style={{
                        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
                        fontSize: 11,
                        lineHeight: 15,
                        paddingVertical: 10,
                    }}
                >
                    {BleLog.getText() ||
                        'Пока пусто. Откройте экран подключения к устройству и запустите поиск — ' +
                        'сюда попадёт вся история работы с Bluetooth.'}
                </Text>
            </ScrollView>
            <View style={{flexDirection: 'row', justifyContent: 'space-evenly', padding: 10, paddingBottom: 30}}>
                <Button mode="contained" icon="share-variant" onPress={onShare}>
                    Поделиться
                </Button>
                <Button mode="outlined" icon="delete-outline" onPress={() => BleLog.clear()}>
                    Очистить
                </Button>
            </View>
        </View>
    )
}
