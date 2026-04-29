import React, { useContext, useEffect, useState } from 'react'
import {
    Card,
    Text,
    useTheme,
} from 'react-native-paper'
import { View, processColor, Dimensions, DimensionValue } from 'react-native'
import { LineChart, LineData, LineDataset } from 'react-native-charts-wrapper'

//yml-c components
import {
    IApiBadResponse,
    IApiDeviceChartResponse,
    IApiOneDeviceChart,
    IClientDevice,
    IDropdownItem,
} from '@/components/types'
import { IAppTheme } from '@/components/theme'
import Select from '@/components/modules/Common/Select'
import YmlLocalStorage from '@/components/services/YmlLocalStorage'
import SensorHelper from '@/components/services/sensors/SensorHelper'
import { YmlAppContext } from '@/components/context/YmlAppContext'
//import { ProcessedColorValue } from 'react-native/Libraries/StyleSheet/processColor'

interface IProps {
    id: number,
    guid: string,
    device: IClientDevice | null
}

const chartPeriods: IDropdownItem<'day' | 'month'>[] = [
    {value:'day', name: 'День'},
    {value:'month', name: 'Месяц'}
]

const roleNames = SensorHelper.getYmlTrRoles()
let timeZoneOffset = 0

type TGraphLegend = {label: string, color: string}
let LEGENDS: TGraphLegend[] = []
const graphColors = [
    '#097544',
    '#A4191F',
    '#99740A',
    '#0C4E6A',
    '#22AF6F',
    '#CC5155',
    '#D7A925',
    '#348FB7',
    '#85137B',
    '#501A8F',
    '#B95105',
    '#03605C',
    '#C058B7',
    '#9358DA',
    '#EE8C45',
    '#24A19C',
    '#6BDFAA',
    '#E38286',
    '#F1D074',
    '#82C6E3',
    '#E49BDD',
    '#AE82E3',
    '#F0AA77',
    '#6EC0B5',
    '#9EE9C7',
    '#E99EA1',
    '#F4DB93',
    '#9ED3E9',
    '#EABAE5',
    '#C09EE9',
    '#F6C6A3',
    '#92CEC5',
    '#F6F5F5',
    '#0B344E',
]
let graphColorsCounter = 0

