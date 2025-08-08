import React, {useState} from 'react';

//yml-c components
import CheckEmailForm from '@/components/modules/Auth/CheckEmailForm';
import PasswordAndActivation from '@/components/modules/Auth/PasswordAndActivation';
import {TCbToast} from '@/components/types';

interface IProps {
    onToast: TCbToast,
    onLogIn: (email: string, userName: string, authKey: string) => void
}

const LOG_IN_STAGE_EMAIL = 1
const LOG_IN_STAGE_PASSWORD = 2

export default function FrontLogIn(props: IProps) {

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
            <CheckEmailForm
                title="Авторизация"
                onToast={props.onToast}
                onDone={_onCheckEmail}
            />
        )
    }

    if (currentStage === LOG_IN_STAGE_PASSWORD) {
        return (
            <PasswordAndActivation
                selectedEmail={selectedEmail}
                isNewUser={isNewUser}
                isActivatedUser={isActivatedUser}
                onToast={props.onToast}
                onDone={_onLogIn}
                onBack={_getEmailStage}
            />
        )
    }
    return
}