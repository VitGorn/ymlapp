import * as React from 'react'
import { YmlAppContext } from './YmlAppContext'
import { IYmlAppContextData } from '../types'

export default class YmlPureComponent<P = {}, S = {}, SS = any> extends React.PureComponent<P,S,SS> {
    static contextType = YmlAppContext
    declare context: React.ContextType<typeof YmlAppContext>

    public get ctx (): IYmlAppContextData {
        if (this.context === null) {
            throw new Error('initError')
        }

        return this.context
    }
}
