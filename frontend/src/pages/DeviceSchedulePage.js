import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useDevices } from '@/context/DevicesContext';
import { useTheme } from '@/context/ThemeContext';
import { scheduleApi } from '@/lib/api';
import toaster from '@/components/ui/toaster-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Loader2, ArrowLeft, HelpCircle, Save, X } from 'lucide-react';

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

// Helper to get color based on temperature
function getTempColor(temp) {
  if (temp <= 15) return '#0C4E6A';
  if (temp <= 18) return '#348FB7';
  if (temp <= 20) return '#22AF6F';
  if (temp <= 22) return '#097544';
  if (temp <= 24) return '#D7A925';
  if (temp <= 26) return '#EE8C45';
  if (temp <= 28) return '#CC5155';
  return '#A4191F';
}

export default function DeviceSchedulePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { getCachedDevice } = useDevices();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [device, setDevice] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [selectedCells, setSelectedCells] = useState({});
  const [startCell, setStartCell] = useState(null);
  const [tempModalOpen, setTempModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [newTemp, setNewTemp] = useState(22);
  const [saving, setSaving] = useState(false);

  // Default temperature based on device type
  const defaultTemp = device?.deviceCode === 'yml-tr' ? 22 : 24;
  const minTemp = device?.deviceCode === 'yml-tr' ? 5 : 5;
  const maxTemp = device?.deviceCode === 'yml-tr' ? 40 : 90;
  const step = device?.deviceCode === 'yml-tr' ? 0.5 : 1;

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

  // Load schedule
  useEffect(() => {
    if (!device) return;

    const loadSchedule = async () => {
      setLoading(true);
      try {
        // Note: For full functionality need GUID from Bluetooth pairing
        const sig = `web-${id}-temp`;
        const result = await scheduleApi.get(parseInt(id), sig);

        if (result.ok === 1 && result.schedule) {
          setSchedule(result.schedule);
        } else {
          // Initialize default schedule
          const defaultSchedule = {};
          for (let day = 1; day <= 7; day++) {
            defaultSchedule[day] = {};
            for (let hour = 0; hour < 24; hour++) {
              defaultSchedule[day][hour] = defaultTemp;
            }
          }
          setSchedule(defaultSchedule);
        }
      } catch (error) {
        console.error('Schedule error:', error);
        // Initialize default schedule on error
        const defaultSchedule = {};
        for (let day = 1; day <= 7; day++) {
          defaultSchedule[day] = {};
          for (let hour = 0; hour < 24; hour++) {
            defaultSchedule[day][hour] = defaultTemp;
          }
        }
        setSchedule(defaultSchedule);
      } finally {
        setLoading(false);
      }
    };

    loadSchedule();
  }, [device, id, defaultTemp]);

  // Handle cell click
  const handleCellClick = (day, hour) => {
    if (startCell) {
      // Select range
      const newSelected = { ...selectedCells };
      const minDay = Math.min(startCell.day, day);
      const maxDay = Math.max(startCell.day, day);
      const minHour = Math.min(startCell.hour, hour);
      const maxHour = Math.max(startCell.hour, hour);
      
      for (let d = minDay; d <= maxDay; d++) {
        if (!newSelected[d]) newSelected[d] = {};
        for (let h = minHour; h <= maxHour; h++) {
          newSelected[d][h] = true;
        }
      }
      
      setSelectedCells(newSelected);
      setStartCell(null);
    } else {
      setStartCell({ day, hour });
    }
  };

  // Clear selection
  const clearSelection = () => {
    setSelectedCells({});
    setStartCell(null);
  };

  // Apply temperature to selected cells
  const applyTemperature = () => {
    if (!schedule) return;
    
    const newSchedule = { ...schedule };
    Object.keys(selectedCells).forEach((day) => {
      if (!newSchedule[day]) newSchedule[day] = {};
      Object.keys(selectedCells[day]).forEach((hour) => {
        newSchedule[day][hour] = newTemp;
      });
    });
    
    setSchedule(newSchedule);
    clearSelection();
    setTempModalOpen(false);
    
    // Save to server
    saveSchedule(newSchedule);
  };

  // Save schedule to server
  const saveSchedule = async (scheduleData) => {
    setSaving(true);
    try {
      // Note: For full functionality need GUID from Bluetooth pairing
      toaster.warning('Веб-версия', 'Для сохранения расписания требуется привязка через мобильное приложение');
    } finally {
      setSaving(false);
    }
  };

  // Check if cell is selected
  const isCellSelected = (day, hour) => {
    return selectedCells[day]?.[hour] || (startCell?.day === day && startCell?.hour === hour);
  };

  // Get cell style
  const getCellStyle = (day, hour) => {
    const temp = schedule?.[day]?.[hour] || defaultTemp;
    
    if (startCell?.day === day && startCell?.hour === hour) {
      return { backgroundColor: '#b02a37', color: '#fff' };
    }
    if (selectedCells[day]?.[hour]) {
      return { backgroundColor: '#0a58ca', color: '#fff' };
    }
    return { backgroundColor: getTempColor(temp), color: '#fff' };
  };

  // Get accent color based on device type
  let accentColor = colors.devices.purple2;
  if (device?.deviceCode === 'STEN3') accentColor = colors.devices.orange2;
  if (device?.deviceCode === 'STEN3Heater') accentColor = colors.devices.violet2;

  const deviceName = device?.nameFromUser || device?.nameFromDeviceType || 'Устройство';
  const hasSelection = Object.keys(selectedCells).length > 0;
  const isScheduleOn = device?.existSchedule;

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
              <h1 className="text-xl font-semibold text-white">Суточное расписание</h1>
              <p className="text-white/80 text-sm">{deviceName}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setHelpModalOpen(true)} className="text-white hover:bg-white/20 rounded-none">
            <HelpCircle className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 pt-4">
        {/* Warning if schedule is off */}
        {!isScheduleOn && (
          <Card className="mb-4 rounded-none" style={{ backgroundColor: colors.services.warning }}>
            <CardHeader className="py-3 rounded-none" style={{ backgroundColor: colors.services.warning2 }}>
              <CardTitle className="text-white text-sm">Расписание не активно</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm" style={{ color: '#0B344E' }}>
                Обратите внимание, что пока вы не включите расписание на странице устройства, оно не будет действовать.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Action buttons */}
        <div className="flex gap-2 mb-4">
          <Button
            variant="outline"
            className="flex-1 rounded-none"
            disabled={!hasSelection}
            onClick={clearSelection}
            style={{ borderColor: colors.services.warning2, color: colors.services.warning2 }}
          >
            <X className="h-4 w-4 mr-2" />
            Очистить
          </Button>
          <Button
            variant="outline"
            className="flex-1 rounded-none"
            disabled={!hasSelection}
            onClick={() => { setNewTemp(defaultTemp); setTempModalOpen(true); }}
            style={{ borderColor: colors.services.success2, color: colors.services.success2 }}
          >
            <Save className="h-4 w-4 mr-2" />
            Установить °С
          </Button>
        </div>

        {/* Schedule grid */}
        <Card className="rounded-none overflow-x-auto">
          <CardContent className="pt-4">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-12 w-12 animate-spin" style={{ color: accentColor }} />
              </div>
            ) : (
              <div className="min-w-[600px]">
                <div className="flex">
                  {/* Hours column */}
                  <div className="flex flex-col">
                    <div className="h-8 flex items-center justify-center text-xs font-bold" style={{ backgroundColor: '#44474E', color: '#fff' }}>
                      часы \ дни
                    </div>
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        className="h-8 flex items-center px-2 text-xs"
                        style={{ backgroundColor: '#ffe69c', color: '#000' }}
                      >
                        {String(hour).padStart(2, '0')}:00-{String(hour + 1).padStart(2, '0')}:00
                      </div>
                    ))}
                  </div>
                  
                  {/* Days columns */}
                  {DAYS.map((dayName, dayIndex) => (
                    <div key={dayIndex} className="flex-1 flex flex-col min-w-[50px]">
                      <div className="h-8 flex items-center justify-center text-xs font-bold" style={{ backgroundColor: '#44474E', color: '#fff' }}>
                        {dayName}
                      </div>
                      {HOURS.map((hour) => (
                        <div
                          key={hour}
                          className="h-8 flex items-center justify-center text-xs font-bold cursor-pointer border border-white/20"
                          style={getCellStyle(dayIndex + 1, hour)}
                          onClick={() => handleCellClick(dayIndex + 1, hour)}
                        >
                          {schedule?.[dayIndex + 1]?.[hour] || defaultTemp}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Temperature modal */}
      <Dialog open={tempModalOpen} onOpenChange={setTempModalOpen}>
        <DialogContent className="rounded-none">
          <DialogHeader>
            <DialogTitle>Установить температуру</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="text-center text-4xl font-bold">
              {newTemp} °C
            </div>
            <Slider
              value={[newTemp]}
              onValueChange={([val]) => setNewTemp(val)}
              min={minTemp}
              max={maxTemp}
              step={step}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{minTemp} °C</span>
              <span>{maxTemp} °C</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTempModalOpen(false)} className="rounded-none">Отмена</Button>
            <Button onClick={applyTemperature} className="rounded-none" style={{ backgroundColor: colors.services.success2 }}>
              <Save className="h-4 w-4 mr-2" />
              Установить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Help modal */}
      <Dialog open={helpModalOpen} onOpenChange={setHelpModalOpen}>
        <DialogContent className="rounded-none max-w-lg">
          <DialogHeader>
            <DialogTitle>Инструкция по редактированию расписания</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-3 text-sm">
            <p><strong>1.</strong> Выберите нужные часы/дни (клетки расписания с температурой)</p>
            <p><strong>2.</strong> Нажмите «Установить», укажите необходимую температуру</p>
            <p><strong>3.</strong> Повторяйте пункты 1 и 2 пока не будет настроено все расписание</p>
            
            <p className="font-bold mt-4">Выбор клеток:</p>
            <p><strong>1.</strong> Нажмите на любой клетке - она выделится красным цветом</p>
            <p><strong>2.</strong> Нажмите на другой клетке - все клетки между ними будут выделены синим</p>
            <p><strong>3.</strong> Можете повторить для выбора дополнительных часов</p>
            <p><strong>4.</strong> Для редактирования одной клетки - нажмите по ней два раза</p>
          </div>
          <DialogFooter>
            <Button onClick={() => setHelpModalOpen(false)} className="rounded-none" style={{ backgroundColor: colors.services.success2 }}>
              Хорошо, приступим
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