export default function DeviceCharts(props: IProps)  {
    const ctx = useContext(YmlAppContext)!
    const {YmlStyles} = useTheme<IAppTheme>()

    const [period, setPeriod] = useState<'day' | 'month'>('day')
    const [needChart, setNeedChart] = useState<boolean>(false)
    const [chartData, setChartData] = useState<null | LineData>(null)
    const [deniedGraph, setDeniedGraph] = useState<{[name in string]: boolean}>({})

    const onChangePeriod = (period: 'day' | 'month') => {
        setPeriod(period)
    }

    const updateChartData = async () => {
        let response: IApiDeviceChartResponse | IApiBadResponse
        if(props.device?.deviceCode === 'yml-tr' || props.device?.deviceCode === 'yml-tr-c'
            || props.device?.deviceCode === 'yml-uh') {
            response = await ctx.webApi.getChartForYmlTr(props.id, props.guid, period)
        } else if (props.device?.deviceCode === 'STEN3') {
            response = await ctx.webApi.getChartForSten3(props.id, props.guid, period)
        } else if (props.device?.deviceCode === 'STEN3Heater') {
            response = await ctx.webApi.getChartForSten3Heater(props.id, props.guid, period)
        } else {
            ctx.toaster.send('danger', 'Попытка построить графики для неизвестного устройства')
            return
        }

        if (response.ok === 0) {
            ctx.toaster.send('danger', 'Ошибка при запросе данных', response.error)
            return
        }

        LEGENDS = []

        setNeedChart(response.needChart)

        const newChartData: LineData = {
            dataSets:[]
        }

        graphColorsCounter = 0

        let currentSensor = props.device.params.currentSensor?.value
        response.points.forEach((chart: IApiOneDeviceChart)=> {
            if ((currentSensor === 'water' && chart.label === 'Контролируемая температура воды')
            || (currentSensor === 'air' && chart.label === 'Контролируемая температура воздуха')){

                let currentColor = graphColors[graphColorsCounter]
                graphColorsCounter++
                let currentProcessColor = processColor(currentColor)

                newChartData.dataSets!.push({
                    label: chart.label,
                    config: {
                        color: currentProcessColor,
                        circleColor: currentProcessColor,
                        lineWidth: 4,
                    },
                    values: chart.values
                })

                LEGENDS.push({
                    label: chart.label,
                    color: currentColor
                })
            }
        })

        Object.keys(response.sensorsChart).forEach((sensorNum: string) => {
            Object.keys(response.sensorsChart[parseInt(sensorNum)]).forEach((valueNum) => {
                let graphName = "Датчик №" + sensorNum

                //определить роль и поменять название
                const currentRole = props.device?.sensors[parseInt(sensorNum)]?.role
                if (currentRole && roleNames[currentRole]) {
                    graphName = roleNames[currentRole]
                }

                if (parseInt(valueNum) === 2) {
                    graphName += ", заряд"
                } else {
                    graphName += ", показание #" + valueNum
                }

                let currentColor = graphColors[graphColorsCounter]
                graphColorsCounter++
                let currentProcessColor = processColor(currentColor)

                LEGENDS.push({
                    label: graphName,
                    color: currentColor
                })

                //roleNames
                newChartData.dataSets!.push({
                    label: graphName,
                    config: {
                        color: currentProcessColor,
                        circleColor: currentProcessColor,
                        lineWidth: 4,
                    },
                    values: response.sensorsChart[parseInt(sensorNum)][parseInt(valueNum)]
                })
            })
        })

        setChartData(newChartData)
    }

    useEffect(() => {
        updateChartData()
    }, [period])

    //load timezone offset
    useEffect(() => {
        const localStorage = new YmlLocalStorage()
        localStorage.getTimeZoneOffset().then((offset: number) => {
            timeZoneOffset = offset
        })
        LEGENDS = []
    }, [])


    const valueFormatterPattern = period === 'day' ? 'HH:mm' : 'dd.MM.yyyy'

    const chartStyle = {
        backgroundColor: '#ffffff',
        height: Dimensions.get('window').height - 150 - LEGENDS.length * 20,
        width: '100%' as DimensionValue,
        padding: 10,
    }

    const clickLegend = (name: string) => {
        let newDeniedGraph = {... deniedGraph}
        newDeniedGraph[name] = !newDeniedGraph[name]
        setDeniedGraph(newDeniedGraph)
    }

    const renderLegends = () => {
        if (!needChart || chartData === null) {
            return null
        }

        return (
            <View>
                {LEGENDS.map((legend: TGraphLegend, key) => {

                    let currentLegendStyle = {color: legend.color}
                    if (deniedGraph[legend.label]) {
                        currentLegendStyle.color = '#CCCCCC';
                    }

                    return <Text
                        key={'legend-' + key}
                        onPress={() => { clickLegend(legend.label)}}
                        style={currentLegendStyle}
                    >{legend.label}</Text>
                })}
            </View>
        )
    }

    const renderChart = () => {
        if (!needChart || chartData === null) {
            return (
                <Card style={YmlStyles.card.info.body} mode="contained">
                    <Card.Title
                        title="Недостаточно данных "
                        style={YmlStyles.card.info.title}
                        titleStyle={YmlStyles.card.info.titleText}
                    />
                    <Card.Content>
                        <Text>Для построения графиков</Text>
                    </Card.Content>
                </Card>
            )
        }

        const clearChartData: LineData = {
            dataSets:[]
        }

        chartData.dataSets?.forEach((data: LineDataset) => {
            if (deniedGraph[data.label!]) {
                return
            }
            clearChartData.dataSets!.push(data) //timeZoneOffset
        })

        return (
            <View style={chartStyle}>
                <LineChart
                    style={{flex: 1}}
                    data={clearChartData}
                    chartDescription={{text:''}}
                    xAxis={{
                        drawGridLines: false,
                        valueFormatter: 'date',
                        valueFormatterPattern: valueFormatterPattern,
                        since: 0,
                        timeUnit: 'MILLISECONDS',
                        position: 'BOTTOM',
                        labelRotationAngle: 90,
                    }}
                    // legend={{wordWrapEnabled: true, formToTextSpace: 10, xEntrySpace: 100}}
                    legend={{enabled: false}}
                />
            </View>
        )
    }

    return (
        <>
            <View style={{padding: 10, width: '100%'}}>
                <Select
                    label={"Рассматриваемый период"}
                    value={period}
                    icon={"earth"}
                    error={false}
                    options={chartPeriods}
                    onChange={onChangePeriod}
                />
            </View>
            {renderChart()}
            {renderLegends()}
        </>
    )
}
