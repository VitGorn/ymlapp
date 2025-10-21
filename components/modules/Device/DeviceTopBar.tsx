import React from 'react';
import {Appbar, useTheme} from 'react-native-paper';

//yml-c
import { IAppTheme } from '@/components/theme'
import { IClientDevice, TCbVoid } from '@/components/types'

interface IProps {
    device: IClientDevice | null
    onBack: TCbVoid,
    onEditName?: TCbVoid
    onEditWiFi?: TCbVoid
}

export default function DeviceTopBar(props: IProps)  {
    const {YmlStyles, colorsV2} = useTheme<IAppTheme>()

    const title = props.device ?
        props.device.nameFromUser ? props.device.nameFromUser : props.device.nameFromDeviceType : "Загружаем..."

    const getBackLink = () => {
        return (
            <Appbar.BackAction
                onPress={() => {props.onBack!()}}
                color={YmlStyles.appBar.color}
            />
        )
    }

    const getEditNameLink = () => {
        if (props.device === null || !props.onEditName) {
            return
        }

        return (
            <Appbar.Action icon="square-edit-outline" iconColor={colorsV2.services.info2} onPress={() => {props.onEditName!()}} />
        )
    }

    const getEditWifiLink = () => {
        if (props.device === null || !props.onEditWiFi) {
            return
        }

        return (
            <Appbar.Action icon="wifi-cog" iconColor={colorsV2.services.success2} onPress={props.onEditWiFi} />
        )
    }


    return (
        <Appbar.Header style={YmlStyles.appBar}>
            {getBackLink()}
            <Appbar.Content
                title={title}
                titleStyle={{color:YmlStyles.appBar.color}}
            />
            {getEditNameLink()}
            {getEditWifiLink()}
        </Appbar.Header>
    )
}
