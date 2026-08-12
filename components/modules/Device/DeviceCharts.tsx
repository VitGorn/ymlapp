import React, { useContext, useEffect, useState } from 'react'
import { Card, Text, useTheme } from 'react-native-paper'
import { View, Dimensions, StyleSheet } from 'react-native'
import { LineChart } from 'react-native-gifted-charts'

// yml-c components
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

interface IProps {
    id: number
    guid: string
    device: IClientDevice | null
}

type TApiPoint = { x: number; y: number }

// Точка в формате gifted-charts
type TGiftedPoint = { value: number; label?: string }

// Внутреннее описание одной линии (эквивалент LineDataset)
type TChartDataset = {
    label: string
    color: string
    data: TGiftedPoint[]
}

type TGraphLegend = { label: string; color: string }

const chartPeriods: IDropdownItem<'day' | 'month'>[] = [
    { value: 'day', name: 'День' },
    { value: 'month', name: 'Месяц' },
]

const roleNames = SensorHelper.getYmlTrRoles()
let timeZoneOffset = 0

const graphColors = [
    '#097544', '#A4191F', '#99740A', '#0C4E6A', '#22AF6F', '#CC5155', '#D7A925', '#348FB7',
    '#85137B', '#501A8F', '#B95105', '#03605C', '#C058B7', '#9358DA', '#EE8C45', '#24A19C',
    '#6BDFAA', '#E38286', '#F1D074', '#82C6E3', '#E49BDD', '#AE82E3', '#F0AA77', '#6EC0B5',
    '#9EE9C7', '#E99EA1', '#F4DB93', '#9ED3E9', '#EABAE5', '#C09EE9', '#F6C6A3', '#92CEC5',
    '#F6F5F5', '#0B344E',
]

