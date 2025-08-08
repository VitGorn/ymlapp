import React from 'react';
import {Button, useTheme} from 'react-native-paper';

import {TCbVoid} from '@/components/types';
import { IAppTheme } from '@/components/theme'

interface IProps {
    onStartScan: TCbVoid,
    isScanning: boolean,
    isInAuth: boolean,
    disabled?: boolean,
}

export default function BleScanBtn(props: IProps)  {
    const {YmlStyles} = useTheme<IAppTheme>()

    return (
        <Button
            mode='contained'
            disabled={props.disabled || props.isScanning || props.isInAuth}
            loading={props.isScanning || props.isInAuth}
            onPress={props.onStartScan}
            icon="home-search"
            style={YmlStyles.infoBtn}
            textColor={YmlStyles.infoBtn.color}
        >
            Искать устройство
        </Button>
    )
}
