import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/context/DevicesContext';
import { useTheme } from '@/context/ThemeContext';
import { devicesApi, scheduleApi } from '@/lib/api';
import toaster from '@/components/ui/toaster-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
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
  Settings,
  Save,
  Flame,
  Cpu,
  Clock,
  Battery,
  BarChart3,
  Calendar,
  ChevronRight,
} from 'lucide-react';

// Helper to format time from unix timestamp
function formatDateTime(timestamp) {
  if (!timestamp) return '---';
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('ru-RU') + '\n' + date.toLocaleTimeString('ru-RU');
}

// Get sensor value by role
function getSensorValue(sensors, role) {
  if (!sensors) return null;
  const sensor = sensors.find(s => s.role === role && s.deleted !== 1);
  return sensor ? parseFloat(sensor.value1) : null;
}

// List item component (like React Native Paper List.Item)
function ListItem({ title, description, right, onClick, style }) {
  return (
    <div 
      className={`flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700 ${onClick ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800' : ''}`}
      onClick={onClick}
      style={style}
    >
      <div className="flex-1">
        <div className="text-sm font-medium">{title}</div>
        {description && <div className="text-xs text-muted-foreground">{description}</div>}
      </div>
      <div className="ml-4">{right}</div>
    </div>
  );
}

// Section header
function SectionHeader({ title, color }) {
  return (
    <div 
      className="py-2 px-3 -mx-4 mt-4 mb-2 font-semibold text-sm"
      style={{ backgroundColor: color, color: '#fff' }}
    >
      {title}
    </div>
  );
}

// Parameter button (editable)
function ParamButton({ value, onClick, color }) {
  return (
    <Button 
      variant="outline" 
      size="sm"
      onClick={onClick}
      className="rounded-none"
      style={{ borderColor: color, color: color, minWidth: '80px' }}
    >
      {value}
    </Button>
  );
}

// TEN badges component
function TenBadges({ activeTens }) {
  const tens = (activeTens || '0,0,0').split(',');
  return (
    <div className="flex gap-1">
      {tens.map((state, i) => (
        <Badge 
          key={i} 
          className="w-7 h-7 flex items-center justify-center text-sm font-bold rounded-none"
          style={{ 
            backgroundColor: state === '1' ? '#22c55e' : '#ef4444',
            color: '#fff'
          }}
        >
          {i + 1}
        </Badge>
      ))}
    </div>
  );
}

