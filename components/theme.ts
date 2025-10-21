import { configureFonts, MD2Colors, MD3DarkTheme, MD3LightTheme } from 'react-native-paper'
import { Dimensions, StyleSheet } from 'react-native'
import { MD3Typescale } from 'react-native-paper/src/types'

function vw(percentageWidth) {
    return Dimensions.get('window').width * (percentageWidth / 100);
}

function vh(percentageHeight) {
    return Dimensions.get('window').height * (percentageHeight / 100);
}

//цвета https://www.figma.com/design/wadNYMGlslpAliYc1PNvJg/%D0%9C%D0%B0%D0%BA%D0%B5%D1%82%D1%8B-%D0%B4%D0%BB%D1%8F-%D0%BF%D1%80%D0%B8%D0%BB%D0%BE%D0%B6%D0%B5%D0%BD%D0%B8%D1%8F-YML?node-id=1-1531&node-type=frame&t=WTSM52aBeHFYCPMx-0
const themeV2Colors = {
    light: {
        services: {
            success: '#9EE9C7',
            danger: '#E99EA1',
            warning: '#F4DB93',
            info: '#9ED3E9',
            success2: '#22AF6F',
            danger2: '#CC5155',
            warning2: '#D7A925',
            info2: '#348FB7',
        },
        devices: {
            purple: '#EABAE5',
            violet: '#C09EE9',
            orange: '#F6C6A3',
            green: '#92CEC5',
            purple2: '#C058B7',
            violet2: '#9358DA',
            orange2: '#EE8C45',
            green2: '#24A19C',
        }
    },
    dark: {
        services: {
            success: '#6BDFAA',
            danger: '#E38286',
            warning: '#F1D074',
            info: '#82C6E3',
            success2: '#097544',
            danger2: '#A4191F',
            warning2: '#99740A',
            info2: '#0C4E6A',
        },
        devices: {
            purple: '#E49BDD',
            violet: '#AE82E3',
            orange: '#F0AA77',
            green: '#6EC0B5',
            purple2: '#85137B',
            violet2: '#501A8F',
            orange2: '#B95105',
            green2: '#03605C',
        }
    },
    other: {
        light: '#F6F5F5',
        dark: '#0B344E',
    }
}

