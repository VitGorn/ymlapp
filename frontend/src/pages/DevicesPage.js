import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/context/DevicesContext';
import { useTheme } from '@/context/ThemeContext';
import { devicesApi } from '@/lib/api';
import toaster from '@/components/ui/toaster-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Loader2, LogOut, Settings, RefreshCw, Moon, Sun, Wifi, WifiOff, Thermometer, Flame, Cpu, Droplets } from 'lucide-react';

// Helper to get sensor value by role
function getSensorValue(sensors, role) {
  if (!sensors) return null;
  const sensor = sensors.find(s => s.role === role && s.deleted !== 1);
  return sensor ? parseFloat(sensor.value1) : null;
}

// YML-TR Device Card (Терморегулятор)
function YmlTrCard({ device, onSelect, colors }) {
  const [isOnline, setIsOnline] = React.useState(false);
  
  React.useEffect(() => {
    const checkOnline = () => {
      const nowSec = Math.floor(Date.now() / 1000);
      setIsOnline(device.onlineAt && (nowSec - device.onlineAt) < 150);
    };
    checkOnline();
    const interval = setInterval(checkOnline, 30000);
    return () => clearInterval(interval);
  }, [device.onlineAt]);

  const deviceName = device.nameFromUser || device.nameFromDeviceType;
  const params = device.params || {};
  
  // Get temperatures
  const curWaterTemp = getSensorValue(device.sensors, 'water1') || 0;
  const curAirTemp = getSensorValue(device.sensors, 'air1') || 0;
  const isWaterMode = params.currentSensor?.value === 'water';
  const controlTemp = isWaterMode 
    ? (params.curControlTemp2?.value || '-') 
    : (params.curControlTemp?.value || '-');
  const boilerOn = params.boilerContactOn?.value;

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow mb-4 border-0"
      style={{ backgroundColor: colors.devices.purple }}
      onClick={() => onSelect(device.id)}
      data-testid={`device-card-${device.id}`}
    >
      <CardHeader className="py-3 rounded-t" style={{ backgroundColor: colors.devices.purple2 }}>
        <CardTitle className="flex items-center gap-3 text-white text-lg">
          <Thermometer className="h-5 w-5" />
          <span>{deviceName}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 pb-2">
        {/* Primary sensor section */}
        <div className="mb-3">
          <div className="text-sm font-medium border-b pb-1 mb-2" style={{ borderColor: colors.devices.purple2, color: colors.devices.purple2 }}>
            {isWaterMode ? 'Теплоноситель' : 'Воздух'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-sm" style={{ color: '#0B344E' }}>
              <span className="text-xs text-gray-600">температура</span>
              <div className="text-xl font-bold">{isWaterMode ? curWaterTemp.toFixed(1) : curAirTemp.toFixed(1)} °С</div>
            </div>
            <div className="text-sm" style={{ color: '#0B344E' }}>
              <span className="text-xs text-gray-600">регулировка</span>
              <div className="text-xl font-bold">{controlTemp} °С</div>
            </div>
          </div>
        </div>
        
        {/* Secondary sensor section */}
        <div className="mb-2">
          <div className="text-sm font-medium border-b pb-1 mb-2" style={{ borderColor: colors.devices.purple2, color: colors.devices.purple2 }}>
            {isWaterMode ? 'Воздух' : 'Теплоноситель'}
          </div>
          <div className="text-sm" style={{ color: '#0B344E' }}>
            <span className="text-xs text-gray-600">температура</span>
            <div className="text-xl font-bold">{isWaterMode ? curAirTemp.toFixed(1) : curWaterTemp.toFixed(1)} °С</div>
          </div>
        </div>
      </CardContent>
      
      {/* Footer */}
      <div className="px-4 py-2 rounded-b flex items-center gap-3" style={{ backgroundColor: colors.devices.purple2 }}>
        <span className="text-white text-sm">Online:</span>
        <Badge variant={isOnline ? "success" : "destructive"} className="text-xs">
          {isOnline ? '+' : '-'}
        </Badge>
        <span className="text-white text-sm ml-2">Нагрев:</span>
        <span className="text-white text-sm font-bold">{boilerOn ? 'Вкл' : 'Выкл'}</span>
      </div>
    </Card>
  );
}

