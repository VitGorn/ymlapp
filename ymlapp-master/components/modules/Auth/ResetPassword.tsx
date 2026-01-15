import React, { useCallback, useContext, useEffect, useState } from 'react'
import {
    Button,
    Card,
    HelperText,
    Text,
    TextInput,
    useTheme,
} from 'react-native-paper'
import {useForm} from 'react-hook-form';


import {
    TCbVoid,
    IApiBadResponse,
    IApiGoodResponse,
} from '@/components/types';
import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { View } from 'react-native'

interface IProps {
    onCloseResetPassword: TCbVoid
}

interface IResetPasswordFormData {
    code: string
    password: string
}

export default function ResetPassword(props: IProps) {
    const {YmlStyles} = useTheme<IAppTheme>()

    let [isSubmitting, setIsSubmitting] = useState(false)
    let [useSecureField, setUseSecureField] = useState<boolean>(true)

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<IResetPasswordFormData>();

    const ctx = useContext(YmlAppContext)!

    useEffect(() => {
        register('code', {
            required : 'Укажите, пожалуйста, код'
        });
        register('password', {
            required : 'Укажите, пожалуйста, пароль'
        });
    }, [register]);

    const onSubmit = useCallback((formData: IResetPasswordFormData) => {
        setIsSubmitting(true)
        ctx.webApi.passwordReset(
            formData.code,
            formData.password
        ).then((data: IApiBadResponse | IApiGoodResponse) => {
            setIsSubmitting(false)
            if(data.ok === 0) {
                ctx.toaster.send(
                    'danger',
                    data.error ?
                        data.error : 'Произошла системная ошибка. Обратитесь в тех.поддержку'
                )
                return;
            }
            ctx.toaster.send(
                'success',
                'Успешно',
                'Новый пароль сохранен. Выполните, пожалуйста, вход'
            )
            props.onCloseResetPassword()
        })
    }, []);
    const onChangeField = useCallback(
        (name: any) => (text: string) => {
            setValue(name, text);
        },
        []
    );

    return (
        <Card style={YmlStyles.card.success.body} mode="contained">
            <Card.Title
                titleStyle={YmlStyles.card.success.titleText}
                style={YmlStyles.card.success.title}
                titleVariant="titleLarge"
                title="Восстановление пароля"
            />
            <Card.Content style={{paddingTop: 30}}>
                <TextInput
                    mode="flat"
                    label="Код сброса пароля"
                    error={!!errors?.code}
                    placeholder="123456"
                    onChangeText={onChangeField('code')}
                    right={<TextInput.Icon icon="lastpass" />}
                />
                <HelperText type="error" visible={!!errors?.code}>
                    {errors?.code?.message}
                </HelperText>

                <TextInput
                    secureTextEntry={useSecureField}
                    mode="flat"
                    label="Новый пароль"
                    error={!!errors?.password}
                    onChangeText={onChangeField('password')}
                    autoComplete="new-password"
                    right={<TextInput.Icon
                        icon={useSecureField ? "eye" : "eye-off"}
                        onPress={() => {
                            setUseSecureField(!useSecureField)
                        }}
                    />}
                />
                <HelperText type="error" visible={!!errors?.password}>
                    {errors?.password?.message}
                </HelperText>

            </Card.Content>
            <Card.Actions>
                <Button
                    mode='contained'
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    icon="arrow-right-bold-circle"
                    onPress={handleSubmit(onSubmit)}
                    style={YmlStyles.successBtn}
                    textColor={YmlStyles.successBtn.color}
                >
                    Сохранить пароль
                </Button>
            </Card.Actions>
            <Card.Actions>
                <Button
                    mode='text'
                    icon="arrow-left-bold-circle"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    onPress={props.onCloseResetPassword}
                    textColor={YmlStyles.textBtnColor}
                >
                    Вернуться
                </Button>
            </Card.Actions>
        </Card>
    );
}