const myLightColors = {
    "primary": "rgba(43, 48, 57, 0.5)",
    "onPrimary": "rgb(255, 255, 255)",
    "primaryContainer": "rgb(68, 71, 78)",
    "onPrimaryContainer": "rgb(65, 0, 0)",
    "secondary": "#58B3DA",
    "onSecondary": "#9ED3E9",
    "secondaryContainer": "#58B3DA",
    "onSecondaryContainer": "#247CA1",
    "tertiary": "rgb(24, 108, 50)",
    "onTertiary": "rgb(255, 255, 255)",
    "tertiaryContainer": "rgb(162, 246, 171)",
    "onTertiaryContainer": "rgb(0, 33, 9)",
    "error": "rgb(186, 26, 26)",
    "onError": "rgb(255, 255, 255)",
    "errorContainer": "rgb(255, 218, 214)",
    "onErrorContainer": "rgb(65, 0, 2)",
    "background": "rgb(255, 255, 255)",
    "onBackground": "rgb(32, 26, 25)",
    "surface": "rgb(255, 251, 255)",
    "onSurface": "rgb(32, 26, 25)",
    "surfaceVariant": "#ffffff",
    "onSurfaceVariant": "rgb(68, 71, 78)",//rgba(32, 26, 25, 1)
    "outline": "rgb(189,189,189)",
    "outlineVariant": "rgb(216, 194, 190)",
    "shadow": "rgb(0, 0, 0)",
    "scrim": "rgb(0, 0, 0)",
    "inverseSurface": "rgb(54, 47, 46)",
    "inverseOnSurface": "rgb(251, 238, 236)",
    "inversePrimary": "rgb(255, 255, 255)",
    "elevation": {
        "level0": "rgba(0, 0, 0, 0.25)",
        "level1": "rgb(238, 246, 246)",
        "level2": "rgb(230, 241, 242)",
        "level3": "rgb(223, 237, 238)",
        "level4": "rgb(220, 235, 237)",
        "level5": "rgb(215, 232, 234)"
    },
    "surfaceDisabled": "rgba(32, 26, 25, 0.12)",
    "onSurfaceDisabled": "rgba(32, 26, 25, 0.38)",
    "backdrop": "rgba(59, 45, 43, 0.4)",
    "success": '#9EE9C7',
    "successText": '#0B344E',
    "successBorder": 'transparent',
    "successDark": themeV2Colors.light.services.success2,
    "successDarkText": '#F6F5F5',
    "successDarkBorder": 'transparent',
    "danger": '#E99EA1',
    "dangerText":  themeV2Colors.light.services.danger2,
    "dangerBorder": '#E99EA1',
    "primary2": '#9ED3E9',
    "primary2Text": '#58B3DA',
    "primary2Border": '#9ED3E9',
    "warning": '#F4DB93',
    "warningText": themeV2Colors.light.services.warning2,
    "warningBorder": '#F4DB93',
    "info": '#9ED3E9',
    "infoText": themeV2Colors.light.services.info2,
    "infoBorder": '#9ED3E9',
    "light": 'rgba(248,249,250,1)',
    "lightText": '#000',
    "lightBorder": '#dee2e6',
    "mainBackground": '#ffffff',

    "ymlTrCard": '#EABAE5',
    "sten3Card": '#F6C6A3',
    "sten3HeaterCard": '#C09EE9',
}
const myDarkColors = {
    'primary': '#FFFFFF',
    'onPrimary': 'rgba(43, 48, 57, 0.5)',
    'primaryContainer': 'rgb(68, 71, 78)',
    'onPrimaryContainer': '#FFFFFF',
    'secondary': '#82C6E3',
    'onSecondary': '#58B3DA',
    'secondaryContainer': '#247CA1',
    'onSecondaryContainer': '#82C6E3',
    'tertiary': 'rgb(135, 217, 146)',
    'onTertiary': 'rgb(0, 57, 20)',
    'tertiaryContainer': 'rgb(0, 83, 33)',
    'onTertiaryContainer': 'rgb(162, 246, 172)',
    'error': 'rgb(255,79,79)',
    'onError': 'rgb(105, 0, 5)',
    'errorContainer': 'rgb(147, 0, 10)',
    'onErrorContainer': 'rgb(255, 180, 171)',
    'background': 'rgb(26, 27, 30)',
    'onBackground': 'rgb(227, 226, 230)',
    'surface': 'rgb(26, 27, 30)',
    'onSurface': 'rgb(5,5,5)',
    'surfaceVariant': 'rgb(68, 71, 78)',
    'onSurfaceVariant': 'rgb(236,236,236)',
    'outline': 'rgb(142, 144, 153)',
    'outlineVariant': 'rgb(68, 71, 78)',
    'shadow': 'rgb(0, 0, 0)',
    'scrim': 'rgb(0, 0, 0)',
    'inverseSurface': 'rgb(227, 226, 230)',
    'inverseOnSurface': 'rgb(47, 48, 51)',
    'inversePrimary': 'rgb(0, 93, 183)',
    'elevation': {
        'level0': "rgba(0, 0, 0, 0.25)",
        'level1': 'rgb(33, 36, 41)',
        'level2': 'rgb(37, 41, 48)',
        'level3': 'rgb(42, 46, 55)',
        'level4': 'rgb(43, 48, 57)',
        'level5': 'rgb(46, 51, 62)',
    },
    'surfaceDisabled': 'rgba(43, 48, 57, 0.5)',
    'onSurfaceDisabled': 'rgba(46, 51, 62, 0.5)',
    'backdrop': 'rgba(45, 48, 56, 0.4)',
    "success": '#6EC0B5',
    "successText": themeV2Colors.dark.services.success2,
    "successBorder": 'transparent',
    "successDark": '#24A19C',
    "successDarkText": '#6EC0B5',
    "successDarkBorder": 'transparent',
    "danger": '#E38286',
    "dangerText":  themeV2Colors.light.services.danger2,
    "dangerBorder": 'transparent',
    "primary2": '#9ED3E9',
    "primary2Text": '#247CA1',
    "primary2Border": 'transparent',
    "warning": '#F1D074',
    "warningText": themeV2Colors.dark.services.warning2,
    "warningBorder": 'transparent',
    "info": '#9ED3E9',
    "infoText":  themeV2Colors.light.services.info2,
    "infoBorder": 'transparent',
    "light": '#e9ecef',
    "lightText": '#6c757d',
    "lightBorder": 'transparent',
    "mainBackground": '#0B344E',

    "ymlTrCard": '#E49BDD',
    "sten3Card": '#F0AA77',
    "sten3HeaterCard": '#AE82E3'
}

export type TAppThemeColors = typeof myDarkColors
export type TAppThemeColorsV2 = typeof themeV2Colors.light