// STEN3 Device Card (Контроллер котла)
function Sten3Card({ device, onSelect, colors }) {
  const [isOnline, setIsOnline] = React.useState(false);
  
  React.useEffect(() => {
    const checkOnline = () => {
      const nowSec = Math.floor(Date.now() / 1000);
      setIsOnline(device.onlineAt && (nowSec - device.onlineAt) < 150);
    };
    checkOnline();
    const interval = setInterval(checkOnline, 30000);
    return () => clearInterval(interval);
  }, [device.onlineAt]);

  const deviceName = device.nameFromUser || device.nameFromDeviceType;
  const params = device.params || {};
  
  // Get temperatures
  const curWaterTemp = getSensorValue(device.sensors, 'water1') || 0;
  const curAirTemp = getSensorValue(device.sensors, 'air1') || 0;
  const isWaterMode = params.currentSensor?.value === 'water';
  const controlTemp = isWaterMode 
    ? (params.waterCtrlTemp?.value || '-') 
    : (params.airCtrlTemp?.value || '-');
  const isOn = params.isOn?.value === '1';
  
  // Active TENs
  const activeTens = (params.activeTens?.value || '0,0,0').split(',');

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow mb-4 border-0"
      style={{ backgroundColor: colors.devices.orange }}
      onClick={() => onSelect(device.id)}
      data-testid={`device-card-${device.id}`}
    >
      <CardHeader className="py-3 rounded-t" style={{ backgroundColor: colors.devices.orange2 }}>
        <CardTitle className="flex items-center gap-3 text-white text-lg">
          <Cpu className="h-5 w-5" />
          <span>{deviceName}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 pb-2">
        {/* Primary sensor section */}
        <div className="mb-3">
          <div className="text-sm font-medium border-b pb-1 mb-2" style={{ borderColor: colors.devices.orange2, color: colors.devices.orange2 }}>
            {isWaterMode ? 'Теплоноситель' : 'Воздух'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-sm" style={{ color: '#0B344E' }}>
              <span className="text-xs text-gray-600">температура</span>
              <div className="text-xl font-bold">{isWaterMode ? curWaterTemp : curAirTemp} °С</div>
            </div>
            <div className="text-sm" style={{ color: '#0B344E' }}>
              <span className="text-xs text-gray-600">регулировка</span>
              <div className="text-xl font-bold">{controlTemp} °С</div>
            </div>
          </div>
        </div>
        
        {/* Secondary info */}
        <div className="grid grid-cols-2 gap-4 mb-2">
          <div className="text-sm" style={{ color: '#0B344E' }}>
            <span className="text-xs text-gray-600">Температура {isWaterMode ? 'воздуха' : 'теплоносителя'}:</span>
            <div className="text-lg font-bold">{isWaterMode ? curAirTemp : curWaterTemp} °С</div>
          </div>
          <div className="text-sm" style={{ color: '#0B344E' }}>
            <div className="text-lg font-bold mb-1">ТЭНы:</div>
            <div className="flex gap-1">
              {activeTens.map((state, i) => (
                <Badge 
                  key={i} 
                  className="w-6 h-6 flex items-center justify-center text-xs"
                  style={{ 
                    backgroundColor: state === '1' ? colors.services.success : colors.services.danger,
                    color: '#fff'
                  }}
                >
                  {i + 1}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
      
      {/* Footer */}
      <div className="px-4 py-2 rounded-b flex items-center gap-3" style={{ backgroundColor: colors.devices.orange2 }}>
        <span className="text-white text-sm">Online:</span>
        <Badge variant={isOnline ? "success" : "destructive"} className="text-xs">
          {isOnline ? '+' : '-'}
        </Badge>
        <span className="text-white text-sm ml-2">Котел:</span>
        <span className="text-white text-sm font-bold">{isOn ? 'Вкл' : 'Выкл'}</span>
      </div>
    </Card>
  );
}

// STEN3 Heater Device Card (Обогреватель)
function Sten3HeaterCard({ device, onSelect, colors }) {
  const [isOnline, setIsOnline] = React.useState(false);
  
  React.useEffect(() => {
    const checkOnline = () => {
      const nowSec = Math.floor(Date.now() / 1000);
      setIsOnline(device.onlineAt && (nowSec - device.onlineAt) < 150);
    };
    checkOnline();
    const interval = setInterval(checkOnline, 30000);
    return () => clearInterval(interval);
  }, [device.onlineAt]);

  const deviceName = device.nameFromUser || device.nameFromDeviceType;
  const params = device.params || {};
  
  // Get temperatures
  const curAirTemp = getSensorValue(device.sensors, 'air1') || 0;
  const workTemp = params.workTemp?.value || '-';
  
  // Active TENs
  const activeTens = (params.activeTens?.value || '0,0,0').split(',');
  
  // Status and times
  const status = parseInt(params.status?.value || '0');
  let currentWaitTime = parseInt(params.currentWaitTime?.value || '0') / 60;
  let currentWorkTime = parseInt(params.currentWorkTime?.value || '0') / 60;
  
  const formatTime = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = Math.floor(minutes % 60);
    return `${h}:${m < 10 ? '0' + m : m}`;
  };

  let statusLabel = '';
  let statusValue = '';
  if (status === 2) {
    statusLabel = 'время ожидания';
    statusValue = formatTime(currentWaitTime);
  } else if (status === 3) {
    statusLabel = 'время работы';
    statusValue = formatTime(currentWorkTime);
  }

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow mb-4 border-0"
      style={{ backgroundColor: colors.devices.violet }}
      onClick={() => onSelect(device.id)}
      data-testid={`device-card-${device.id}`}
    >
      <CardHeader className="py-3 rounded-t" style={{ backgroundColor: colors.devices.violet2 }}>
        <CardTitle className="flex items-center gap-3 text-white text-lg">
          <Flame className="h-5 w-5" />
          <span>{deviceName}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 pb-2">
        {/* Air section */}
        <div className="mb-3">
          <div className="text-sm font-medium border-b pb-1 mb-2" style={{ borderColor: colors.devices.violet2, color: colors.devices.violet2 }}>
            Воздух
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="text-sm" style={{ color: '#0B344E' }}>
              <span className="text-xs text-gray-600">температура</span>
              <div className="text-xl font-bold">{curAirTemp} °С</div>
            </div>
            <div className="text-sm" style={{ color: '#0B344E' }}>
              <span className="text-xs text-gray-600">регулировка</span>
              <div className="text-xl font-bold">{workTemp} °С</div>
            </div>
          </div>
        </div>
        
        {/* TENs and status */}
        <div className="grid grid-cols-2 gap-4 mb-2">
          <div className="text-sm" style={{ color: '#0B344E' }}>
            <div className="text-lg font-bold mb-1">ТЭНы:</div>
            <div className="flex gap-1">
              {activeTens.map((state, i) => (
                <Badge 
                  key={i} 
                  className="w-6 h-6 flex items-center justify-center text-xs"
                  style={{ 
                    backgroundColor: state === '1' ? colors.services.success : colors.services.danger,
                    color: '#fff'
                  }}
                >
                  {i + 1}
                </Badge>
              ))}
            </div>
          </div>
          {statusLabel && (
            <div className="text-sm" style={{ color: '#0B344E' }}>
              <span className="text-xs text-gray-600">{statusLabel}</span>
              <div className="text-lg font-bold">{statusValue}</div>
            </div>
          )}
        </div>
      </CardContent>
      
      {/* Footer */}
      <div className="px-4 py-2 rounded-b flex items-center gap-3" style={{ backgroundColor: colors.devices.violet2 }}>
        <span className="text-white text-sm">Online:</span>
        <Badge variant={isOnline ? "success" : "destructive"} className="text-xs">
          {isOnline ? '+' : '-'}
        </Badge>
      </div>
    </Card>
  );
}

export default function DevicesPage() {
  const navigate = useNavigate();
  const { user, logout, isLoggedIn } = useAuth();
  const { savedDevices, saveDevice, cacheAllDevices } = useDevices();
  const { colors, isDark, toggleTheme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState([]);

  const loadDevices = async (showLoading = true) => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    if (showLoading) {
      setLoading(true);
    }
    try {
      const result = await devicesApi.getAll();
      if (result.ok === 0) {
        if (showLoading) {
          toaster.danger('Ошибка', result.error || 'Не удалось загрузить устройства');
        }
        return;
      }
      setDevices(result.devices || []);
      
      // Cache all devices data for device page
      cacheAllDevices(result.devices || []);
      
      // Auto-save devices to local storage for future access
      // ЗАКОММЕНТИРОВАНО: проверка привязки - сохраняем все устройства автоматически
      (result.devices || []).forEach(device => {
        // Генерируем GUID из device.id если нет сохраненного
        if (!savedDevices[device.id]) {
          // Для веб-версии используем id в качестве временного GUID
          // В реальном приложении GUID получается через Bluetooth
          const tempGuid = `web-${device.id}-${Date.now()}`;
          saveDevice(device.id, tempGuid, device.deviceCode);
        }
      });
    } catch (error) {
      if (showLoading) {
        toaster.danger('Ошибка', 'Не удалось загрузить устройства');
      }
    } finally {
      setLoading(false);
    }
  };

  // Первоначальная загрузка и автообновление каждые 15 секунд
  useEffect(() => {
    loadDevices(true);
    
    // Автообновление каждые 15 секунд
    const interval = setInterval(() => {
      loadDevices(false); // Без показа индикатора загрузки
    }, 15000);
    
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectDevice = (deviceId) => {
    // ЗАКОММЕНТИРОВАНО: проверка привязки - переход на страницу устройства без проверки
    // if (!savedDevices[deviceId]) {
    //   toaster.warning('Требуется привязка', 'Устройство не привязано. Используйте мобильное приложение для первичной настройки.');
    //   return;
    // }
    navigate(`/device/${deviceId}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toaster.info('Выход', 'Вы вышли из системы');
  };

  // Render device card based on type
  const renderDeviceCard = (device) => {
    switch (device.deviceCode) {
      case 'yml-tr':
        return (
          <YmlTrCard
            key={device.id}
            device={device}
            onSelect={handleSelectDevice}
            colors={colors}
          />
        );
      case 'STEN3':
        return (
          <Sten3Card
            key={device.id}
            device={device}
            onSelect={handleSelectDevice}
            colors={colors}
          />
        );
      case 'STEN3Heater':
        return (
          <Sten3HeaterCard
            key={device.id}
            device={device}
            onSelect={handleSelectDevice}
            colors={colors}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div 
      className="min-h-screen"
      style={{ backgroundColor: colors.mainBackground }}
    >
      {/* Header */}
      <header 
        className="sticky top-0 z-10 border-b"
        style={{ 
          backgroundColor: colors.mainBackground,
          borderColor: colors.onBackground
        }}
      >
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <h1 
            className="text-xl font-semibold"
            style={{ color: colors.onBackground }}
          >
            Ваши устройства
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={loadDevices}
              disabled={loading}
              data-testid="refresh-btn"
            >
              <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="settings-btn">
                  <Settings className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem className="flex items-center gap-2" disabled>
                  <span>{user?.email}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={toggleTheme} className="cursor-pointer">
                  {isDark ? (
                    <><Sun className="h-4 w-4 mr-2" /> Светлая тема</>
                  ) : (
                    <><Moon className="h-4 w-4 mr-2" /> Темная тема</>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={handleLogout} 
                  className="cursor-pointer text-red-600"
                  data-testid="logout-btn"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin" style={{ color: colors.services.info2 }} />
            <p className="mt-4" style={{ color: colors.onBackground }}>Загрузка устройств...</p>
          </div>
        ) : devices.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <p className="text-lg mb-4">У вас пока нет устройств</p>
              <p className="text-sm text-muted-foreground">
                Для добавления устройства используйте мобильное приложение YML Control для Android/iOS.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Первичная настройка устройств требует Bluetooth, который недоступен в веб-версии.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {devices.map(renderDeviceCard)}
          </div>
        )}

        {/* Info card about web limitations */}
        {devices.length > 0 && (
          <Card 
            className="mt-6 border-0"
            style={{ backgroundColor: colors.services.info }}
          >
            <CardHeader className="py-3 rounded-t" style={{ backgroundColor: colors.services.info2 }}>
              <CardTitle className="text-white text-sm">Информация о веб-версии</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 text-sm" style={{ color: '#0B344E' }}>
              <p>
                <strong>Веб-версия</strong> позволяет управлять уже настроенными устройствами через интернет.
              </p>
              <p className="mt-2">
                <strong>Мобильное приложение</strong> (Android/iOS) необходимо для:
              </p>
              <ul className="list-disc list-inside mt-1 ml-2">
                <li>Первичной настройки устройств (Bluetooth)</li>
                <li>Настройки WiFi на устройстве</li>
                <li>Обновления прошивки</li>
              </ul>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
