import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/context/DevicesContext';
import { useTheme } from '@/context/ThemeContext';
import { devicesApi } from '@/lib/api';
import toaster from '@/components/ui/toaster-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Loader2, LogOut, Settings, RefreshCw, Moon, Sun, Wifi, WifiOff, Thermometer, Flame, Cpu } from 'lucide-react';

function getDeviceIcon(deviceCode) {
  switch (deviceCode) {
    case 'yml-tr':
      return <Thermometer className="h-6 w-6" />;
    case 'STEN3':
      return <Cpu className="h-6 w-6" />;
    case 'STEN3Heater':
      return <Flame className="h-6 w-6" />;
    default:
      return <Thermometer className="h-6 w-6" />;
  }
}

function getDeviceTypeName(deviceCode) {
  switch (deviceCode) {
    case 'yml-tr':
      return 'YML-TR Терморегулятор';
    case 'STEN3':
      return 'STEN3 Контроллер';
    case 'STEN3Heater':
      return 'STEN3 Обогреватель';
    default:
      return deviceCode;
  }
}

function DeviceCard({ device, savedDevice, onSelect, colors }) {
  // Check if device is online (updated less than 2 minutes ago)
  const [isOnline, setIsOnline] = React.useState(false);
  
  React.useEffect(() => {
    const checkOnline = () => {
      const nowSec = Math.floor(Date.now() / 1000);
      setIsOnline(device.onlineAt && (nowSec - device.onlineAt) < 120);
    };
    checkOnline();
    const interval = setInterval(checkOnline, 30000);
    return () => clearInterval(interval);
  }, [device.onlineAt]);
  
  const deviceName = device.nameFromUser || device.nameFromDeviceType;
  
  // Get card colors based on device type
  let cardBg, cardAccent;
  switch (device.deviceCode) {
    case 'yml-tr':
      cardBg = colors.devices.purple;
      cardAccent = colors.devices.purple2;
      break;
    case 'STEN3':
      cardBg = colors.devices.orange;
      cardAccent = colors.devices.orange2;
      break;
    case 'STEN3Heater':
      cardBg = colors.devices.violet;
      cardAccent = colors.devices.violet2;
      break;
    default:
      cardBg = colors.devices.green;
      cardAccent = colors.devices.green2;
  }

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow mb-4"
      style={{ backgroundColor: cardBg, borderColor: 'transparent' }}
      onClick={() => onSelect(device.id)}
      data-testid={`device-card-${device.id}`}
    >
      <CardHeader 
        className="py-3"
        style={{ backgroundColor: cardAccent }}
      >
        <CardTitle className="flex items-center gap-3 text-white text-lg">
          {getDeviceIcon(device.deviceCode)}
          <span>{deviceName}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="flex flex-wrap gap-2 mb-3">
          {/* Online status */}
          <div 
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-sm"
            style={{ 
              backgroundColor: isOnline ? colors.services.success : colors.services.danger,
              color: '#fff'
            }}
          >
            {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {isOnline ? 'Онлайн' : 'Оффлайн'}
          </div>

          {/* Schedule status */}
          {device.existSchedule && (
            <div 
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-sm"
              style={{ backgroundColor: colors.services.info, color: '#fff' }}
            >
              Расписание
            </div>
          )}
        </div>

        {/* Device info */}
        <div className="text-sm" style={{ color: '#0B344E' }}>
          <div className="flex justify-between py-1">
            <span>Тип:</span>
            <span className="font-medium">{getDeviceTypeName(device.deviceCode)}</span>
          </div>
          {device.curSoft && (
            <div className="flex justify-between py-1">
              <span>Прошивка:</span>
              <span className="font-medium">v{device.curSoft}</span>
            </div>
          )}
          {!savedDevice && (
            <div className="mt-2 text-xs" style={{ color: colors.services.warning2 }}>
              Устройство не привязано. Нажмите для привязки.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function DevicesPage() {
  const navigate = useNavigate();
  const { user, logout, isLoggedIn } = useAuth();
  const { savedDevices, isDeviceSaved } = useDevices();
  const { colors, isDark, toggleTheme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState([]);

  const loadDevices = async () => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const result = await devicesApi.getAll();
      if (result.ok === 0) {
        toaster.danger('Ошибка', result.error || 'Не удалось загрузить устройства');
        return;
      }
      setDevices(result.devices || []);
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось загрузить устройства');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDevices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectDevice = (deviceId) => {
    navigate(`/device/${deviceId}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    toaster.info('Выход', 'Вы вышли из системы');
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
            {devices.map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
                savedDevice={savedDevices[device.id]}
                onSelect={handleSelectDevice}
                colors={colors}
              />
            ))}
          </div>
        )}

        {/* Info card about web limitations */}
        {devices.length > 0 && (
          <Card 
            className="mt-6"
            style={{ 
              backgroundColor: colors.services.info,
              borderColor: 'transparent'
            }}
          >
            <CardHeader className="py-3" style={{ backgroundColor: colors.services.info2 }}>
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
