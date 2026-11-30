import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  LayoutGrid,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

type LoginMode = 'login' | 'reset' | 'update_password';

interface LoginPageProps {
  initialMode?: LoginMode;
  onLoginSuccess?: (session?: Session | null) => void;
  onPasswordUpdated?: () => void;
  onCancelRecovery?: () => void | Promise<void>;
  onEnterDemo?: () => void;
  onEnterAdminDemo?: () => void;
  onOpenAllScreens?: () => void;
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos. Confira seus dados e tente novamente.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Este e-mail ainda não foi confirmado. Verifique sua caixa de entrada.';
  }
  if (lower.includes('expired') || lower.includes('otp_expired') || lower.includes('invalid')) {
    return 'Este link de recuperação expirou ou já foi usado. Solicite um novo link ou entre no modo de demonstração.';
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return 'Muitas tentativas seguidas. Aguarde alguns minutos antes de tentar de novo.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';
  }
  return 'Não foi possível entrar agora. Confira seus dados e tente novamente.';
}

export const LoginPage: React.FC<LoginPageProps> = ({
  initialMode = 'login',
  onLoginSuccess,
  onPasswordUpdated,
  onCancelRecovery,
  onEnterDemo,
  onEnterAdminDemo,
  onOpenAllScreens,
}) => {
  const [mode, setMode] = useState<LoginMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const searchParams = new URLSearchParams(window.location.search);
    const urlError =
      hashParams.get('error_description') ||
      hashParams.get('error') ||
      searchParams.get('error_description') ||
      searchParams.get('error');

    if (urlError) {
      setErrorMessage(translateAuthError(urlError));
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Informe um endereço de e-mail válido.');
      return;
    }

    if (!password) {
      setErrorMessage('Informe sua senha de acesso.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      if (onEnterDemo) {
        onEnterDemo();
        return;
      }
      onLoginSuccess?.(null);
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(translateAuthError(error.message));
        return;
      }

      if (data.session) {
        onLoginSuccess?.(data.session);
      }
    } catch {
      setErrorMessage(
        'Erro inesperado ao tentar entrar. Tente novamente em instantes.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Informe o e-mail cadastrado para receber o link de redefinição.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage(
        'A redefinição por e-mail depende da conexão ativa com o Supabase. Solicite a troca de senha à administração do sistema.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: window.location.origin,
      });

      if (error) {
        setErrorMessage(translateAuthError(error.message));
        return;
      }

      setSuccessMessage(
        'Se este e-mail estiver cadastrado, enviaremos as instruções para criar uma nova senha.'
      );
    } catch {
      setErrorMessage('Não foi possível enviar o pedido agora. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (newPassword.length < 6) {
      setErrorMessage('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrorMessage('As duas senhas digitadas não coincidem.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage('Conexão Supabase indisponível para atualizar a senha.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setErrorMessage(translateAuthError(error.message));
        return;
      }

      if (typeof window !== 'undefined' && window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }

      onPasswordUpdated?.();
    } catch {
      setErrorMessage('Não foi possível atualizar a senha agora. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = (nextMode: LoginMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F3F2EE] text-[#172A30] font-dm flex flex-col md:grid md:grid-cols-12">
      {/* Left Institutional Panel */}
      <section className="md:col-span-5 bg-[#0F3A45] text-white px-6 py-10 sm:px-10 sm:py-12 md:px-10 lg:px-14 flex flex-col justify-center">
        <div className="space-y-6 md:space-y-8 max-w-md">
          <img
            src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-negativo.svg"
            alt="O Meu Paciente"
            className="h-10 md:h-11 w-auto object-contain"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold font-jakarta leading-[1.25] tracking-tight text-white [text-wrap:balance]">
            Cuidado que começa antes da consulta.
          </h1>
        </div>
      </section>

      {/* Right Authentication Area */}
      <main className="md:col-span-7 flex-1 flex items-center justify-center px-5 py-10 sm:px-8 lg:px-16">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-6 sm:p-8 space-y-6">
            {/* Form Header */}
            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
                {mode === 'login'
                  ? 'Entrar no painel'
                  : mode === 'update_password'
                    ? 'Definir nova senha'
                    : 'Recuperar senha'}
              </h2>
              <p className="text-sm text-[#586870] leading-relaxed">
                {mode === 'login'
                  ? 'Use o e-mail e a senha do seu consultório para acessar.'
                  : mode === 'update_password'
                    ? 'Escolha sua nova senha de acesso para continuar para o painel.'
                    : 'Informe seu e-mail cadastrado para receber o link de nova senha.'}
              </p>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FDF2F0] border border-[#E5C1B8] text-[#A3302B] text-xs sm:text-[13px] leading-relaxed font-medium"
              >
                {errorMessage}
              </div>
            )}

            {/* Success Alert */}
            {successMessage && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-[#EAEFEA] border border-[#C6D8CC] text-[#3B5C51] text-xs sm:text-[13px] leading-relaxed font-medium flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                {/* Email Field */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-[#172A30] font-jakarta"
                  >
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#7F8C91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nome@consultorio.com.br"
                      required
                      className="w-full h-12 pl-10 pr-4 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] focus:ring-3 focus:ring-[#2A6478]/20 rounded-xl text-sm text-[#172A30] placeholder-[#7F8C91] outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-[#172A30] font-jakarta"
                    >
                      Senha
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="text-xs font-medium text-[#2A6478] hover:text-[#0F3A45] hover:underline cursor-pointer"
                    >
                      Esqueci minha senha
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7F8C91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Digite sua senha"
                      required
                      className="w-full h-12 pl-10 pr-12 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] focus:ring-3 focus:ring-[#2A6478]/20 rounded-xl text-sm text-[#172A30] placeholder-[#7F8C91] outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-[#586870] hover:text-[#172A30] hover:bg-[#EBEAE5] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 bg-[#0F3A45] hover:bg-[#1A4D5B] disabled:opacity-60 text-white font-jakarta font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isSubmitting ? 'Entrando…' : 'Entrar no painel'}</span>
                    {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </form>
            ) : mode === 'update_password' ? (
              <form onSubmit={handleUpdatePasswordSubmit} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <label
                    htmlFor="new-password"
                    className="block text-xs font-semibold text-[#172A30] font-jakarta"
                  >
                    Nova senha
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7F8C91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo de 6 caracteres"
                      required
                      className="w-full h-12 pl-10 pr-12 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] focus:ring-3 focus:ring-[#2A6478]/20 rounded-xl text-sm text-[#172A30] placeholder-[#7F8C91] outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-[#586870] hover:text-[#172A30] hover:bg-[#EBEAE5] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="confirm-new-password"
                    className="block text-xs font-semibold text-[#172A30] font-jakarta"
                  >
                    Confirmar nova senha
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#7F8C91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="confirm-new-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Repita a nova senha"
                      required
                      className="w-full h-12 pl-10 pr-4 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] focus:ring-3 focus:ring-[#2A6478]/20 rounded-xl text-sm text-[#172A30] placeholder-[#7F8C91] outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="pt-2 space-y-2.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 bg-[#0F3A45] hover:bg-[#1A4D5B] disabled:opacity-60 text-white font-jakarta font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isSubmitting ? 'Salvando…' : 'Salvar nova senha e entrar'}</span>
                    {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onCancelRecovery?.();
                      switchMode('login');
                    }}
                    className="w-full h-11 bg-[#EBEAE5] hover:bg-[#E0DFDA] text-[#172A30] font-jakarta font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Voltar para o login
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold text-[#172A30] font-jakarta"
                  >
                    E-mail cadastrado
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#7F8C91] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nome@consultorio.com.br"
                      required
                      className="w-full h-12 pl-10 pr-4 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] focus:ring-3 focus:ring-[#2A6478]/20 rounded-xl text-sm text-[#172A30] placeholder-[#7F8C91] outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="pt-2 space-y-2.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 bg-[#0F3A45] hover:bg-[#1A4D5B] disabled:opacity-60 text-white font-jakarta font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {isSubmitting ? 'Enviando…' : 'Enviar link de recuperação'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="w-full h-11 bg-[#EBEAE5] hover:bg-[#E0DFDA] text-[#172A30] font-jakarta font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Voltar para o login
                  </button>
                </div>
              </form>
            )}

            {/* Preview / Local Demo Entry (shown when Supabase env vars are absent or in dev preview) */}
            {(onEnterDemo || onEnterAdminDemo || onOpenAllScreens) && (
              <div className="pt-5 border-t border-[#E0DFDA] space-y-2.5">
                <p className="text-xs text-[#586870] leading-relaxed">
                  {!isSupabaseConfigured ? (
                    <>
                      Ambiente de visualização sem conexão Supabase configurada.
                      Para validar com usuários reais, defina{' '}
                      <span className="font-mono text-[#172A30]">VITE_SUPABASE_URL</span>{' '}
                      e{' '}
                      <span className="font-mono text-[#172A30]">VITE_SUPABASE_ANON_KEY</span>.
                    </>
                  ) : (
                    'Modo de visualização (preview): acesse o painel com dados fictícios sem precisar de senha.'
                  )}
                </p>
                {onEnterDemo && (
                  <button
                    type="button"
                    onClick={onEnterDemo}
                    className="w-full h-11 bg-[#EBEAE5] hover:bg-[#E0DFDA] text-[#0F3A45] font-jakarta font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Entrar no painel de demonstração</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                {(onEnterAdminDemo || onOpenAllScreens) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {onEnterAdminDemo && (
                      <button
                        type="button"
                        onClick={onEnterAdminDemo}
                        className="h-10 px-3 bg-white hover:bg-[#EBEAE5] border border-[#E0DFDA] text-[#0F3A45] font-jakarta font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#2A6478]" />
                        <span>Entrar como Admin</span>
                      </button>
                    )}
                    {onOpenAllScreens && (
                      <button
                        type="button"
                        onClick={onOpenAllScreens}
                        className="h-10 px-3 bg-white hover:bg-[#EBEAE5] border border-[#E0DFDA] text-[#0F3A45] font-jakarta font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <LayoutGrid className="w-3.5 h-3.5 text-[#2A6478]" />
                        <span>Ver todas as telas</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-center text-xs text-[#586870]">
            O acesso de pacientes é feito exclusivamente pelo link individual
            enviado pelo consultório.
          </p>
        </div>
      </main>
    </div>
  );
};
