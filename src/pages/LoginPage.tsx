import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  LayoutGrid,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

type LoginMode = 'login' | 'update_password';

interface LoginPageProps {
  initialMode?: LoginMode;
  onLoginSuccess?: (session?: Session | null) => void;
  onDemoLogin?: () => void;
  onPasswordUpdated?: () => void;
  onCancelRecovery?: () => void | Promise<void>;
  onBackToHome?: () => void;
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
    return 'Este link de acesso expirou ou já foi utilizado. Solicite um novo link ao suporte.';
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return 'Muitas tentativas seguidas. Aguarde alguns minutos antes de tentar novamente.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.';
  }
  return 'Não foi possível entrar agora. Confira seus dados e tente novamente.';
}

export const LoginPage: React.FC<LoginPageProps> = ({
  initialMode = 'login',
  onLoginSuccess,
  onDemoLogin,
  onPasswordUpdated,
  onCancelRecovery,
  onBackToHome,
}) => {
  const navigate = useNavigate();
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
      setErrorMessage('Serviço de autenticação temporariamente indisponível.');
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
      setErrorMessage('Conexão indisponível para atualizar a senha.');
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

      setSuccessMessage('Senha atualizada com sucesso! Redirecionando...');
      onPasswordUpdated?.();
    } catch {
      setErrorMessage('Não foi possível atualizar a senha agora. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F3F2EE] text-[#172A30] font-dm flex flex-col md:grid md:grid-cols-12 selection:bg-[#9DB2A9] selection:text-[#0A2E36]">
      {/* Left Institutional Panel (Coluna 1) */}
      <section className="md:col-span-5 bg-[#0F3A45] text-white px-6 py-10 sm:px-10 sm:py-12 md:px-10 lg:px-14 flex flex-col justify-between">
        <div>
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 text-xs text-[#9DB2A9] hover:text-white transition-colors cursor-pointer mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao início</span>
          </button>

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
            <p className="text-sm text-[#C5D5D2] leading-relaxed">
              Acesso exclusivo para profissionais de saúde e secretárias autorizadas.
            </p>
          </div>
        </div>

        <div className="pt-8 text-xs text-[#7FA6A1] font-dm">
          Plataforma de acolhimento e pré-consulta médica.
        </div>
      </section>

      {/* Right Authentication Area (Coluna 2) */}
      <main className="md:col-span-7 flex-1 flex items-center justify-center px-5 py-10 sm:px-8 lg:px-16">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
            {/* Form Header */}
            <div className="space-y-2">
              <h2 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
                {mode === 'login' ? 'Entrar no painel' : 'Definir nova senha'}
              </h2>
              <p className="text-sm text-[#586870] leading-relaxed">
                {mode === 'login'
                  ? 'Use o e-mail e a senha cadastrados pela clínica para acessar.'
                  : 'Escolha sua nova senha de acesso para continuar.'}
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
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#172A30] font-jakarta"
                  >
                    Senha
                  </label>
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
                    className="w-full h-12 bg-[#0F3A45] hover:bg-[#1A4D5B] disabled:opacity-60 text-white font-jakarta font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <span>{isSubmitting ? 'Entrando…' : 'Entrar no painel'}</span>
                    {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </form>
            ) : (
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
                    className="w-full h-12 bg-[#0F3A45] hover:bg-[#1A4D5B] disabled:opacity-60 text-white font-jakarta font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <span>{isSubmitting ? 'Salvando…' : 'Salvar nova senha e entrar'}</span>
                    {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onCancelRecovery?.();
                      setMode('login');
                    }}
                    className="w-full h-11 bg-[#EBEAE5] hover:bg-[#E0DFDA] text-[#172A30] font-jakarta font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Voltar para o login
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Quick Access to Preview & All Screens */}
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7F8C91] font-dm">
                Acesso de Pré-visualização
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#EAEFEA] text-[#3B5C51] font-mono font-bold">
                Todas as telas
              </span>
            </div>

            <p className="text-xs text-[#586870] leading-relaxed">
              Explore o catálogo completo de telas do projeto ou acesse o painel em modo demonstração:
            </p>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigate('/telas')}
                className="w-full h-11 bg-white hover:bg-[#F3F2EE] border border-[#2A6478] text-[#0F3A45] font-jakarta font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <LayoutGrid className="w-4 h-4 text-[#2A6478]" />
                <span>Ver catálogo de telas (/telas)</span>
              </button>

              {onDemoLogin && (
                <button
                  type="button"
                  onClick={onDemoLogin}
                  className="w-full h-10 bg-[#EAEFEA] hover:bg-[#DDE7DE] border border-[#C6D8CC] text-[#3B5C51] font-jakarta font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Eye className="w-4 h-4 text-[#3B5C51]" />
                  <span>Entrar no painel sem senha (modo teste/preview)</span>
                </button>
              )}
            </div>
          </div>

          <div className="text-center space-y-2">
            <p className="text-xs text-[#586870]">
              O acesso de pacientes é feito exclusivamente pelo link individual enviado pelo consultório.
            </p>
            <div>
              <button
                type="button"
                onClick={handleBack}
                className="text-xs text-[#0F3A45] hover:underline cursor-pointer font-medium"
              >
                ← Voltar à página inicial
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
