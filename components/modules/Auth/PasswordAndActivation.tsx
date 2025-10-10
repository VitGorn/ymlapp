import React, { useContext, useState } from 'react'
import { useForm, Controller } from 'react-hook-form';
import {
    TextInput,
    Button,
    Card,
    HelperText,
    Text,
    MD2Colors, useTheme,
} from 'react-native-paper';

//yml-c
import WebApi from "@/components/services/WebApi";
import {
    IApiBadResponse,
    IApiComplexLoginResponse,
    TCbVoid,
} from '@/components/types';
import ResetPassword from '@/components/modules/Auth/ResetPassword';
import RequestResetPassword from '@/components/modules/Auth/RequestResetPassword';
import RequestActivation from '@/components/modules/Auth/RequestActivation';
import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    selectedEmail: string,
    isNewUser: boolean,
    isActivatedUser: boolean,
    onDone: (userName: string, authKey: string) => void,
    onBack: TCbVoid,
}

interface IPasswordAndActivationFormData {
    code: string
    password: string
    name: string
}

export default function PasswordAndActivation(props: IProps) {
    const webApi = new WebApi();
    const {YmlStyles} = useTheme<IAppTheme>()

    let [openedResetPassword, setOpenedResetPassword] = useState(false)
    let [sendRequestResetPassword, setSendRequestResetPassword] = useState(false)
    let [openedActivation, setOpenedActivation] = useState(false)
    let [isSubmitting, setIsSubmitting] = useState(false)

    const ctx = useContext(YmlAppContext)!

    const _onOpenRequestActivation = () => {
        setOpenedActivation(true)
    }

    const _onCloseRequestActivation = () => {
        setOpenedActivation(false)
    }

    const _onCloseResetPassword = () => {
        setSendRequestResetPassword(false)
    }

    const _onCloseRequestResetPassword = () => {
        setOpenedResetPassword(false)
    }

    const _onDoneRequestResetPassword = () => {
        setSendRequestResetPassword(true)
        setOpenedResetPassword(false)
    }

    const _onOpenResetPassword = () => {
        setOpenedResetPassword(true)
    }

    const {
        //register,
        handleSubmit,
        control,
        formState: {errors},
    } = useForm<IPasswordAndActivationFormData>({defaultValues: {code: '', password: '', name: ''}});

    const onSubmit = (formData: IPasswordAndActivationFormData) => {
        setIsSubmitting(true)
        const userName = formData.name ? formData.name : ''
        webApi.complexLogIn(
            props.selectedEmail,
            formData.password,
            formData.code ? formData.code : '',
            userName
        ).then((data: IApiComplexLoginResponse | IApiBadResponse) => {
            setIsSubmitting(false)
            if (data.ok===0) {
                ctx.toaster.send(
                    'danger',
                    'Ошибка при авторизации',
                    data.error ?
                        data.error : 'Произошла системная ошибка. Обратитесь в тех.поддержку'
                )
                return
            }
            props.onDone(data.userName, data.authKey);
        })
    }

    const getActivationFormPart = () => {
        if (props.isActivatedUser) {
            return
        }

        return (
            <>
                <Text variant="bodyMedium" style={YmlStyles.successCardText}>
                    Мы отправили на ваш email {props.selectedEmail} код активации
                </Text>
                <Text variant="bodyMedium" style={YmlStyles.successCardText}>
                    Он нужен для подтверждения правильности указанного email
                </Text>
                <Text variant="bodyLarge" style={[YmlStyles.successCardText, {marginTop:10}]}>
                    Введите код в поле ниже:
                </Text>
                <Controller
                    control={control}
                    rules={{
                        required: 'Укажите, пожалуйста, код активации пришедший вам на почту'
                    }}
                    render={({field: {onChange}}) =>
                        <TextInput
                            mode="flat"
                            label="Код активации"
                            error={!!errors?.code}
                            placeholder="123456"
                            onChangeText={onChange}
                            right={<TextInput.Icon icon="lastpass"/>}
                        />
                    }
                    name="code"
                />
                <HelperText type="error" visible={!!errors?.code}>
                    {errors?.code?.message}
                </HelperText>
            </>
        )
    }

    const getPasswordText = () => {
        if (props.isNewUser) {
            return (
                <Text variant="bodyMedium" style={YmlStyles.successCardText}>
                    Укажите пароль, который вы будете использовать для входа
                </Text>
            )
        }

        return (
            <Text variant="bodyMedium" style={YmlStyles.successCardText}>
                Укажите пароль, который вы указали при регистрации
            </Text>
        )
    }

    const getNameFormPart = () => {
        if (!props.isNewUser) {
            return
        }
        return (
            <>
                <Controller
                    control={control}
                    rules={{
                        required : 'Укажите, пожалуйста, Ваше имя'
                    }}
                    render={({field: {onChange}}) =>
                        <TextInput
                            mode="flat"
                            autoComplete="name"
                            label="Ваше имя"
                            onChangeText={onChange}
                        />
                    }
                    name="name"
                />
                <HelperText type="info">
                    при регистрации вы соглашаетесь с условиями пользования и получением сервисных сообщений
                </HelperText>
            </>
        )
    }

    const getBottomRestorePasswordBtn = () => {
        if (props.isNewUser) {
            return
        }
        return (
            <Card.Actions>
                <Button
                    mode='text'
                    onPress={_onOpenResetPassword}
                    style={{marginRight:5}}
                    textColor={YmlStyles.textBtnColor}
                >
                    Забыли пароль?
                </Button>
            </Card.Actions>
        )
    }

    const getBottomActivationBtn = () => {
        if (props.isActivatedUser) {
            return
        }
        return (
            <Card.Actions>
                <Button
                    mode='text'
                    onPress={_onOpenRequestActivation}
                    style={{marginRight:5}}
                    textColor={YmlStyles.textBtnColor}
                >
                    Выслать код активации повторно
                </Button>
            </Card.Actions>
        )
    }

    if (sendRequestResetPassword) {
        return (
            <ResetPassword
                onCloseResetPassword={_onCloseResetPassword}
            />
        )
    }

    if (openedResetPassword) {
        return (
            <RequestResetPassword
                onCloseResetPassword={_onCloseRequestResetPassword}
                onDoneRequestResetPassword={_onDoneRequestResetPassword}
            />
        );
    }

    if (openedActivation) {
        return (
            <RequestActivation
                myEmail={props.selectedEmail}
                onDone={_onCloseRequestActivation}
                onClose={_onCloseRequestActivation}
            />
        )
    }

    return (
        <Card style={YmlStyles.successCard}
              mode="contained">
            <Card.Title
                title="Завершение входа на сервер"
                titleStyle={YmlStyles.successCardTitle}
            />
            <Card.Content>
                {getActivationFormPart()}

                {getPasswordText()}
                <Controller
                    control={control}
                    rules={{
                        required : 'Укажите, пожалуйста, пароль'
                    }}
                    render={({field: {onChange}}) =>
                        <TextInput
                            secureTextEntry
                            mode="flat"
                            label="Пароль"
                            error={!!errors?.password}
                            onChangeText={onChange}
                            autoComplete="password"
                            right={<TextInput.Icon icon="security"/>}
                        />
                    }
                    name="password"
                />
                <HelperText type="error" visible={!!errors?.password}>
                    {errors?.password?.message}
                </HelperText>

                {getNameFormPart()}
            </Card.Content>
            <Card.Actions>
                <Button
                    mode='contained'
                    icon="chevron-left-circle-outline"
                    buttonColor={MD2Colors.grey500}
                    onPress={props.onBack}
                    style={YmlStyles.warningBtn}
                    textColor={YmlStyles.warningBtn.color}
                >
                    Изменить email
                </Button>
                <Button
                    mode='contained'
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    icon="arrow-right-bold-circle"
                    onPress={handleSubmit(onSubmit)}
                    style={YmlStyles.successDarkBtn}
                    textColor={YmlStyles.successDarkBtn.color}
                >
                    Отправить
                </Button>
            </Card.Actions>
            {getBottomActivationBtn()}
            {getBottomRestorePasswordBtn()}
        </Card>
    );
};