// https://getbootstrap.com/docs/5.3/customize/color/
function getYmlStyles(startColors: TAppThemeColors, colorScheme: 'light' | 'dark') {

    const cardStyles = {
        width: vw(100) - 20,
        borderWidth: 1,
        marginLeft: 10,
        marginRight: 10,
        marginTop: 10,
    }

    const cardTitleStyles = {
    }

    const cardTitleTextStyles = {
        textTransform: 'uppercase',
        fontWeight: '500',
        fontFamily: "Montserrat-Medium",
    }

    const themeV2CurrentColor = themeV2Colors[colorScheme]


    return {
        smallContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            marginTop: 100,
        },
        mainContainer: {
            flex: 1,
            justifyContent: 'flex-start',
            alignItems: 'center',
            backgroundColor: startColors.mainBackground,
            margin: 0,
            padding: 0,
            paddingBottom: 15,
        },

        // services: {
        //     success: '#9EE9C7',
        //     danger: '#E99EA1',
        //     warning: '#F4DB93',
        //     info: '#9ED3E9',
        //     success2: '#22AF6F',
        //     danger2: '#CC5155',
        //     warning2: '#D7A925',
        //     info2: '#348FB7',
        // },

        //success
        successCard: {
            ...cardStyles,
            backgroundColor: themeV2CurrentColor.services.success,
            color: startColors.successText,
            borderColor: startColors.successBorder,
        },
        successCardText: {
            color: themeV2Colors.other.dark,
        },
        successCardTitle: {
            backgroundColor: themeV2CurrentColor.services.success2,
            ...cardTitleStyles,
        },
        successCardTitleText: {
            ...cardTitleTextStyles,
            color: themeV2Colors.other.light,
        },

        //warning
        warningCard: {
            ...cardStyles,
            backgroundColor: themeV2CurrentColor.services.warning,
            borderColor: themeV2CurrentColor.services.warning,
            color: themeV2Colors.other.light,
        },
        warningCardText: {
            color: themeV2Colors.other.dark,
        },
        warningCardTitle: {
            ...cardTitleStyles,
            backgroundColor: themeV2CurrentColor.services.warning2,
        },
        warningCardTitleText: {
            ...cardTitleTextStyles,
            color: themeV2Colors.other.light,
        },

        //info
        infoCard: {
            ...cardStyles,
            backgroundColor: themeV2CurrentColor.services.info,
            color: startColors.infoText,
            borderColor: themeV2CurrentColor.services.info,
        },
        infoCardText: {
            color: startColors.infoText,
        },
        infoCardTitle: {
            ...cardTitleStyles,
            backgroundColor: themeV2CurrentColor.services.info2,
        },
        infoCardTitleText: {
            ...cardTitleTextStyles,
            color: themeV2Colors.other.light,
        },

        //YML-TR
        ymlTrCard2: {
            card: {
                ...cardStyles,
                backgroundColor: themeV2CurrentColor.devices.purple,
                color: themeV2Colors.other.dark,
                borderColor: 'transparent',
                marginBottom: 10,
            },
            text: {
                color: themeV2Colors.other.light
            },
            bodyText: {
                color: themeV2Colors.other.dark
            },
            titleText: {
                color: themeV2Colors.other.light,
                fontWeight: '500',
                fontFamily: "Montserrat-Medium",
            },
            title: {
                backgroundColor: themeV2CurrentColor.devices.purple2,
            },
            content: {
                //TODO shadow

            },
            subTitle: {
                marginTop: 10,
                fontSize: 18,
                lineHeight: 24,
                color: themeV2CurrentColor.devices.purple2,
                borderBottomColor: themeV2CurrentColor.devices.purple2,
                borderBottomWidth: 1,
            },
            actions: {
                backgroundColor: themeV2CurrentColor.devices.purple2,
                padding: 8
            },

            //more...
            subHead: {
                fontSize: 18,
                lineHeight: 24,
                borderBottomColor: themeV2CurrentColor.devices.purple2,
                borderBottomWidth: 1,
                paddingBottom: 2,
                color: themeV2CurrentColor.devices.purple2,
            },
            button: {
                borderColor: themeV2CurrentColor.devices.purple2,
                width: 100,
                color:  themeV2CurrentColor.devices.purple2,
            }
        },

        //STEN3 themeV2Colors.devices.orange themeV2Colors.devices.orange2
        //
        sten3Card: {
            card: {
                ...cardStyles,
                backgroundColor: themeV2CurrentColor.devices.orange,
                color: themeV2Colors.other.dark,
                borderColor: 'transparent',
                marginBottom: 10,
            },
            text: {
                color: themeV2Colors.other.light
            },
            bodyText: {
                color: themeV2Colors.other.dark
            },
            titleText: {
                color: themeV2Colors.other.light,
                fontWeight: '500',
                fontFamily: "Montserrat-Medium",
            },
            title: {
                backgroundColor: themeV2CurrentColor.devices.orange2,
            },
            content: {
                //TODO shadow

            },
            subTitle: {
                marginTop: 10,
                fontSize: 18,
                lineHeight: 24,
                color: themeV2CurrentColor.devices.orange2,
                borderBottomColor: themeV2CurrentColor.devices.orange2,
                borderBottomWidth: 1,
            },
            actions: {
                backgroundColor: themeV2CurrentColor.devices.orange2,
                padding: 8
            },
            //more...
            subHead: {
                fontSize: 18,
                lineHeight: 24,
                borderBottomColor: themeV2CurrentColor.devices.orange2,
                borderBottomWidth: 1,
                paddingBottom: 2,
                color: themeV2CurrentColor.devices.orange2,
            },
            button: {
                borderColor: themeV2CurrentColor.devices.orange2,
                width: 90,
                color:  themeV2CurrentColor.devices.orange2,
            }
        },
        sten3HeaterCard: {
            card: {
                ...cardStyles,
                backgroundColor: themeV2Colors[colorScheme].devices.violet,
                color: themeV2Colors.other.dark,
                borderColor: 'transparent',
                marginBottom: 10,
            },
            text: {
                color: themeV2Colors.other.light
            },
            bodyText: {
                color: themeV2Colors.other.dark
            },
            titleText: {
                color: themeV2Colors.other.light,
                fontWeight: '500',
                fontFamily: "Montserrat-Medium",
            },
            title: {
                backgroundColor: themeV2Colors.light.devices.violet2,
            },
            content: {
                //TODO shadow

            },
            subTitle: {
                marginTop: 10,
                fontSize: 18,
                lineHeight: 24,
                color: themeV2Colors.dark.devices.violet2,
                borderBottomColor: themeV2Colors.dark.devices.violet2,
                borderBottomWidth: 1,
            },
            actions: {
                backgroundColor: themeV2Colors.light.devices.violet2,
                padding: 8
            },
            //more...
            subHead: {
                fontSize: 18,
                lineHeight: 24,
                borderBottomColor: themeV2Colors.dark.devices.violet2,
                borderBottomWidth: 1,
                paddingBottom: 2,
                color: themeV2Colors.dark.devices.violet2,
            },
            button: {
                borderColor: themeV2Colors.dark.devices.violet2,
                width: 90,
                color:  themeV2Colors.dark.devices.violet2,
            }
        },
        settingsCard: {
            ...cardStyles,
            backgroundColor: '#58DA9F',
            color: '#ffffff',
            borderColor: '#24A168',
        },
        settingsCardText: {
            color: '#ffffff',
        },
        settingsCardTitle: {
            color: '#ffffff',
            fontWeight: '500',
            fontFamily: "Montserrat-Medium",
        },
        deviceValueContainer50: {
            padding: 8,
            width: '50%',
            alignItems: 'flex-start',
            justifyContent: 'center',
        },
        whiteCard: {
            ...cardStyles,
            backgroundColor: startColors.light,
            color: startColors.lightText,
            borderColor: startColors.lightBorder,
        },
        whiteCardText: {
            color: startColors.lightText,
        },
        whiteCardTitle: {
            color: startColors.lightText,
            fontWeight: '500',
            fontFamily: "Montserrat-Medium",
        },


        successBtn: {
            backgroundColor: themeV2CurrentColor.services.success2,
            borderColor: themeV2CurrentColor.services.success2,
            color: themeV2Colors.other.light,
        },
        infoBtn: {
            backgroundColor: themeV2CurrentColor.services.info2,
            borderColor: themeV2CurrentColor.services.info2,
            color: themeV2Colors.other.light,
        },
        warningBtn: {
            backgroundColor: themeV2CurrentColor.services.warning2,
            borderColor: themeV2CurrentColor.services.warning2,
            color: themeV2Colors.other.light,
        },
        dangerBtn: {
            backgroundColor: themeV2CurrentColor.services.danger2,
            borderColor: themeV2CurrentColor.services.danger2,
            color: themeV2Colors.other.light,
        },
        cancelBtn: {
            backgroundColor: 'transparent',
            borderColor: themeV2Colors.other.dark,
            color: themeV2Colors.other.dark,
        },
        textBtnColor: '#0B344E',
        appBar: {
            width:'100%',
            backgroundColor: startColors.background,
            color: startColors.onBackground,
            borderBottomWidth: 1,
            borderBottomColor: startColors.onBackground,
        },

        loaderContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            height:'100%'
        },
        loaderText: {
            color: MD2Colors.red800,
            marginTop:30
        },
        goToUpdateSoftFAB: {
            position: 'absolute',
            backgroundColor: MD2Colors.green700,
            margin: 16,
            right: 0,
            bottom: 0,
        },

        updateSoftModal:{
            backgroundColor: MD2Colors.yellow600,
            padding: 30,
        },
        rowContainer: {
            flexDirection: 'row',
        },
        isOnContainer: {
            flexDirection: 'row',
        },
        onlineBadgeGreen: {
            marginRight: 5,
            marginBottom: 5,
            borderWidth: 1,
            backgroundColor: themeV2Colors[colorScheme].services.success,
            color: themeV2Colors.other.light,
            borderColor: themeV2Colors[colorScheme].services.success2,
        },
        onlineBadgeRed: {
            marginRight: 5,
            marginBottom: 5,
            borderWidth: 1,
            backgroundColor: themeV2Colors[colorScheme].services.danger,
            color: themeV2Colors.other.light,
            borderColor: themeV2Colors[colorScheme].services.danger2,
        },
        rightText: {
            marginLeft: 'auto',
            marginBottom: 5,
            marginTop: 5
        },
        subHeadInCard: {
            borderBottomColor: MD2Colors.grey500,
            borderBottomWidth: 1,
            paddingBottom: 2,
            color: startColors.lightText
        },
        modalStyle: {
            backgroundColor: 'white',
            padding: 20
        },
        tenBadgeGreen: {
            marginRight: 5,
            marginBottom: 5,
            borderWidth: 1,
            backgroundColor: themeV2Colors[colorScheme].services.success,
            color: themeV2Colors.other.light,
            borderColor: themeV2Colors[colorScheme].services.success2,
        },
        tenBadgeRed: {
            marginRight: 5,
            marginBottom: 5,
            borderWidth: 1,
            backgroundColor: themeV2Colors[colorScheme].services.danger,
            color: themeV2Colors.other.light,
            borderColor: themeV2Colors[colorScheme].services.danger2,
        },

        //logo
        contentLogoWrap: {
            flex: 1,
            alignItems:'flex-start',
            justifyContent: 'flex-start',
            marginTop: 50,
        },
        contentLogoImg: {width: 120, height: 50, marginLeft: 20}
    }
}

