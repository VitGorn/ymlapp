import React, { useContext, useState } from 'react'
import { useForm, Controller } from 'react-hook-form';
import {
    TextInput,
    Button,
    Card,
    HelperText,
    Text,
    useTheme,
} from 'react-native-paper';

//yml-c
import {
    IApiBadResponse,
    IApiCheckEmailResponse,
} from '@/components/types';
import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'
import { View } from 'react-native'

interface IProps {
    title?: string,
    onDone: (isActivatedUser: boolean, isNew: boolean, email: string) => void,
}

interface ICheckEmailFormData {
    email: string
}

export default function CheckEmailForm(props: IProps) {

    const {YmlStyles} = useTheme<IAppTheme>()
    let [isSubmitting, setIsSubmitting] = useState(false)

    const {
        control,
        handleSubmit,
        formState: {errors},
    } = useForm<ICheckEmailFormData>({defaultValues: {email: ''}});

    const ctx = useContext(YmlAppContext)
    if (ctx === null) {
        return null
    }


    const onSubmit = (formData: ICheckEmailFormData) => {
        setIsSubmitting(true)
        ctx.webApi.checkEmail(formData.email.toLowerCase())
            .then((data: IApiCheckEmailResponse | IApiBadResponse) => {
                setIsSubmitting(false)
                if (data.ok === 0) {
                    ctx.toaster.send(
                        'danger',
                        'Ошибка при проверке email адреса',
                        data.error ?
                            data.error : 'Произошла системная ошибка. Обратитесь в тех.поддержку'
                    )
                    return
                }
                props.onDone(
                    data.isActivatedUser,
                    data.isNew,
                    formData.email.toLowerCase()
                )
            })
    }

    return (
        <Card style={YmlStyles.card.success.body} mode="contained">
            <Card.Title
                titleStyle={YmlStyles.card.success.titleText}
                style={YmlStyles.card.success.title}
                titleVariant="titleLarge"
                title={props.title ? props.title : "Укажите свой email"}
            />
            <Card.Content>
                <Text variant="bodyLarge" style={{...YmlStyles.card.success.text, paddingTop: 30, paddingBottom: 30}}>
                    Email используется для авторизованного доступа к управлению
                </Text>
                <Controller
                    control={control}
                    rules={{
                        required : 'Укажите, пожалуйста, email',
                        pattern : {
                            value: /\S+@\S+\.\S+/,
                            message: "Указан email неправильного формата"
                        },
                    }}
                    render={({field: {value, onChange }}) =>
                        <TextInput
                            mode="flat"
                            label="Email"
                            placeholder="my@mail.ru"
                            autoComplete="email"
                            keyboardType="email-address"
                            textContentType="emailAddress"
                            right={<TextInput.Icon icon="email-outline" />}
                            value={value}
                            onChangeText={onChange}
                            error={!!errors?.email}
                        />
                    }
                    name="email"
                />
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
        </Card>
    );
};
