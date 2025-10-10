import React, { useState } from 'react'

//yml-c components
import CheckEmailForm from '@/components/modules/Auth/CheckEmailForm';
import PasswordAndActivation from '@/components/modules/Auth/PasswordAndActivation';
import { View } from 'react-native'
import { useTheme } from 'react-native-paper'
import { IAppTheme } from '@/components/theme'

interface IProps {
    onLogIn: (email: string, userName: string, authKey: string) => void
}

const LOG_IN_STAGE_EMAIL = 1
const LOG_IN_STAGE_PASSWORD = 2

export default function FrontLogIn(props: IProps) {

    const {YmlStyles} = useTheme<IAppTheme>()

    let [currentStage, setCurrentStage] = useState(LOG_IN_STAGE_EMAIL)
    let [selectedEmail, setSelectedEmail] = useState('')
    let [isNewUser, setIsNewUser] = useState(false)
    let [isActivatedUser, setIsActivatedUser] = useState(false)

    const _onCheckEmail = (isActivated: boolean, isNew: boolean, email: string) => {
        setSelectedEmail(email)
        setIsActivatedUser(isActivated)
        setIsNewUser(isNew)

        setCurrentStage(LOG_IN_STAGE_PASSWORD)
    }

    const _onLogIn = (userName: string, authKey: string) => {
        setIsActivatedUser(true)
        setIsNewUser(false)
        props.onLogIn(
            selectedEmail,
            userName,
            authKey
        )
    }

    const _getEmailStage = () => {
        setCurrentStage(LOG_IN_STAGE_EMAIL)
    }


    if (currentStage === LOG_IN_STAGE_EMAIL) {
        return (
            <View style={YmlStyles.smallContainer}>
                <CheckEmailForm
                    title="Авторизация"
                    onDone={_onCheckEmail}
                />
            </View>
        )
    }

    if (currentStage === LOG_IN_STAGE_PASSWORD) {
        return (
            <View style={YmlStyles.smallContainer}>
                <PasswordAndActivation
                    selectedEmail={selectedEmail}
                    isNewUser={isNewUser}
                    isActivatedUser={isActivatedUser}
                    onDone={_onLogIn}
                    onBack={_getEmailStage}
                />
            </View>
        )
    }
    return
}
