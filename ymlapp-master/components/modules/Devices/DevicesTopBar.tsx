import React from 'react';
import {Appbar, useTheme} from 'react-native-paper';

//yml-c
import { IAppTheme } from '@/components/theme'
import { TCbVoid } from '@/components/types'

interface IProps {
    onBack?: TCbVoid,
    title: string,
    onLogOut?: TCbVoid
}

export default function DevicesTopBar(props: IProps)  {
    const {YmlStyles, colors} = useTheme<IAppTheme>()

    const getBackLink = () => {
        if (!props.onBack) {
            return
        }

        return (
            <Appbar.BackAction
                onPress={() => {props.onBack!()}}
                color={YmlStyles.appBar.color}
            />
        )
    }

    const getLogOutBtn = () => {
        if (!props.onLogOut) {
            return
        }

        return (
            <Appbar.Action
                icon="logout-variant"
                iconColor={colors.dangerText}
                onPress={props.onLogOut} />
        )
    }

    return (
            <Appbar.Header style={YmlStyles.appBar}>
                {getBackLink()}
                <Appbar.Content
                    title={props.title}
                    titleStyle={{color:YmlStyles.appBar.color}}
                />
                {getLogOutBtn()}
            </Appbar.Header>
    )
}
