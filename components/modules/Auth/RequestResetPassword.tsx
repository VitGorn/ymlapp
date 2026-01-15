import React, { useCallback, useContext, useEffect, useState } from 'react'
import {
    Button,
    Card,
    HelperText, Text,
    TextInput, useTheme,
} from 'react-native-paper'
import {useForm} from 'react-hook-form';

import {
    IApiBadResponse,
    IApiGoodResponse,
    TCbVoid,
} from '@/components/types';
import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { View } from 'react-native'

interface IProps {
    onCloseResetPassword: TCbVoid,
    onDoneRequestResetPassword: TCbVoid,
}

interface IRequestResetPasswordFormData {
    email: string
}

export default function RequestResetPassword(props: IProps) {
    const ctx = useContext(YmlAppContext)!

    let [isSubmitting, setIsSubmitting] = useState<boolean>(false)
    const {YmlStyles} = useTheme<IAppTheme>()

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<IRequestResetPasswordFormData>();

    const afterSendRequest = (data: IApiGoodResponse | IApiBadResponse) => {
        setIsSubmitting(false)
        if(data.ok===0) {
            ctx.toaster.send(
                'danger',
                'Ошибка при восстановлении пароля',
                data.error ? data.error : 'Произошла системная ошибка. Обратитесь в тех.подержку'
            )
            return;
        }
        ctx.toaster.send(
            'success',
            'Код для сброса пароля отправлен на ваш email',
            'Если письма нет в почте, посмотрите в папке спам'
        )
        props.onDoneRequestResetPassword()
    }

    useEffect(() => {
        register('email', {
            required : 'Укажите, пожалуйста, Ваш email'
        });
    }, [register]);

    const onSubmit = useCallback((formData: IRequestResetPasswordFormData) => {
        setIsSubmitting(true)
        ctx.webApi.requestPasswordReset(formData.email).then(afterSendRequest)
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
            <Card.Content>
                <TextInput
                    mode="flat"
                    label="Ваш email"
                    error={!!errors?.email}
                    autoComplete="email"
                    placeholder="my@email.ru"
                    onChangeText={onChangeField('email')}
                    right={<TextInput.Icon icon="email" />}
                    style={{marginTop: 30}}
                />
                <HelperText type="info" style={YmlStyles.card.success.text}>
                    На почту придет код для восстановления пароля
                </HelperText>
                <HelperText type="error" visible={!!errors?.email}>
                    {errors?.email?.message}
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
                    Отправить
                </Button>
            </Card.Actions>
            <Card.Actions>
                <Button
                    mode='text'
                    icon="arrow-left-bold-circle"
                    onPress={props.onCloseResetPassword}
                    textColor={YmlStyles.textBtnColor}
                >
                    Вернуться
                </Button>
            </Card.Actions>
        </Card>
    );
}