// Форматирование метки оси X (заменяет valueFormatterPattern из charts-wrapper)
const formatTimestamp = (ts: number, period: 'day' | 'month'): string => {
    const d = new Date(ts + timeZoneOffset)
    const pad = (n: number) => n.toString().padStart(2, '0')
    if (period === 'day') {
        return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
    }
    return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`
}

export default function DeviceCharts(props: IProps) {
    const ctx = useContext(YmlAppContext)!
    const { YmlStyles } = useTheme<IAppTheme>()

    const [period, setPeriod] = useState<'day' | 'month'>('day')
    const [needChart, setNeedChart] = useState<boolean>(false)
    const [datasets, setDatasets] = useState<TChartDataset[]>([])
    const [legends, setLegends] = useState<TGraphLegend[]>([])
    const [deniedGraph, setDeniedGraph] = useState<{ [name: string]: boolean }>({})
    const [chartBox, setChartBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 })
    const [plotSize, setPlotSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 })

    const onChangePeriod = (p: 'day' | 'month') => setPeriod(p)

    const updateChartData = async () => {
        let response: IApiDeviceChartResponse | IApiBadResponse
        if (
            props.device?.deviceCode === 'yml-tr' ||
            props.device?.deviceCode === 'yml-tr-c'
        ) {
            response = await ctx.webApi.getChartForYmlTr(props.id, props.guid, period)
        } else if (props.device?.deviceCode === 'yml-ot') {
            response = await ctx.webApi.getChartForYmlOt(props.id, props.guid, period)
        } else if (props.device?.deviceCode === 'yml-uh') {
            response = await ctx.webApi.getChartForYmlUh(props.id, props.guid, period)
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

        setNeedChart(response.needChart)

        const newDatasets: TChartDataset[] = []
        const newLegends: TGraphLegend[] = []
        let colorIdx = 0

        const mapValues = (values: TApiPoint[]): TGiftedPoint[] =>
            values.map(v => ({
                value: v.y,
                label: formatTimestamp(v.x, period),
            }))

        const currentSensor = props.device.params.currentSensor?.value

        response.points.forEach((chart: IApiOneDeviceChart) => {
            if (
                (currentSensor === 'water' && chart.label === 'Контролируемая температура воды') ||
                (currentSensor === 'air' && chart.label === 'Контролируемая температура воздуха')
            ) {
                const color = graphColors[colorIdx++ % graphColors.length]
                newDatasets.push({
                    label: chart.label,
                    color,
                    data: mapValues(chart.values as TApiPoint[]),
                })
                newLegends.push({ label: chart.label, color })
            }
        })

        Object.keys(response.sensorsChart).forEach((sensorNum: string) => {
            Object.keys(response.sensorsChart[parseInt(sensorNum)]).forEach(valueNum => {
                let graphName = 'Датчик №' + sensorNum

                const currentRole = props.device?.sensors[parseInt(sensorNum)]?.role
                if (currentRole && roleNames[currentRole]) {
                    graphName = roleNames[currentRole]
                }

                if (parseInt(valueNum) === 2) {
                    graphName += ', заряд'
                } else {
                    graphName += ', показание #' + valueNum
                }

                const color = graphColors[colorIdx++ % graphColors.length]
                newLegends.push({ label: graphName, color })

                newDatasets.push({
                    label: graphName,
                    color,
                    data: mapValues(
                        response.sensorsChart[parseInt(sensorNum)][parseInt(valueNum)] as TApiPoint[],
                    ),
                })
            })
        })

        setDatasets(newDatasets)
        setLegends(newLegends)
    }

    useEffect(() => {
        updateChartData()
    }, [period])

    // load timezone offset
    useEffect(() => {
        const localStorage = new YmlLocalStorage()
        localStorage.getTimeZoneOffset().then((offset: number) => {
            timeZoneOffset = offset
        })
    }, [])

    const clickLegend = (name: string) => {
        //setDeniedGraph(prev => ({ ...prev, [name]: !prev[name] }))
    }

    const renderLegends = () => {
        if (!needChart || datasets.length === 0) return null

        return (
            <View style={styles.legendContainer}>
                {legends.map((legend, key) => {
                    const color = deniedGraph[legend.label] ? '#CCCCCC' : legend.color
                    return (
                        <Text
                            key={'legend-' + key}
                            onPress={() => clickLegend(legend.label)}
                            style={[styles.legendItem, { color }]}
                        >
                            {legend.label}
                        </Text>
                    )
                })}
            </View>
        )
    }

// внутренний overhead LineChart-а сверх height + xAxisLabelsHeight
// (верхний зазор над максимальным значением + отступы датапоинтов)
    const CHART_INTERNAL_OVERHEAD = 30
    const X_AXIS_LABELS_HEIGHT = 56  // достаточно для повернутого "HH:MM"
    const LABEL_CELL_WIDTH = 44

    const renderChart = () => {
        if (!needChart || datasets.length === 0) {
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

        const visible = datasets.filter(d => !deniedGraph[d.label])
        if (visible.length === 0) return null
        if (plotSize.w === 0 || plotSize.h === 0) return null // ждём измерения

        const allY = visible.flatMap(d => d.data.map(p => p.value))
        const maxValue = allY.length ? Math.max(...allY) : undefined
        const minValue = allY.length ? Math.min(...allY) : undefined

        // Реальная высота plot-area внутри LineChart
        const chartHeight = Math.max(
            160,
            plotSize.h - X_AXIS_LABELS_HEIGHT - CHART_INTERNAL_OVERHEAD,
        )
        const chartWidth = plotSize.w

        const maxPoints = Math.max(...visible.map(d => d.data.length), 1)
        const labelStep = Math.max(1, Math.ceil(maxPoints / 6))

        // spacing >= ширины ячейки метки, иначе "HH:MM" режется до "HH"
        const spacing = Math.max(LABEL_CELL_WIDTH, chartWidth / Math.max(maxPoints, 1))

        const dataSet = visible.map(d => ({
            data: d.data.map((p, i) => ({
                value: p.value,
                label: i % labelStep === 0 ? p.label : '',
            })),
            color: d.color,
            dataPointsColor: d.color,
            thickness: 4,
        }))

        return (
            <LineChart
                dataSet={dataSet}
                width={chartWidth}
                height={chartHeight}
                curved
                isAnimated
                animationDuration={600}
                thickness={4}
                initialSpacing={10}
                spacing={spacing}
                maxValue={maxValue}
                mostNegativeValue={minValue}
                noOfSections={5}
                yAxisTextStyle={ { color: '#333', fontSize: 12 } }
                xAxisLabelTextStyle={ {
                    color: '#333',
                    fontSize: 11,
                    width: LABEL_CELL_WIDTH,   // <-- фикс для "HH:MM"
                    textAlign: 'center',
                } }
                rotateLabel
                xAxisLabelsHeight={X_AXIS_LABELS_HEIGHT}
                yAxisLabelWidth={48}
                hideRules={false}
                rulesColor="#EEE"
            />
        )
    }

    return (
        <View style={styles.root}>
            <View style={styles.selectContainer}>
                <Select
                    label={'Рассматриваемый период'}
                    value={period}
                    icon={'earth'}
                    error={false}
                    options={chartPeriods}
                    onChange={onChangePeriod}
                />
            </View>

            <View
                style={styles.chartWrapper}
                onLayout={e => {
                    const { width, height } = e.nativeEvent.layout
                    // защита от лишних ре-рендеров
                    if (
                        Math.abs(width - plotSize.w) > 1 ||
                        Math.abs(height - plotSize.h) > 1
                    ) {
                        setPlotSize({ w: width, h: height })
                    }
                }}
            >
                {renderChart()}
            </View>

            {renderLegends()}
        </View>
    )
    return (
        <>
            <View style={styles.selectContainer}>
                <Select
                    label={'Рассматриваемый период'}
                    value={period}
                    icon={'earth'}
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

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    selectContainer: {
        padding: 10,
        width: '100%',
    },
    chartWrapper: {
        flex: 1,
        backgroundColor: '#ffffff',
        width: '100%',
        paddingHorizontal: 10,
        overflow: 'hidden',
    },
    legendContainer: {
        paddingHorizontal: 10,
        paddingTop: 8,
        paddingBottom: 8,
    },
    legendItem: {
        fontSize: 13,
        lineHeight: 22,
    },
})