import { MessageOptions, MessageType, showMessage } from 'react-native-flash-message'

export default class ToasterService {

    send (
        type: MessageType,
        title: string,
        text?: string,
        autoHide?: boolean,
    ) {
        console.log('toast', type, title, text)
        const msgOptions: MessageOptions = {
            message: title,
            description: text,
            type: type,
            duration: 3500,
            //renderFlashMessageIcon - можно использовать для рендера
            autoHide: autoHide ? autoHide : true,
        }
        showMessage(msgOptions)
    }
}