type TMD3Theme = typeof MD3LightTheme
export interface IAppTheme extends TMD3Theme{
    colors: TAppThemeColors,
    colorsV2: TAppThemeColorsV2,
    fonts: MD3Typescale,
    //TODO как то заменить y на более подробное описание
    YmlStyles: any,
}

export function getTheme(colorScheme: 'light' | 'dark'): IAppTheme {
    let startTheme = MD3LightTheme
    let startColors = myLightColors
    if (colorScheme === 'dark') {
        startTheme = MD3DarkTheme
        startColors = myDarkColors
    }
    const startColorsV2 = themeV2Colors[colorScheme]

    const fontConfig = {
        config: {
            "displaySmall": {
                "fontFamily": "Montserrat-Regular",
            },
            "displayMedium": {
                "fontFamily": "Montserrat-Regular",
            },
            "displayLarge": {
                "fontFamily": "Montserrat-Regular",
            },
            "headlineSmall": {
                "fontFamily": "Montserrat-Regular",
            },
            "headlineMedium": {
                "fontFamily": "Montserrat-Regular",
            },
            "headlineLarge": {
                "fontFamily": "Montserrat-Regular",
            },
            "titleSmall": {
                "fontFamily": "Montserrat-Medium",
            },
            "titleMedium": {
                "fontFamily": "Montserrat-Medium",
            },
            "titleLarge": {
                "fontFamily": "Montserrat-Medium",
            },
            "labelSmall": {
                "fontFamily": "Montserrat-Medium",
            },
            "labelMedium": {
                "fontFamily": "Montserrat-Medium",
            },
            "labelLarge": {
                "fontFamily": "Montserrat-Medium",
            },
            "bodySmall": {
                "fontFamily": "Montserrat-Regular",
            },
            "bodyMedium": {
                "fontFamily": "Montserrat-Regular",
            },
            "bodyLarge": {
                "fontFamily": "Montserrat-Regular",
            },
        },
        isV3: true
    }

    return {
        ...startTheme,
        // Specify custom property
        roundness: 0,
        // Specify custom property in nested object
        colors: startColors,
        colorsV2: startColorsV2,
        fonts: configureFonts(fontConfig) as MD3Typescale,
        YmlStyles: getYmlStyles(startColors, colorScheme)
    };
}
