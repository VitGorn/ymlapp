import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/context/DevicesContext';
import { useTheme } from '@/context/ThemeContext';
import { devicesApi } from '@/lib/api';
import toaster from '@/components/ui/toaster-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Loader2,
  ArrowLeft,
  Edit,
  RefreshCw,
  Wifi,
  WifiOff,
  Thermometer,
  Droplets,
  Settings,
  Power,
  Save,
  Flame,
  Cpu,
  Clock,
  Battery,
} from 'lucide-react';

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

// Get sensor value by role
function getSensorValue(sensors, role) {
  if (!sensors) return null;
  const sensor = sensors.find(s => s.role === role && s.deleted !== 1);
  return sensor ? parseFloat(sensor.value1) : null;
}

// Parameter display component
function ParamDisplay({ label, value, unit = '', icon: Icon }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-5 w-5 text-muted-foreground" />}
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <span className="font-bold text-lg">{value}{unit}</span>
    </div>
  );
}

// Temperature control component with slider
function TemperatureControl({ label, value, min, max, onSave, accentColor }) {
  const [tempValue, setTempValue] = useState(parseFloat(value) || min);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    onSave(tempValue);
    setIsEditing(false);
  };

  return (
    <Card className="mb-4">
      <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
        <CardTitle className="text-white text-sm flex items-center gap-2">
          <Thermometer className="h-4 w-4" />
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="text-center mb-4">
          <span className="text-4xl font-bold">{tempValue}</span>
          <span className="text-2xl ml-1">°С</span>
        </div>
        
        {isEditing ? (
          <div className="space-y-4">
            <Slider
              value={[tempValue]}
              onValueChange={([val]) => setTempValue(val)}
              min={min}
              max={max}
              step={1}
              className="my-4"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{min}°С</span>
              <span>{max}°С</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setIsEditing(false)}>
                Отмена
              </Button>
              <Button className="flex-1" onClick={handleSave} style={{ backgroundColor: accentColor }}>
                <Save className="h-4 w-4 mr-2" />
                Сохранить
              </Button>
            </div>
          </div>
        ) : (
          <Button 
            variant="outline" 
            className="w-full" 
            onClick={() => setIsEditing(true)}
          >
            <Edit className="h-4 w-4 mr-2" />
            Изменить уставку
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

// Sensor card component
function SensorCard({ sensor, accentColor }) {
  return (
    <Card className="mb-2">
      <CardContent className="py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Thermometer className="h-4 w-4" style={{ color: accentColor }} />
            <div>
              <div className="font-medium">{sensor.name || `Датчик #${sensor.num}`}</div>
              <div className="text-xs text-muted-foreground">
                {sensor.role === 'water1' && 'Теплоноситель'}
                {sensor.role === 'air1' && 'Воздух'}
                {sensor.role === 'floor1' && 'Теплый пол'}
                {!['water1', 'air1', 'floor1'].includes(sensor.role) && sensor.role}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{sensor.value1}</div>
            {sensor.buttery && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Battery className="h-3 w-3" />
                {sensor.buttery}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// TEN (heating element) status component
function TensStatus({ activeTens, colors }) {
  const tens = (activeTens || '0,0,0').split(',');
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium">ТЭНы:</span>
      <div className="flex gap-1">
        {tens.map((state, i) => (
          <Badge 
            key={i} 
            className="w-8 h-8 flex items-center justify-center text-sm font-bold"
            style={{ 
              backgroundColor: state === '1' ? '#22c55e' : '#ef4444',
              color: '#fff'
            }}
          >
            {i + 1}
          </Badge>
        ))}
      </div>
    </div>
  );
}

export default function DevicePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { getCachedDevice, cacheDeviceData } = useDevices();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [device, setDevice] = useState(null);
  const [editNameDialog, setEditNameDialog] = useState(false);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);
  const [isOnline, setIsOnline] = useState(false);

  // Load device from cache or redirect
  useEffect(() => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    const cachedDevice = getCachedDevice(parseInt(id));
    if (cachedDevice) {
      // Use functional updates to avoid lint warnings
      const updateState = () => {
        setDevice(cachedDevice);
        const nowSec = Math.floor(Date.now() / 1000);
        setIsOnline(cachedDevice.onlineAt && (nowSec - cachedDevice.onlineAt) < 150);
        setLoading(false);
      };
      updateState();
    } else {
      // No cached data - redirect to devices list to load data
      toaster.warning('Данные не загружены', 'Загрузите список устройств');
      navigate('/devices');
    }
  }, [id, isLoggedIn, navigate, getCachedDevice]);

  // Update online status periodically
  useEffect(() => {
    if (!device) return;
    const interval = setInterval(() => {
      const nowSec = Math.floor(Date.now() / 1000);
      setIsOnline(device.onlineAt && (nowSec - device.onlineAt) < 150);
    }, 30000);
    return () => clearInterval(interval);
  }, [device]);

  const handleRefresh = () => {
    // Redirect to devices to reload data
    navigate('/devices');
    toaster.info('Обновление', 'Загрузка актуальных данных...');
  };

  const handleSaveParam = async (param, value) => {
    // Note: Without real GUID, we can only show UI but API calls won't work
    toaster.warning('Веб-версия', 'Для изменения параметров используйте мобильное приложение');
  };

  const handleSaveName = async () => {
    toaster.warning('Веб-версия', 'Для изменения названия используйте мобильное приложение');
    setEditNameDialog(false);
  };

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
              <p className="text-lg mb-4">Устройство не найдено</p>
              <Button onClick={() => navigate('/devices')}>Назад к списку</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const deviceName = device.nameFromUser || device.nameFromDeviceType;
  const params = device.params || {};
  const sensors = (device.sensors || []).filter(s => s.deleted !== 1);

  // Get accent color based on device type
  let accentColor, DeviceIcon;
  switch (device.deviceCode) {
    case 'yml-tr':
      accentColor = colors.devices.purple2;
      DeviceIcon = Thermometer;
      break;
    case 'STEN3':
      accentColor = colors.devices.orange2;
      DeviceIcon = Cpu;
      break;
    case 'STEN3Heater':
      accentColor = colors.devices.violet2;
      DeviceIcon = Flame;
      break;
    default:
      accentColor = colors.devices.green2;
      DeviceIcon = Settings;
  }

  // Get current temperatures
  const curWaterTemp = getSensorValue(sensors, 'water1');
  const curAirTemp = getSensorValue(sensors, 'air1');

  return (
    <div className="min-h-screen pb-6" style={{ backgroundColor: colors.mainBackground }}>
      {/* Header */}
      <header className="sticky top-0 z-10" style={{ backgroundColor: accentColor }}>
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/devices')} className="text-white hover:bg-white/20">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <DeviceIcon className="h-5 w-5 text-white" />
                <h1 className="text-xl font-semibold text-white">{deviceName}</h1>
              </div>
              <div className="flex items-center gap-3 text-white/80 text-sm mt-1">
                <div className="flex items-center gap-1">
                  {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                  <Badge variant={isOnline ? "success" : "destructive"} className="text-xs px-2">
                    {isOnline ? '+' : '-'}
                  </Badge>
                </div>
                {device.curSoft && <span>v{device.curSoft}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleRefresh} className="text-white hover:bg-white/20">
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

      {/* Main content */}
      <main className="container mx-auto px-4 pt-4">
        {/* Status Card */}
        <Card className="mb-4">
          <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
            <CardTitle className="text-white text-sm flex items-center gap-2">
              <Power className="h-4 w-4" />
              Статус устройства
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <ParamDisplay 
              label="Состояние" 
              value={isOnline ? 'Онлайн' : 'Оффлайн'} 
              icon={isOnline ? Wifi : WifiOff}
            />
            <ParamDisplay 
              label="Последняя активность" 
              value={`${formatDate(device.onlineAt)} ${formatTime(device.onlineAt)}`}
              icon={Clock}
            />
            {device.curSoft && (
              <ParamDisplay label="Прошивка" value={`v${device.curSoft}`} icon={Settings} />
            )}
            
            {/* Device-specific status */}
            {device.deviceCode === 'yml-tr' && params.boilerContactOn && (
              <ParamDisplay 
                label="Нагрев" 
                value={params.boilerContactOn.value ? 'Включен' : 'Выключен'} 
                icon={Flame}
              />
            )}
            {device.deviceCode === 'STEN3' && params.isOn && (
              <ParamDisplay 
                label="Котел" 
                value={params.isOn.value === '1' ? 'Включен' : 'Выключен'} 
                icon={Flame}
              />
            )}
          </CardContent>
        </Card>

        {/* Temperature Display */}
        <Card className="mb-4">
          <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
            <CardTitle className="text-white text-sm flex items-center gap-2">
              <Thermometer className="h-4 w-4" />
              Температура
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-2 gap-4">
              {curAirTemp !== null && (
                <div className="text-center p-4 rounded-lg" style={{ backgroundColor: colors.devices.purple + '40' }}>
                  <div className="text-xs text-muted-foreground mb-1">Воздух</div>
                  <div className="text-3xl font-bold">{curAirTemp.toFixed(1)}</div>
                  <div className="text-lg">°С</div>
                </div>
              )}
              {curWaterTemp !== null && (
                <div className="text-center p-4 rounded-lg" style={{ backgroundColor: colors.devices.orange + '40' }}>
                  <div className="text-xs text-muted-foreground mb-1">Теплоноситель</div>
                  <div className="text-3xl font-bold">{curWaterTemp.toFixed(1)}</div>
                  <div className="text-lg">°С</div>
                </div>
              )}
            </div>

            {/* Control temperature */}
            <div className="mt-4 pt-4 border-t">
              <div className="text-sm font-medium mb-2">Уставка регулировки</div>
              {device.deviceCode === 'yml-tr' && (
                <div className="grid grid-cols-2 gap-4">
                  {params.curControlTemp && (
                    <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                      <div className="text-xs text-muted-foreground">Воздух</div>
                      <div className="text-2xl font-bold">{params.curControlTemp.value} °С</div>
                    </div>
                  )}
                  {params.curControlTemp2 && (
                    <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                      <div className="text-xs text-muted-foreground">Теплоноситель</div>
                      <div className="text-2xl font-bold">{params.curControlTemp2.value} °С</div>
                    </div>
                  )}
                </div>
              )}
              {device.deviceCode === 'STEN3' && (
                <div className="grid grid-cols-2 gap-4">
                  {params.airCtrlTemp && (
                    <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                      <div className="text-xs text-muted-foreground">Воздух</div>
                      <div className="text-2xl font-bold">{params.airCtrlTemp.value} °С</div>
                    </div>
                  )}
                  {params.waterCtrlTemp && (
                    <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                      <div className="text-xs text-muted-foreground">Теплоноситель</div>
                      <div className="text-2xl font-bold">{params.waterCtrlTemp.value} °С</div>
                    </div>
                  )}
                </div>
              )}
              {device.deviceCode === 'STEN3Heater' && params.workTemp && (
                <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <div className="text-xs text-muted-foreground">Рабочая температура</div>
                  <div className="text-2xl font-bold">{params.workTemp.value} °С</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* TENs status for STEN3 devices */}
        {(device.deviceCode === 'STEN3' || device.deviceCode === 'STEN3Heater') && params.activeTens && (
          <Card className="mb-4">
            <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <Flame className="h-4 w-4" />
                Нагревательные элементы
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <TensStatus activeTens={params.activeTens.value} colors={colors} />
              
              {/* Work/Wait time for STEN3Heater */}
              {device.deviceCode === 'STEN3Heater' && (
                <div className="mt-4 pt-4 border-t grid grid-cols-2 gap-4">
                  {params.currentWorkTime && (
                    <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                      <div className="text-xs text-muted-foreground">Время работы</div>
                      <div className="text-xl font-bold">
                        {Math.floor(parseInt(params.currentWorkTime.value) / 3600)}:
                        {String(Math.floor((parseInt(params.currentWorkTime.value) % 3600) / 60)).padStart(2, '0')}
                      </div>
                    </div>
                  )}
                  {params.currentWaitTime && (
                    <div className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                      <div className="text-xs text-muted-foreground">Время ожидания</div>
                      <div className="text-xl font-bold">
                        {Math.floor(parseInt(params.currentWaitTime.value) / 3600)}:
                        {String(Math.floor((parseInt(params.currentWaitTime.value) % 3600) / 60)).padStart(2, '0')}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Sensors */}
        {sensors.length > 0 && (
          <Card className="mb-4">
            <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <Thermometer className="h-4 w-4" />
                Датчики ({sensors.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {sensors.map((sensor) => (
                <SensorCard key={sensor.num} sensor={sensor} accentColor={accentColor} />
              ))}
            </CardContent>
          </Card>
        )}

        {/* Schedule status */}
        {device.existSchedule !== undefined && (
          <Card className="mb-4">
            <CardHeader className="py-3" style={{ backgroundColor: accentColor }}>
              <CardTitle className="text-white text-sm flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Расписание
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <span>Использование расписания</span>
                <Badge variant={device.existSchedule ? "success" : "secondary"}>
                  {device.existSchedule ? 'Включено' : 'Выключено'}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Для редактирования расписания используйте мобильное приложение.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Web version notice */}
        <Card className="border-0" style={{ backgroundColor: colors.services.info }}>
          <CardHeader className="py-3 rounded-t" style={{ backgroundColor: colors.services.info2 }}>
            <CardTitle className="text-white text-sm">Ограничения веб-версии</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 text-sm" style={{ color: '#0B344E' }}>
            <p>
              Веб-версия позволяет <strong>просматривать</strong> данные устройств.
            </p>
            <p className="mt-2">
              Для <strong>управления</strong> (изменение уставок, расписания) используйте мобильное приложение.
            </p>
          </CardContent>
        </Card>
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
