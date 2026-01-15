import React from 'react'
import { Divider, Text } from 'react-native-paper'


interface IProps {
    color: string
    title: string
}

export default function ContentSubHeader(props: IProps)  {
    return <>
        <Text variant="titleLarge" style={{color: props.color, marginTop: 10, fontWeight: 700}}>{props.title}</Text>
        <Divider style={{backgroundColor: props.color, marginBottom: 10}} bold={true} />
    </>

}
