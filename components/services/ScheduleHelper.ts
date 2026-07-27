import { TDeviceSchedule, TScheduleSelectedItems, TSelectedScheduleItem }
    from '@/components/types'

const TEMP_COLORS_DEFAULT = '#86B300'//hsl(75deg 100% 35%)
const TEMP_COLORS: [number, number, string][] = [
    [-1,7,'#00B3B3'],//'hsl(180deg 100% 35%)'
    [7,10,'#00B386'],//'hsl(165deg 100% 35%)'
    [10,15,'#00B359'],//hsl(150deg 100% 35%)
    [15,18,'#00B33C'],//hsl(140deg 100% 35%)
    [18,22,'#00B300'],//hsl(120deg 100% 35%)
    [22,25,'#1EB300'],//hsl(110deg 100% 35%)
    [25,28,'#77B300'],//hsl(80deg 100% 35%)
    [28,30,'#95B300'],//hsl(70deg 100% 35%)
    [30,100,'#B39500'],//hsl(50deg 100% 35%)
]

const DAY_NAMES = [ 'пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']

export default class ScheduleHelper {

    private readonly hours: number []
    private readonly days: number []

    public constructor () {
        this.days = ScheduleHelper.createArray(7)
        this.hours = ScheduleHelper.createArray(24)
    }

    public selectColorForTemp (temp: number): string {
        let colorStyle = TEMP_COLORS_DEFAULT
        for (let i = 1; i < TEMP_COLORS.length; i++) {
            const interval: [number, number, string] = TEMP_COLORS[i]
            if (temp > interval[0] && temp <= interval[1]) {
                colorStyle = interval[2]
                break
            }
        }

        return colorStyle
    }

    public selectInterval (
        selected: TScheduleSelectedItems,
        item1: TSelectedScheduleItem,
        item2: TSelectedScheduleItem,
    ): TScheduleSelectedItems {
        const dayStart = Math.min(item1.day, item2.day)
        const dayEnd = Math.max(item1.day, item2.day)

        const hourStart = Math.min(item1.hour, item2.hour)
        const hourEnd = Math.max(item1.hour, item2.hour)

        this.getDays().forEach((cDays: number) => {
            if (cDays < dayStart || cDays > dayEnd) {
                return
            }

            this.getHours().forEach((cHour: number) => {
                if (cHour < hourStart || cHour > hourEnd) {
                    return
                }

                if (!selected[cDays]) {
                    selected[cDays] = {}
                }

                selected[cDays][cHour] = true
            })
        })

        return selected
    }

    public getDefaultSchedule (defaultTemp: number): TDeviceSchedule {
        const listHours = this.getHours()
        const listDays = this.getDays()

        // Массив, а не объект: расписание уходит в API через JSON.stringify,
        // и сервер ждёт именно массив массивов.
        const scheduleDefault: number[][] = []
        listDays.forEach((cDays: number) => {
            scheduleDefault.push([])
            listHours.forEach(() => {
                scheduleDefault[cDays].push(defaultTemp)
            })
        })
        return scheduleDefault
    }

    public getHours (): number[] {
        return this.hours
    }

    public getDays (): number[] {
        return this.days
    }

    public static getDayName (day: number): string {
        return DAY_NAMES[day] ?? day.toString()
    }

    private static createArray (num: number): number[] {
        return Array.from({ length: num }, (x, i) => i)
    }

    public padHour (hour: number): string {
        return hour > 9 ? hour.toString() : '0' + hour
    }

}
