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
import WebApi from "@/components/services/WebApi";
import {
    IApiBadResponse,
    IApiCheckEmailResponse,
    TCbToast,
} from '@/components/types';
import { IAppTheme } from '@/components/theme'
import { YmlAppContext } from '@/components/context/YmlAppContext'

interface IProps {
    title?: string,
    onDone: (isActivatedUser: boolean, isNew: boolean, email: string) => void,
}

interface ICheckEmailFormData {
    email: string
}

export default function CheckEmailForm(props: IProps) {

    const webApi = new WebApi();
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
        webApi.checkEmail(formData.email.toLowerCase())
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
        <Card style={YmlStyles.successCard}
              mode="contained">
            <Card.Title
                title={props.title ? props.title : "Укажите свой email"}
                titleStyle={YmlStyles.successCardTitle}
            />
            <Card.Content>
                <Text variant="bodyLarge" style={YmlStyles.successCardText}>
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
                            right={<TextInput.Icon icon="email" />}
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
                    style={YmlStyles.successDarkBtn}
                    textColor={YmlStyles.successDarkBtn.color}
                >
                    Отправить
                </Button>
            </Card.Actions>
        </Card>
    );
};
