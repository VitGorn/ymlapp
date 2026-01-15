import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { authApi } from '@/lib/api';
import toaster from '@/components/ui/toaster-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2, Mail, Lock, User, ArrowLeft, KeyRound } from 'lucide-react';

const STAGE = {
  EMAIL: 'email',
  PASSWORD: 'password',
  ACTIVATION: 'activation',
  RESET_PASSWORD: 'reset_password',
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { colors, isDark } = useTheme();

  const [stage, setStage] = useState(STAGE.EMAIL);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [isActivated, setIsActivated] = useState(false);

  const handleCheckEmail = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toaster.danger('Ошибка', 'Введите email');
      return;
    }

    setLoading(true);
    try {
      const result = await authApi.checkEmail(email);
      if (result.ok === 0) {
        toaster.danger('Ошибка', result.error || 'Не удалось проверить email');
        return;
      }

      setIsNewUser(result.isNew);
      setIsActivated(result.isActivatedUser);
      setStage(STAGE.PASSWORD);
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось проверить email');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!password) {
      toaster.danger('Ошибка', 'Введите пароль');
      return;
    }

    if (isNewUser && password !== confirmPassword) {
      toaster.danger('Ошибка', 'Пароли не совпадают');
      return;
    }

    if (isNewUser && !name.trim()) {
      toaster.danger('Ошибка', 'Введите имя');
      return;
    }

    setLoading(true);
    try {
      const result = await authApi.login(email, password, code, name);
      
      if (result.ok === 0) {
        if (result.error && result.error.includes('активирован')) {
          setStage(STAGE.ACTIVATION);
          toaster.warning('Активация', 'Нужно активировать аккаунт');
        } else {
          toaster.danger('Ошибка', result.error || 'Неверный логин или пароль');
        }
        return;
      }

      login(email, result.userName, result.authKey);
      toaster.success('Успешно', 'Вы вошли в систему!');
      navigate('/devices');
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestActivation = async () => {
    setLoading(true);
    try {
      const result = await authApi.requestActivation(email);
      if (result.ok === 1) {
        toaster.success('Отправлено', 'Письмо с кодом активации отправлено на ' + email);
      } else {
        toaster.danger('Ошибка', result.error || 'Не удалось отправить письмо');
      }
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось отправить письмо');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPasswordReset = async () => {
    setLoading(true);
    try {
      const result = await authApi.requestPasswordReset(email);
      if (result.ok === 1) {
        toaster.success('Отправлено', 'Письмо с кодом восстановления отправлено');
        setStage(STAGE.RESET_PASSWORD);
      } else {
        toaster.danger('Ошибка', result.error || 'Не удалось отправить письмо');
      }
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось отправить письмо');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    
    if (!code.trim()) {
      toaster.danger('Ошибка', 'Введите код из письма');
      return;
    }

    if (password !== confirmPassword) {
      toaster.danger('Ошибка', 'Пароли не совпадают');
      return;
    }

    setLoading(true);
    try {
      const result = await authApi.passwordReset(code, password);
      if (result.ok === 1) {
        toaster.success('Успешно', 'Пароль изменен. Теперь вы можете войти');
        setStage(STAGE.PASSWORD);
        setCode('');
      } else {
        toaster.danger('Ошибка', result.error || 'Не удалось изменить пароль');
      }
    } catch (error) {
      toaster.danger('Ошибка', 'Не удалось изменить пароль');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    setStage(STAGE.EMAIL);
    setPassword('');
    setConfirmPassword('');
    setCode('');
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: colors.mainBackground }}
    >
      <Card className="w-full max-w-md shadow-lg" data-testid="login-card">
        {/* Logo */}
        <div className="flex justify-center pt-8 pb-4">
          <div className="text-3xl font-bold" style={{ color: colors.services.info2 }}>
            YML Control
          </div>
        </div>

        {/* Email Stage */}
        {stage === STAGE.EMAIL && (
          <>
            <CardHeader>
              <CardTitle className="text-center">Авторизация</CardTitle>
              <CardDescription className="text-center">
                Введите ваш email для входа или регистрации
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCheckEmail} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-9"
                      data-testid="email-input"
                      disabled={loading}
                    />
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={loading}
                  data-testid="check-email-btn"
                  style={{ backgroundColor: colors.services.info2 }}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Продолжить'
                  )}
                </Button>
              </form>
            </CardContent>
          </>
        )}

        {/* Password Stage */}
        {stage === STAGE.PASSWORD && (
          <>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={goBack}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <CardTitle>{isNewUser ? 'Регистрация' : 'Вход'}</CardTitle>
                  <CardDescription>{email}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                {isNewUser && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Ваше имя</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="name"
                        type="text"
                        placeholder="Имя"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-9"
                        data-testid="name-input"
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="password">Пароль</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Пароль"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-9"
                      data-testid="password-input"
                      disabled={loading}
                    />
                  </div>
                </div>

                {isNewUser && (
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="Подтвердите пароль"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="pl-9"
                        data-testid="confirm-password-input"
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}

                {isNewUser && (
                  <div className="space-y-2">
                    <Label htmlFor="code">Код активации (если есть)</Label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="code"
                        type="text"
                        placeholder="Код из письма"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="pl-9"
                        data-testid="code-input"
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={loading}
                  data-testid="login-btn"
                  style={{ backgroundColor: colors.services.success2 }}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    isNewUser ? 'Зарегистрироваться' : 'Войти'
                  )}
                </Button>

                {!isNewUser && (
                  <Button
                    type="button"
                    variant="link"
                    className="w-full text-sm"
                    onClick={handleRequestPasswordReset}
                    disabled={loading}
                    data-testid="forgot-password-btn"
                  >
                    Забыли пароль?
                  </Button>
                )}
              </form>
            </CardContent>
          </>
        )}

        {/* Activation Stage */}
        {stage === STAGE.ACTIVATION && (
          <>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={goBack}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <CardTitle>Активация</CardTitle>
                  <CardDescription>{email}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Ваш аккаунт не активирован. Введите код из письма или запросите новый.
              </p>
              <div className="space-y-2">
                <Label htmlFor="activationCode">Код активации</Label>
                <Input
                  id="activationCode"
                  type="text"
                  placeholder="Код из письма"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  data-testid="activation-code-input"
                  disabled={loading}
                />
              </div>
              <Button 
                className="w-full"
                onClick={() => setStage(STAGE.PASSWORD)}
                disabled={loading}
                style={{ backgroundColor: colors.services.success2 }}
              >
                Продолжить с кодом
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleRequestActivation}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Отправить код повторно'
                )}
              </Button>
            </CardContent>
          </>
        )}

        {/* Reset Password Stage */}
        {stage === STAGE.RESET_PASSWORD && (
          <>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={goBack}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <CardTitle>Сброс пароля</CardTitle>
                  <CardDescription>{email}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="resetCode">Код из письма</Label>
                  <Input
                    id="resetCode"
                    type="text"
                    placeholder="Код"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    data-testid="reset-code-input"
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Новый пароль</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="Новый пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    data-testid="new-password-input"
                    disabled={loading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmNewPassword">Подтвердите пароль</Label>
                  <Input
                    id="confirmNewPassword"
                    type="password"
                    placeholder="Подтвердите пароль"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    data-testid="confirm-new-password-input"
                    disabled={loading}
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={loading}
                  style={{ backgroundColor: colors.services.success2 }}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Сменить пароль'
                  )}
                </Button>
              </form>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
