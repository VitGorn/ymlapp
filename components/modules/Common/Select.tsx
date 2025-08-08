import React, { useEffect, useState } from 'react'
import { HelperText, Portal, TextInput, useTheme } from 'react-native-paper'
import { TouchableHighlight } from 'react-native'

//yml-c components
import { IDropdownItem, TCbChangeDropdownValue } from '@/components/types'
//import { IAppTheme } from '@/components/theme'
import DropdownModal from '@/components/modules/Device/blocks/DropdownModal'

type TOptionsAsObj = {[value in string]: string}

interface IProps {
    label: string
    value: string | number
    error: boolean
    errorMessage?: string
    options: IDropdownItem[]
    onChange: TCbChangeDropdownValue
    icon?: string
}

export default function Select(props: IProps)  {
    const [currentValue, setCurrentValue] = useState<string | number>(props.value)
    const [openedDropdownModal, setOpenedDropdownModal] = useState<boolean>(false)
    const [optionsAsObj, setOptionsAsObj] = useState<TOptionsAsObj>({})

    const onChangeValue = (newValue: string | number) => {
        setOpenedDropdownModal(false)
        setCurrentValue(newValue)
        props.onChange(newValue)
    }

    useEffect(() => {
        const opts: TOptionsAsObj = {}
        props.options.forEach((option: IDropdownItem) => {
            opts[option.value] = option.name
        })
        setOptionsAsObj(opts)
    }, [props.options])

    return (
        <>
            <TouchableHighlight
                onPress={() => {setOpenedDropdownModal(true)}}
            >
                <TextInput
                    mode="flat"
                    label={props.label}
                    value={optionsAsObj[currentValue] ?? currentValue}
                    error={props.error}
                    right={props.icon ? <TextInput.Icon icon={props.icon} /> : ''}
                    caretHidden={true}
                    contextMenuHidden={true}
                    editable={false}
                />
            </TouchableHighlight>
            {props.error && <HelperText type="error" visible={props.error}>
                {props.errorMessage}
            </HelperText>}
            <Portal>
                <DropdownModal
                    visible={openedDropdownModal}
                    onDismiss={() => {setOpenedDropdownModal(false)}}
                    title={props.label}
                    value={currentValue}
                    values={props.options}
                    onSave={onChangeValue}
                />
            </Portal>
        </>
    )
}
