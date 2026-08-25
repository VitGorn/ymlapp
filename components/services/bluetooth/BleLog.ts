//журнал BLE-событий для диагностики: в TestFlight-сборке console.log недоступен,
//поэтому вся хронология работы с устройством копится здесь и доступна на экране /blelog
type TBleLogListener = () => void

class BleLog {

    private static readonly MAX_ENTRIES = 2000

    private entries: string[] = []
    private listeners: Set<TBleLogListener> = new Set()

    public add (tag: string, message: string): void {
        const now = new Date()
        const time = ('0' + now.getHours()).slice(-2) +
            ':' + ('0' + now.getMinutes()).slice(-2) +
            ':' + ('0' + now.getSeconds()).slice(-2) +
            '.' + ('00' + now.getMilliseconds()).slice(-3)

        this.entries.push(time + ' [' + tag + '] ' + message)
        if (this.entries.length > BleLog.MAX_ENTRIES) {
            this.entries.splice(0, this.entries.length - BleLog.MAX_ENTRIES)
        }

        for (const listener of this.listeners) {
            listener()
        }
    }

    public getText (): string {
        return this.entries.join('\n')
    }

    public getCount (): number {
        return this.entries.length
    }

    public clear (): void {
        this.entries = []
        for (const listener of this.listeners) {
            listener()
        }
    }

    public subscribe (listener: TBleLogListener): () => void {
        this.listeners.add(listener)
        return () => {
            this.listeners.delete(listener)
        }
    }
}

export default new BleLog()
