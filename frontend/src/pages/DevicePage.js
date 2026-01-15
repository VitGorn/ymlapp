import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/context/DevicesContext';
import { useTheme } from '@/context/ThemeContext';
import { devicesApi, chartApi, scheduleApi, softwareApi } from '@/lib/api';
import toaster from '@/components/ui/toaster-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Loader2,
  ArrowLeft,
  Edit,
  RefreshCw,
  Wifi,
  WifiOff,
  Thermometer,
  Droplets,
  Calendar,
  BarChart3,
  Settings,
  Power,
  Save,
} from 'lucide-react';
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

// Helper to format time from unix timestamp
function formatTime(timestamp) {
  if (!timestamp) return '-';
  const date = new Date(timestamp * 1000);
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(timestamp) {
  if (!timestamp) return '-';
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('ru-RU');
}

// Parameter display component
function ParamDisplay({ label, value, unit = '', icon: Icon }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <span className="font-medium">{value}{unit}</span>
    </div>
  );
}

// Editable param component
function EditableParam({ label, value, unit, onSave, type = 'number', min, max }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);

  const handleSave = () => {
    onSave(editValue);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex items-center justify-between py-2 border-b border-gray-200">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className="flex items-center gap-2">
          <Input
            type={type}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-20 h-8"
            min={min}
            max={max}
          />
          <span className="text-sm">{unit}</span>
          <Button size="sm" onClick={handleSave}>
            <Save className="h-3 w-3" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="flex items-center justify-between py-2 border-b border-gray-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
      onClick={() => setIsEditing(true)}
    >
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-medium">{value}{unit}</span>
        <Edit className="h-3 w-3 text-muted-foreground" />
      </div>
    </div>
  );
}

