import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/context/DevicesContext';
import { useTheme } from '@/context/ThemeContext';
import { chartApi } from '@/lib/api';
import toaster from '@/components/ui/toaster-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, ArrowLeft } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const graphColors = [
  '#097544', '#A4191F', '#99740A', '#0C4E6A', '#22AF6F', '#CC5155',
  '#D7A925', '#348FB7', '#85137B', '#501A8F', '#B95105', '#03605C',
  '#C058B7', '#9358DA', '#EE8C45', '#24A19C', '#6BDFAA', '#E38286',
];

export default function DeviceChartsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { getCachedDevice } = useDevices();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [device, setDevice] = useState(null);
  const [period, setPeriod] = useState('day');
  const [chartData, setChartData] = useState([]);
  const [legends, setLegends] = useState([]);
  const [needChart, setNeedChart] = useState(false);

  // Load device from cache
  useEffect(() => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    const cachedDevice = getCachedDevice(parseInt(id));
    if (cachedDevice) {
      setDevice(cachedDevice);
    } else {
      toaster.warning('Данные не загружены', 'Загрузите список устройств');
      navigate('/devices');
    }
  }, [id, isLoggedIn, navigate, getCachedDevice]);

  // Load chart data
  useEffect(() => {
    if (!device) return;

    const loadChart = async () => {
      setLoading(true);
      try {
        let result;
        // Note: For full functionality need GUID from Bluetooth pairing
        // Using placeholder GUID for demo
        const sig = `web-${id}-temp`;
        
        switch (device.deviceCode) {
          case 'yml-tr':
            result = await chartApi.getYmlTr(parseInt(id), sig, period);
            break;
          case 'STEN3':
            result = await chartApi.getSten3(parseInt(id), sig, period);
            break;
          case 'STEN3Heater':
            result = await chartApi.getSten3Heater(parseInt(id), sig, period);
            break;
          default:
            setLoading(false);
            return;
        }

        if (result.ok === 0) {
          toaster.danger('Ошибка', result.error || 'Не удалось загрузить график');
          setNeedChart(false);
          setLoading(false);
          return;
        }

        setNeedChart(result.needChart);
        
        if (result.needChart && result.points) {
          // Process chart data
          const newLegends = [];
          let colorIndex = 0;
          
          // Create data points
          const dataMap = new Map();
          
          result.points.forEach((chart) => {
            const color = graphColors[colorIndex % graphColors.length];
            colorIndex++;
            newLegends.push({ label: chart.label, color });
            
            chart.values.forEach((point) => {
              const time = new Date(point.x).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
              if (!dataMap.has(time)) {
                dataMap.set(time, { time });
              }
              dataMap.get(time)[chart.label] = point.y;
            });
          });
          
          setLegends(newLegends);
          setChartData(Array.from(dataMap.values()));
        }
      } catch (error) {
        console.error('Chart error:', error);
        toaster.danger('Ошибка', 'Не удалось загрузить график');
      } finally {
        setLoading(false);
      }
    };

    loadChart();
  }, [device, period, id]);

  // Get accent color based on device type
  let accentColor = colors.devices.purple2;
  if (device?.deviceCode === 'STEN3') accentColor = colors.devices.orange2;
  if (device?.deviceCode === 'STEN3Heater') accentColor = colors.devices.violet2;

  const deviceName = device?.nameFromUser || device?.nameFromDeviceType || 'Устройство';

  return (
    <div className="min-h-screen pb-6" style={{ backgroundColor: colors.mainBackground }}>
      {/* Header */}
      <header className="sticky top-0 z-10" style={{ backgroundColor: accentColor }}>
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(`/device/${id}`)} className="text-white hover:bg-white/20 rounded-none">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-white">История температур</h1>
              <p className="text-white/80 text-sm">{deviceName}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 pt-4">
        {/* Period selector */}
        <Card className="mb-4 rounded-none">
          <CardContent className="py-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Период:</span>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-32 rounded-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">День</SelectItem>
                  <SelectItem value="month">Месяц</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Chart */}
        <Card className="rounded-none">
          <CardHeader className="py-3 rounded-none" style={{ backgroundColor: accentColor }}>
            <CardTitle className="text-white text-sm">График температуры</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-12 w-12 animate-spin" style={{ color: accentColor }} />
              </div>
            ) : !needChart ? (
              <Card className="rounded-none" style={{ backgroundColor: colors.services.info }}>
                <CardHeader className="py-3 rounded-none" style={{ backgroundColor: colors.services.info2 }}>
                  <CardTitle className="text-white text-sm">Недостаточно данных</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p>Для построения графиков недостаточно данных.</p>
                  <p className="text-sm text-muted-foreground mt-2">Для получения данных требуется привязка устройства через мобильное приложение.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Legend />
                      {legends.map((legend, index) => (
                        <Line
                          key={legend.label}
                          type="monotone"
                          dataKey={legend.label}
                          stroke={legend.color}
                          strokeWidth={2}
                          dot={false}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                {/* Legends */}
                <div className="mt-4 space-y-1">
                  {legends.map((legend) => (
                    <div key={legend.label} className="flex items-center gap-2 text-sm">
                      <div className="w-4 h-4" style={{ backgroundColor: legend.color }} />
                      <span>{legend.label}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
