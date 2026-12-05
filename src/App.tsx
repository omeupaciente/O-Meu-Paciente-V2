import { useEffect, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import Dashboard from './Dashboard';
import { LoginPage } from './pages/LoginPage';
import { NeutralHomePage } from './pages/NeutralHomePage';
import { PatientPage } from './pages/patient/PatientPage';
import { ProjectScreensPage } from './pages/ProjectScreensPage';
import { PatientMobileAppPage } from './pages/PatientMobileAppPage';
import { DiabetesAppExperiencePage } from './pages/DiabetesAppExperiencePage';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';

export default function App() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(!isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const [isPlatformAdmin, setIsPlatformAdmin] = useState<boolean>(false);
  const [isDemoAuth, setIsDemoAuth] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem('omp_demo_authenticated') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecked(true);
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (isMounted) {
          setSession(data.session);
          setAuthChecked(true);
        }
      })
      .catch(() => {
        if (isMounted) {
          setAuthChecked(true);
        }
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (isMounted) {
        setSession(nextSession);
        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        } else if (event === 'SIGNED_OUT') {
          setIsPasswordRecovery(false);
          setIsPlatformAdmin(false);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !session?.user?.id) {
      setIsPlatformAdmin(false);
      return;
    }

    let isMounted = true;
    supabase
      .from('platform_admins')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(
        ({ data, error }) => {
          if (isMounted) {
            setIsPlatformAdmin(!error && Boolean(data));
          }
        },
        () => {
          if (isMounted) {
            setIsPlatformAdmin(false);
          }
        }
      );

    return () => {
      isMounted = false;
    };
  }, [session?.user?.id]);

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setSession(null);
    }
    try {
      window.sessionStorage.removeItem('omp_demo_authenticated');
    } catch {
      // Ignore storage errors
    }
    setIsDemoAuth(false);
    setIsPasswordRecovery(false);
    setIsPlatformAdmin(false);
    navigate('/');
  };

  const handleLoginSuccess = (nextSession?: Session | null) => {
    setIsPasswordRecovery(false);
    if (nextSession) {
      setSession(nextSession);
    }
    navigate('/');
  };

  const handleDemoLogin = () => {
    try {
      window.sessionStorage.setItem('omp_demo_authenticated', 'true');
    } catch {
      // Ignore storage errors
    }
    setIsDemoAuth(true);
    navigate('/');
  };

  const isAuthenticated = Boolean(session) || isDemoAuth;

  const loadingSpinner = (
    <div className="min-h-[100dvh] bg-[#F3F2EE] flex items-center justify-center">
      <div
        role="status"
        aria-label="Verificando acesso"
        className="w-8 h-8 border-3 border-[#E0DFDA] border-t-[#0F3A45] rounded-full animate-spin"
      />
    </div>
  );

  if (!authChecked) {
    return loadingSpinner;
  }

  const activeEmail = session?.user?.email ?? (isDemoAuth ? 'equipe@consultorio.com.br' : null);
  const activeIsAdmin = isPlatformAdmin || isDemoAuth;

  return (
    <Routes>
      {/* Patient mobile views */}
      <Route path="/app-paciente" element={<PatientMobileAppPage />} />
      <Route path="/app" element={<PatientMobileAppPage />} />
      <Route path="/carmen" element={<PatientMobileAppPage />} />
      <Route path="/p/:token" element={<PatientPage />} />

      {/* Direct Medical Diabetes Panel routes */}
      <Route
        path="/diabetes"
        element={
          <Dashboard
            initialNav="diabetes"
            userEmail={activeEmail || 'dra.carolina@consultorio.com.br'}
            isPlatformAdmin={activeIsAdmin}
            showDevShortcuts={true}
            onSignOut={handleSignOut}
          />
        }
      />
      <Route
        path="/painel-diabetes"
        element={
          <Dashboard
            initialNav="diabetes"
            userEmail={activeEmail || 'dra.carolina@consultorio.com.br'}
            isPlatformAdmin={activeIsAdmin}
            showDevShortcuts={true}
            onSignOut={handleSignOut}
          />
        }
      />

      {/* Screen catalog (prototypes gallery) */}
      <Route path="/telas" element={<ProjectScreensPage initialScreen="overview" onSignOut={handleSignOut} />} />

      {/* Login Screen */}
      <Route
        path="/login"
        element={
          isAuthenticated && !isPasswordRecovery ? (
            <Dashboard
              userEmail={activeEmail}
              isPlatformAdmin={activeIsAdmin}
              showDevShortcuts={true}
              onSignOut={handleSignOut}
            />
          ) : (
            <LoginPage
              initialMode={isPasswordRecovery ? 'update_password' : 'login'}
              onLoginSuccess={handleLoginSuccess}
              onDemoLogin={handleDemoLogin}
              onPasswordUpdated={() => setIsPasswordRecovery(false)}
              onCancelRecovery={handleSignOut}
              onBackToHome={() => navigate('/')}
            />
          )
        }
      />

      {/* Admin Protected Route */}
      <Route
        path="/admin"
        element={
          isAuthenticated ? (
            <ProjectScreensPage initialScreen="admin" onSignOut={handleSignOut} />
          ) : (
            <LoginPage
              onLoginSuccess={handleLoginSuccess}
              onDemoLogin={handleDemoLogin}
              onBackToHome={() => navigate('/')}
            />
          )
        }
      />

      {/* Root Route: Neutral home when logged out, Dashboard when logged in */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Dashboard
              userEmail={activeEmail}
              isPlatformAdmin={activeIsAdmin}
              showDevShortcuts={true}
              onSignOut={handleSignOut}
            />
          ) : (
            <NeutralHomePage />
          )
        }
      />

      {/* Fallback */}
      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <Dashboard
              userEmail={activeEmail}
              isPlatformAdmin={activeIsAdmin}
              showDevShortcuts={true}
              onSignOut={handleSignOut}
            />
          ) : (
            <NeutralHomePage />
          )
        }
      />
    </Routes>
  );
}