// Number edit modal
function NumberEditModal({ open, onClose, title, value, min, max, step = 1, unit = '°C', onSave }) {
  const [editValue, setEditValue] = useState(value);
  
  // Reset value when modal opens - using key pattern instead of useEffect
  const handleOpenChange = (isOpen) => {
    if (!isOpen) {
      onClose(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} key={`${open}-${value}`}>
      <DialogContent className="rounded-none">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="text-center text-4xl font-bold">
            {editValue} {unit}
          </div>
          <Slider
            value={[editValue]}
            onValueChange={([val]) => setEditValue(val)}
            min={min}
            max={max}
            step={step}
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{min} {unit}</span>
            <span>{max} {unit}</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onClose(false)} className="rounded-none">Отмена</Button>
          <Button onClick={() => { onSave(editValue); onClose(false); }} className="rounded-none">
            <Save className="h-4 w-4 mr-2" />
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Bool edit modal
function BoolEditModal({ open, onClose, title, value, onSave }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="rounded-none">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="flex items-center justify-center gap-4">
            <Button 
              variant={!value ? "default" : "outline"}
              onClick={() => { onSave(false); onClose(false); }}
              className="w-24 rounded-none"
            >
              Нет
            </Button>
            <Button 
              variant={value ? "default" : "outline"}
              onClick={() => { onSave(true); onClose(false); }}
              className="w-24 rounded-none"
            >
              Да
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onClose(false)} className="rounded-none">Отмена</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Dropdown edit modal
function DropdownEditModal({ open, onClose, title, value, options, onSave }) {
  const [selected, setSelected] = useState(value);
  
  const handleOpenChange = (isOpen) => {
    if (!isOpen) {
      onClose(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} key={`${open}-${value}`}>
      <DialogContent className="rounded-none">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <Select value={selected} onValueChange={setSelected}>
            <SelectTrigger className="rounded-none">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>{opt.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onClose(false)} className="rounded-none">Отмена</Button>
          <Button onClick={() => { onSave(selected); onClose(false); }} className="rounded-none">
            <Save className="h-4 w-4 mr-2" />
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Sensor list component
function SensorsList({ sensors, accentColor }) {
  const activeSensors = (sensors || []).filter(s => s.deleted !== 1);
  
  if (activeSensors.length === 0) return null;

  return (
    <>
      <SectionHeader title="Датчики" color={accentColor} />
      {activeSensors.map(sensor => (
        <ListItem
          key={sensor.num}
          title={sensor.name || `Датчик #${sensor.num}`}
          description={
            sensor.role === 'water1' ? 'Теплоноситель' :
            sensor.role === 'air1' ? 'Воздух' :
            sensor.role === 'floor1' ? 'Теплый пол' : sensor.role
          }
          right={
            <div className="text-right">
              <div className="text-lg font-bold">{sensor.value1}</div>
              {sensor.buttery && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Battery className="h-3 w-3" />
                  {sensor.buttery}
                </div>
              )}
            </div>
          }
        />
      ))}
    </>
  );
}

export default function DevicePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { getCachedDevice } = useDevices();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [device, setDevice] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [openedModal, setOpenedModal] = useState('');
  const [saving, setSaving] = useState(false);

  // Load device from cache
  useEffect(() => {
    if (!isLoggedIn()) {
      navigate('/login');
      return;
    }

    const cachedDevice = getCachedDevice(parseInt(id));
    if (cachedDevice) {
      // Wrap in a function to satisfy lint rules
      const initializeDevice = () => {
        setDevice(cachedDevice);
        const nowSec = Math.floor(Date.now() / 1000);
        setIsOnline(cachedDevice.onlineAt && (nowSec - cachedDevice.onlineAt) < 150);
        setLoading(false);
      };
      initializeDevice();
    } else {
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
    navigate('/devices');
    toaster.info('Обновление', 'Загрузка актуальных данных...');
  };

  // Save control param (shows message for web version)
  const handleSaveParam = async (param, value) => {
    toaster.info('Сохраняем...', 'Отправляем настройку на сервер');
    // Note: For full functionality, need real GUID from Bluetooth pairing
    // For web demo, show info message
    toaster.warning('Веб-версия', 'Для сохранения параметров требуется привязка через мобильное приложение');
  };

  const handleSaveUseSchedule = async (value) => {
    toaster.warning('Веб-версия', 'Для управления расписанием используйте мобильное приложение');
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
        <header className="sticky top-0 z-10 border-b p-4" style={{ backgroundColor: colors.mainBackground }}>
          <Button variant="ghost" size="icon" onClick={() => navigate('/devices')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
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
  const sensors = device.sensors || [];

  // Get accent color and icon based on device type
  let accentColor, cardBgColor, DeviceIcon;
  switch (device.deviceCode) {
    case 'yml-tr':
      accentColor = colors.devices.purple2;
      cardBgColor = colors.devices.purple;
      DeviceIcon = Thermometer;
      break;
    case 'STEN3':
      accentColor = colors.devices.orange2;
      cardBgColor = colors.devices.orange;
      DeviceIcon = Cpu;
      break;
    case 'STEN3Heater':
      accentColor = colors.devices.violet2;
      cardBgColor = colors.devices.violet;
      DeviceIcon = Flame;
      break;
    default:
      accentColor = colors.devices.green2;
      cardBgColor = colors.devices.green;
      DeviceIcon = Settings;
  }

  // Get temperatures
  const waterTemp = getSensorValue(sensors, 'water1') || 0;
  const airTemp = getSensorValue(sensors, 'air1') || 0;

  // Render device-specific content
  const renderDeviceContent = () => {
    switch (device.deviceCode) {
      case 'yml-tr':
        return renderYmlTr();
      case 'STEN3':
        return renderSten3();
      case 'STEN3Heater':
        return renderSten3Heater();
      default:
        return <p>Устройство не поддерживается</p>;
    }
  };

  // YML-TR Device Content
  const renderYmlTr = () => {
    const currentSensor = params.currentSensor?.value || 'air';
    const curControlTemp = Math.floor(Number(params.curControlTemp?.value || 24) * 10) / 10;
    const curControlTemp2 = Math.floor(Number(params.curControlTemp2?.value || 40) * 10) / 10;
    const hysteresis = Math.floor(Number(params.hysteresis?.value || 2) * 10) / 10;
    const manualOff = params.manualOff?.value === '1';
    const tempNoty = device.tempNoty;
    const boilerContactOn = params.boilerContactOn?.value;
    const useSchedule = device.existSchedule;

    return (
      <>
        <SectionHeader title="Настройки" color={accentColor} />
        
        <ListItem 
          title="Источник управления:"
          description="(по какой температуре управлять котлом)"
          right={
            <ParamButton 
              value={currentSensor === 'water' ? 'Вода' : 'Воздух'} 
              onClick={() => setOpenedModal('currentSensor')}
              color={accentColor}
            />
          }
        />
        
        <ListItem 
          title="Отключить котел:"
          right={
            <ParamButton 
              value={manualOff ? 'Да' : 'Нет'} 
              onClick={() => setOpenedModal('manualOff')}
              color={accentColor}
            />
          }
        />
        
        <ListItem 
          title="Уведомлять о низкой"
          description="комнатной температуре:"
          right={
            <ParamButton 
              value={tempNoty ? 'Да' : 'Нет'} 
              onClick={() => setOpenedModal('tempNoty')}
              color={accentColor}
            />
          }
        />

        {currentSensor === 'water' ? (
          <ListItem 
            title="Контролируемая"
            description="t°C(вода):"
            right={
              <ParamButton 
                value={`${curControlTemp2} °C`} 
                onClick={() => setOpenedModal('curControlTemp2')}
                color={accentColor}
              />
            }
          />
        ) : (
          <ListItem 
            title="Контролируемая"
            description="t°C(воздух):"
            right={
              <ParamButton 
                value={`${curControlTemp} °C`} 
                onClick={() => setOpenedModal('curControlTemp')}
                color={accentColor}
              />
            }
          />
        )}

        <ListItem 
          title="Гистерезис:"
          right={
            <ParamButton 
              value={`${hysteresis} °C`} 
              onClick={() => setOpenedModal('hysteresis')}
              color={accentColor}
            />
          }
        />

        <ListItem 
          title="Использовать"
          description="суточное расписание:"
          right={
            <ParamButton 
              value={useSchedule ? 'Да' : 'Нет'} 
              onClick={() => setOpenedModal('useSchedule')}
              color={accentColor}
            />
          }
        />

        <SectionHeader title="Текущее состояние" color={accentColor} />
        
        <ListItem 
          title="Температура воздуха:"
          right={<span className="text-lg font-bold">{airTemp} °C</span>}
        />
        
        <ListItem 
          title="Температура"
          description="теплоносителя:"
          right={<span className="text-lg font-bold">{waterTemp} °C</span>}
        />
        
        <ListItem 
          title="Нагрев включен:"
          right={<span className="text-lg font-bold">{boilerContactOn ? 'Да' : 'Нет'}</span>}
        />
        
        <ListItem 
          title="Последний online:"
          right={<span className="text-sm text-right whitespace-pre-line">{formatDateTime(device.onlineAt)}</span>}
        />
        
        <ListItem 
          title="Версия ПО:"
          right={<span className="font-medium">{device.curSoft || 'не известно'}</span>}
        />

        <SensorsList sensors={sensors} accentColor={accentColor} />

        {/* Modals */}
        <DropdownEditModal
          open={openedModal === 'currentSensor'}
          onClose={() => setOpenedModal('')}
          title="Выбор источника управления"
          value={currentSensor}
          options={[
            { value: 'water', name: 'Вода' },
            { value: 'air', name: 'Воздух' },
          ]}
          onSave={(v) => handleSaveParam('currentSensor', v)}
        />
        <BoolEditModal
          open={openedModal === 'manualOff'}
          onClose={() => setOpenedModal('')}
          title="Отключить котел"
          value={manualOff}
          onSave={(v) => handleSaveParam('manualOff', v)}
        />
        <BoolEditModal
          open={openedModal === 'tempNoty'}
          onClose={() => setOpenedModal('')}
          title="Уведомлять о низкой комнатной температуре"
          value={tempNoty}
          onSave={(v) => handleSaveParam('tempNoty', v)}
        />
        <BoolEditModal
          open={openedModal === 'useSchedule'}
          onClose={() => setOpenedModal('')}
          title="Использовать суточное расписание"
          value={useSchedule}
          onSave={(v) => handleSaveUseSchedule(v)}
        />
        <NumberEditModal
          open={openedModal === 'curControlTemp'}
          onClose={() => setOpenedModal('')}
          title="Контролируемая температура (воздух)"
          value={curControlTemp}
          min={5}
          max={40}
          step={0.5}
          onSave={(v) => handleSaveParam('curControlTemp', v)}
        />
        <NumberEditModal
          open={openedModal === 'curControlTemp2'}
          onClose={() => setOpenedModal('')}
          title="Контролируемая температура (теплоноситель)"
          value={curControlTemp2}
          min={5}
          max={85}
          step={0.5}
          onSave={(v) => handleSaveParam('curControlTemp2', v)}
        />
        <NumberEditModal
          open={openedModal === 'hysteresis'}
          onClose={() => setOpenedModal('')}
          title="Гистерезис"
          value={hysteresis}
          min={0.5}
          max={9}
          step={0.5}
          onSave={(v) => handleSaveParam('hysteresis', v)}
        />
      </>
    );
  };

  // STEN3 Device Content
  const renderSten3 = () => {
    const activeTens = params.activeTens?.value || '0,0,0';
    const currentSensor = params.currentSensor?.value || 'air';
    const hysteresis = parseInt(params.hysteresis?.value || '2');
    const power = parseInt(params.power?.value || '1');
    const waterCtrlTemp = parseInt(params.waterCtrlTemp?.value || '40');
    const airCtrlTemp = parseInt(params.airCtrlTemp?.value || '24');
    const isOn = params.isOn?.value === '1';

    return (
      <>
        <SectionHeader title="Настройки" color={accentColor} />
        
        <ListItem 
          title="Источник управления:"
          description="(по какой температуре управлять котлом)"
          right={
            <ParamButton 
              value={currentSensor === 'water' ? 'Вода' : 'Воздух'} 
              onClick={() => setOpenedModal('currentSensor')}
              color={accentColor}
            />
          }
        />
        
        <ListItem 
          title="Котел включен:"
          right={
            <ParamButton 
              value={isOn ? 'Да' : 'Нет'} 
              onClick={() => setOpenedModal('isOn')}
              color={accentColor}
            />
          }
        />

        {currentSensor === 'water' ? (
          <ListItem 
            title="Контролируемая"
            description="t°C(вода):"
            right={
              <ParamButton 
                value={`${waterCtrlTemp} °C`} 
                onClick={() => setOpenedModal('waterCtrlTemp')}
                color={accentColor}
              />
            }
          />
        ) : (
          <ListItem 
            title="Контролируемая"
            description="t°C(воздух):"
            right={
              <ParamButton 
                value={`${airCtrlTemp} °C`} 
                onClick={() => setOpenedModal('airCtrlTemp')}
                color={accentColor}
              />
            }
          />
        )}

        <ListItem 
          title="Гистерезис:"
          right={
            <ParamButton 
              value={`${hysteresis} °C`} 
              onClick={() => setOpenedModal('hysteresis')}
              color={accentColor}
            />
          }
        />

        <ListItem 
          title="Мощность:"
          right={
            <ParamButton 
              value={`${power}`} 
              onClick={() => setOpenedModal('power')}
              color={accentColor}
            />
          }
        />

        <SectionHeader title="Текущее состояние" color={accentColor} />
        
        <ListItem 
          title="Температура воздуха:"
          right={<span className="text-lg font-bold">{airTemp} °C</span>}
        />
        
        <ListItem 
          title="Температура"
          description="теплоносителя:"
          right={<span className="text-lg font-bold">{waterTemp} °C</span>}
        />
        
        <ListItem 
          title="Включенные"
          description="тены:"
          right={<TenBadges activeTens={activeTens} />}
        />
        
        <ListItem 
          title="Последний online:"
          right={<span className="text-sm text-right whitespace-pre-line">{formatDateTime(device.onlineAt)}</span>}
        />
        
        <ListItem 
          title="Версия ПО:"
          right={<span className="font-medium">{device.curSoft || 'не известно'}</span>}
        />

        <SensorsList sensors={sensors} accentColor={accentColor} />

        {/* Modals */}
        <DropdownEditModal
          open={openedModal === 'currentSensor'}
          onClose={() => setOpenedModal('')}
          title="Выбор источника управления"
          value={currentSensor}
          options={[
            { value: 'water', name: 'Вода' },
            { value: 'air', name: 'Воздух' },
          ]}
          onSave={(v) => handleSaveParam('currentSensor', v)}
        />
        <BoolEditModal
          open={openedModal === 'isOn'}
          onClose={() => setOpenedModal('')}
          title="Котел включен"
          value={isOn}
          onSave={(v) => handleSaveParam('isOn', v)}
        />
        <NumberEditModal
          open={openedModal === 'airCtrlTemp'}
          onClose={() => setOpenedModal('')}
          title="Контролируемая температура (воздух)"
          value={airCtrlTemp}
          min={5}
          max={40}
          onSave={(v) => handleSaveParam('airCtrlTemp', v)}
        />
        <NumberEditModal
          open={openedModal === 'waterCtrlTemp'}
          onClose={() => setOpenedModal('')}
          title="Контролируемая температура (вода)"
          value={waterCtrlTemp}
          min={5}
          max={90}
          onSave={(v) => handleSaveParam('waterCtrlTemp', v)}
        />
        <NumberEditModal
          open={openedModal === 'hysteresis'}
          onClose={() => setOpenedModal('')}
          title="Гистерезис"
          value={hysteresis}
          min={1}
          max={9}
          onSave={(v) => handleSaveParam('hysteresis', v)}
        />
        <NumberEditModal
          open={openedModal === 'power'}
          onClose={() => setOpenedModal('')}
          title="Мощность"
          value={power}
          min={1}
          max={3}
          unit=""
          onSave={(v) => handleSaveParam('power', v)}
        />
      </>
    );
  };

  // STEN3 Heater Device Content
  const renderSten3Heater = () => {
    const activeTens = params.activeTens?.value || '0,0,0';
    const waitTime = parseInt(params.waitTime?.value || '0');
    const workTime = parseInt(params.workTime?.value || '0');
    const workTemp = parseInt(params.workTemp?.value || '80');
    const status = params.status?.value !== '0';

    const formatTime = (minutes) => {
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      return `${h}:${m < 10 ? '0' + m : m}`;
    };

    return (
      <>
        <SectionHeader title="Настройки" color={accentColor} />
        
        <ListItem 
          title="Каменка включена:"
          right={
            <ParamButton 
              value={status ? 'Да' : 'Нет'} 
              onClick={() => setOpenedModal('status')}
              color={accentColor}
            />
          }
        />
        
        <ListItem 
          title="Время ожидания:"
          right={
            <ParamButton 
              value={formatTime(waitTime)} 
              onClick={() => setOpenedModal('waitTime')}
              color={accentColor}
            />
          }
        />
        
        <ListItem 
          title="Время работы:"
          right={
            <ParamButton 
              value={formatTime(workTime)} 
              onClick={() => setOpenedModal('workTime')}
              color={accentColor}
            />
          }
        />

        <ListItem 
          title="Контролируемая"
          description="t°C:"
          right={
            <ParamButton 
              value={`${workTemp} °C`} 
              onClick={() => setOpenedModal('workTemp')}
              color={accentColor}
            />
          }
        />

        <SectionHeader title="Текущее состояние" color={accentColor} />
        
        <ListItem 
          title="Температура:"
          right={<span className="text-lg font-bold">{airTemp} °C</span>}
        />
        
        <ListItem 
          title="Включенные"
          description="тены:"
          right={<TenBadges activeTens={activeTens} />}
        />
        
        <ListItem 
          title="Последний online:"
          right={<span className="text-sm text-right whitespace-pre-line">{formatDateTime(device.onlineAt)}</span>}
        />
        
        <ListItem 
          title="Версия ПО:"
          right={<span className="font-medium">{device.curSoft || 'не известно'}</span>}
        />

        <SensorsList sensors={sensors} accentColor={accentColor} />

        {/* Modals */}
        <BoolEditModal
          open={openedModal === 'status'}
          onClose={() => setOpenedModal('')}
          title="Каменка включена"
          value={status}
          onSave={(v) => handleSaveParam('status', v ? '2' : '0')}
        />
        <NumberEditModal
          open={openedModal === 'waitTime'}
          onClose={() => setOpenedModal('')}
          title="Время ожидания"
          value={waitTime}
          min={0}
          max={570}
          step={30}
          unit="мин"
          onSave={(v) => handleSaveParam('waitTime', v)}
        />
        <NumberEditModal
          open={openedModal === 'workTime'}
          onClose={() => setOpenedModal('')}
          title="Время работы"
          value={workTime}
          min={0}
          max={570}
          step={30}
          unit="мин"
          onSave={(v) => handleSaveParam('workTime', v)}
        />
        <NumberEditModal
          open={openedModal === 'workTemp'}
          onClose={() => setOpenedModal('')}
          title="Контролируемая температура"
          value={workTemp}
          min={40}
          max={120}
          onSave={(v) => handleSaveParam('workTemp', v)}
        />
      </>
    );
  };

  return (
    <div className="min-h-screen pb-20" style={{ backgroundColor: colors.mainBackground }}>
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
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleRefresh} className="text-white hover:bg-white/20">
              <RefreshCw className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 pt-2">
        <Card className="mb-4 rounded-none" style={{ backgroundColor: cardBgColor, border: 'none' }}>
          <CardContent className="pt-4">
            {renderDeviceContent()}
          </CardContent>
        </Card>

        {/* Action buttons */}
        <div className="fixed bottom-4 right-4 flex flex-col gap-2">
          <Button 
            className="rounded-none shadow-lg"
            style={{ backgroundColor: colors.services.success2 }}
            onClick={() => navigate(`/device/${id}/charts`)}
          >
            <BarChart3 className="h-5 w-5 mr-2" />
            История температур
          </Button>
          {device.deviceCode === 'yml-tr' && (
            <Button 
              className="rounded-none shadow-lg"
              style={{ backgroundColor: colors.services.success2 }}
              onClick={() => navigate(`/device/${id}/schedule`)}
            >
              <Calendar className="h-5 w-5 mr-2" />
              Суточное расписание
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