export default function DevicePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { savedDevices, saveDevice } = useDevices();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [device, setDevice] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [chartPeriod, setChartPeriod] = useState('day');
  const [chartLoading, setChartLoading] = useState(false);
  const [schedule, setSchedule] = useState(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [nextSoftVersion, setNextSoftVersion] = useState(null);
  const [editNameDialog, setEditNameDialog] = useState(false);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  // Get saved device info (GUID)
  // ЗАКОММЕНТИРОВАНО: проверка привязки - используем временный GUID
  const savedDevice = savedDevices[id];
  // Используем сохраненный GUID или генерируем временный для веб-версии
  const sig = savedDevice?.GUID || `web-${id}-temp`;

  const loadDevice = useCallback(async () => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    // ЗАКОММЕНТИРОВАНО: проверка наличия sig
    // if (!sig) {
    //   setLoading(false);
    //   return;
    // }

    try {
      const result = await devicesApi.getOne(parseInt(id), sig);
      if (result.ok === 0) {
        toaster.danger('Ошибка', result.error || 'Не удалось загрузить устройство');
        return;
      }
      setDevice(result.device);
      
      // Check for software update
      const versionResult = await softwareApi.checkVersion(parseInt(id), sig);
      if (versionResult.ok === 1 && versionResult.version) {
        setNextSoftVersion(versionResult.version);
      }
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось загрузить устройство');
    } finally {
      setLoading(false);
    }
  }, [id, sig, isLoggedIn, navigate]);

  const loadChart = useCallback(async () => {
    if (!device || !sig) return;

    setChartLoading(true);
    try {
      let result;
      switch (device.deviceCode) {
        case 'yml-tr':
          result = await chartApi.getYmlTr(parseInt(id), sig, chartPeriod);
          break;
        case 'STEN3':
          result = await chartApi.getSten3(parseInt(id), sig, chartPeriod);
          break;
        case 'STEN3Heater':
          result = await chartApi.getSten3Heater(parseInt(id), sig, chartPeriod);
          break;
        default:
          return;
      }

      if (result.ok === 1) {
        setChartData(result);
      }
    } catch (error) {
      console.error('Error loading chart:', error);
    } finally {
      setChartLoading(false);
    }
  }, [id, sig, device, chartPeriod]);

  const loadSchedule = useCallback(async () => {
    if (!sig) return;

    setScheduleLoading(true);
    try {
      const result = await scheduleApi.get(parseInt(id), sig);
      if (result.ok === 1) {
        setSchedule(result.schedule);
      }
    } catch (error) {
      console.error('Error loading schedule:', error);
    } finally {
      setScheduleLoading(false);
    }
  }, [id, sig]);

  useEffect(() => {
    loadDevice();
    const interval = setInterval(loadDevice, 15000);
    return () => clearInterval(interval);
  }, [loadDevice]);

  useEffect(() => {
    if (device) {
      loadChart();
    }
  }, [device, chartPeriod, loadChart]);

  const handleSaveParam = async (param, value) => {
    setSaving(true);
    try {
      const result = await devicesApi.saveControlParam(parseInt(id), sig, param, String(value));
      if (result.ok === 1) {
        toaster.success('Сохранено', 'Параметр успешно сохранен');
        loadDevice();
      } else {
        toaster.danger('Ошибка', result.error || 'Не удалось сохранить');
      }
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось сохранить параметр');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveName = async () => {
    if (!newName.trim()) {
      toaster.danger('Ошибка', 'Введите название');
      return;
    }

    setSaving(true);
    try {
      const result = await devicesApi.saveName(parseInt(id), sig, newName);
      if (result.ok === 1) {
        toaster.success('Сохранено', 'Название изменено');
        setEditNameDialog(false);
        loadDevice();
      } else {
        toaster.danger('Ошибка', result.error || 'Не удалось сохранить');
      }
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось сохранить название');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSchedule = async (enabled) => {
    try {
      const result = await scheduleApi.saveUseSchedule(parseInt(id), sig, enabled ? '1' : '0');
      if (result.ok === 1) {
        toaster.success('Сохранено', `Расписание ${enabled ? 'включено' : 'выключено'}`);
        loadDevice();
      } else {
        toaster.danger('Ошибка', result.error || 'Не удалось сохранить');
      }
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось изменить расписание');
    }
  };

  // If device is not saved locally
  if (!savedDevice) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.mainBackground }}>
        <header className="sticky top-0 z-10 border-b" style={{ backgroundColor: colors.mainBackground, borderColor: colors.onBackground }}>
          <div className="container mx-auto px-4 py-3 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/devices')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold" style={{ color: colors.onBackground }}>Устройство</h1>
          </div>
        </header>
        <main className="container mx-auto px-4 py-6">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-lg mb-4">Устройство не привязано</p>
              <p className="text-sm text-muted-foreground mb-4">
                Для управления устройством через веб-интерфейс необходимо сначала привязать его через мобильное приложение.
              </p>
              <Button onClick={() => navigate('/devices')}>Назад к списку</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.mainBackground }}>
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto" style={{ color: colors.services.info2 }} />
          <p className="mt-4" style={{ color: colors.onBackground }}>Загрузка устройства...</p>
        </div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.mainBackground }}>
        <header className="sticky top-0 z-10 border-b" style={{ backgroundColor: colors.mainBackground, borderColor: colors.onBackground }}>
          <div className="container mx-auto px-4 py-3 flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/devices')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold" style={{ color: colors.onBackground }}>Ошибка</h1>
          </div>
        </header>
        <main className="container mx-auto px-4 py-6">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-lg mb-4">Не удалось загрузить устройство</p>
              <Button onClick={() => navigate('/devices')}>Назад к списку</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const isOnline = device.onlineAt && (Date.now() / 1000 - device.onlineAt) < 120;
  const deviceName = device.nameFromUser || device.nameFromDeviceType;
  const params = device.params || {};

  // Get accent color based on device type
  let accentColor;
  switch (device.deviceCode) {
    case 'yml-tr':
      accentColor = colors.devices.purple2;
      break;
    case 'STEN3':
      accentColor = colors.devices.orange2;
      break;
    case 'STEN3Heater':
      accentColor = colors.devices.violet2;
      break;
    default:
      accentColor = colors.devices.green2;
  }

  // Prepare chart data
  const preparedChartData = chartData?.points?.map((point, index) => {
    const dataPoint = { name: point.label };
    point.values?.forEach((v, i) => {
      dataPoint[`value${i}`] = v.y;
    });
    return dataPoint;
  }) || [];

  return (
    <div className="min-h-screen pb-6" style={{ backgroundColor: colors.mainBackground }}>
      {/* Header */}
      <header className="sticky top-0 z-10 border-b" style={{ backgroundColor: accentColor, borderColor: 'transparent' }}>
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/devices')} className="text-white hover:bg-white/20">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-white">{deviceName}</h1>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                {isOnline ? 'Онлайн' : 'Оффлайн'}
                {device.curSoft && <span className="ml-2">v{device.curSoft}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={loadDevice} className="text-white hover:bg-white/20">
              <RefreshCw className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => {
                setNewName(deviceName);
                setEditNameDialog(true);
              }} 
              className="text-white hover:bg-white/20"
            >
              <Edit className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Software update notification */}
      {nextSoftVersion && (
        <div className="container mx-auto px-4 pt-4">
          <Card style={{ backgroundColor: colors.services.success, borderColor: 'transparent' }}>
            <CardContent className="py-3 flex items-center justify-between">
              <div>
                <p className="font-medium" style={{ color: '#0B344E' }}>Доступно обновление прошивки</p>
                <p className="text-sm" style={{ color: '#0B344E' }}>Версия {nextSoftVersion}</p>
              </div>
              <p className="text-sm" style={{ color: '#0B344E' }}>Используйте мобильное приложение</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main content */}
      <main className="container mx-auto px-4 pt-4">
        <Tabs defaultValue="control" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="control" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Управление
            </TabsTrigger>
            <TabsTrigger value="chart" className="flex items-center gap-2" onClick={() => loadChart()}>
              <BarChart3 className="h-4 w-4" />
              Графики
            </TabsTrigger>
            <TabsTrigger value="schedule" className="flex items-center gap-2" onClick={() => loadSchedule()}>
              <Calendar className="h-4 w-4" />
              Расписание
            </TabsTrigger>
          </TabsList>

          {/* Control Tab */}
          <TabsContent value="control" className="space-y-4">
            {/* Status Card */}
            <Card>
              <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
                <CardTitle className="text-white text-sm flex items-center gap-2">
                  <Power className="h-4 w-4" />
                  Статус
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ParamDisplay 
                  label="Состояние" 
                  value={isOnline ? 'Онлайн' : 'Оффлайн'} 
                  icon={isOnline ? Wifi : WifiOff}
                />
                <ParamDisplay label="Последняя активность" value={`${formatDate(device.onlineAt)} ${formatTime(device.onlineAt)}`} />
                {device.curSoft && <ParamDisplay label="Прошивка" value={`v${device.curSoft}`} />}
              </CardContent>
            </Card>

            {/* Temperature Control - for yml-tr and STEN3 */}
            {(device.deviceCode === 'yml-tr' || device.deviceCode === 'STEN3') && (
              <Card>
                <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
                  <CardTitle className="text-white text-sm flex items-center gap-2">
                    <Thermometer className="h-4 w-4" />
                    Температура
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  {params.curTemp && (
                    <ParamDisplay 
                      label="Текущая температура" 
                      value={params.curTemp.value} 
                      unit="°C"
                      icon={Thermometer}
                    />
                  )}
                  {params.curControlTemp && (
                    <EditableParam
                      label="Уставка температуры"
                      value={params.curControlTemp.value}
                      unit="°C"
                      onSave={(value) => handleSaveParam('curControlTemp', value)}
                      min={5}
                      max={40}
                    />
                  )}
                  {params.curHumidity && (
                    <ParamDisplay 
                      label="Влажность" 
                      value={params.curHumidity.value} 
                      unit="%"
                      icon={Droplets}
                    />
                  )}
                </CardContent>
              </Card>
            )}

            {/* Heater Control - for STEN3Heater */}
            {device.deviceCode === 'STEN3Heater' && (
              <Card>
                <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
                  <CardTitle className="text-white text-sm flex items-center gap-2">
                    <Thermometer className="h-4 w-4" />
                    Управление нагревом
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  {params.curTemp && (
                    <ParamDisplay 
                      label="Текущая температура" 
                      value={params.curTemp.value} 
                      unit="°C"
                      icon={Thermometer}
                    />
                  )}
                  {params.curControlTemp2 && (
                    <EditableParam
                      label="Уставка температуры"
                      value={params.curControlTemp2.value}
                      unit="°C"
                      onSave={(value) => handleSaveParam('curControlTemp2', value)}
                      min={5}
                      max={85}
                    />
                  )}
                </CardContent>
              </Card>
            )}

            {/* Sensors */}
            {device.sensors && device.sensors.length > 0 && (
              <Card>
                <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
                  <CardTitle className="text-white text-sm">Датчики</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  {device.sensors.filter(s => s.deleted !== 1).map((sensor) => (
                    <div key={sensor.num} className="py-2 border-b border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">{sensor.name || `Датчик #${sensor.num}`}</span>
                        <span className="font-medium">{sensor.value1}</span>
                      </div>
                      {sensor.buttery && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Батарея: {sensor.buttery}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Chart Tab */}
          <TabsContent value="chart" className="space-y-4">
            <Card>
              <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
                <CardTitle className="text-white text-sm flex items-center justify-between">
                  <span>График температуры</span>
                  <Select value={chartPeriod} onValueChange={setChartPeriod}>
                    <SelectTrigger className="w-32 h-8 bg-white/20 border-0 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="day">День</SelectItem>
                      <SelectItem value="month">Месяц</SelectItem>
                    </SelectContent>
                  </Select>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {chartLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : !chartData?.needChart ? (
                  <p className="text-center py-12 text-muted-foreground">Недостаточно данных для построения графика</p>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={preparedChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="value0" name="Температура" stroke={accentColor} strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="space-y-4">
            <Card>
              <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
                <CardTitle className="text-white text-sm flex items-center justify-between">
                  <span>Расписание</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{device.existSchedule ? 'Вкл.' : 'Выкл.'}</span>
                    <Switch
                      checked={device.existSchedule}
                      onCheckedChange={handleToggleSchedule}
                    />
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {scheduleLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : !schedule ? (
                  <p className="text-center py-12 text-muted-foreground">Расписание не настроено</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr>
                          <th className="p-1 border">День/Час</th>
                          {Array.from({ length: 24 }, (_, i) => (
                            <th key={i} className="p-1 border">{i}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(schedule).map(([day, hours]) => (
                          <tr key={day}>
                            <td className="p-1 border font-medium">
                              {['', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][parseInt(day)] || day}
                            </td>
                            {Array.from({ length: 24 }, (_, hour) => (
                              <td 
                                key={hour} 
                                className="p-1 border text-center"
                                style={{
                                  backgroundColor: hours?.[hour] ? accentColor : 'transparent',
                                  color: hours?.[hour] ? '#fff' : 'inherit'
                                }}
                              >
                                {hours?.[hour] || ''}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="text-xs text-muted-foreground mt-4">
                      Для редактирования расписания используйте мобильное приложение.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Edit Name Dialog */}
      <Dialog open={editNameDialog} onOpenChange={setEditNameDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Изменить название</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="deviceName">Название устройства</Label>
              <Input
                id="deviceName"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Введите название"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditNameDialog(false)}>
              Отмена
            </Button>
            <Button onClick={handleSaveName} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Сохранить'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
