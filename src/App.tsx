import { useEffect, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import Dashboard from './Dashboard';
import { LoginPage } from './pages/LoginPage';
import { PatientPage } from './pages/patient/PatientPage';
import { ProjectScreensPage } from './pages/ProjectScreensPage';
import { PatientMobileAppPage } from './pages/PatientMobileAppPage';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';

const DEMO_AUTH_KEY = 'omp_demo_authenticated';

function readDemoAuth(): boolean {
  try {
    return window.sessionStorage.getItem(DEMO_AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const navigate = useNavigate();
  const canUseDemo = !isSupabaseConfigured || import.meta.env.DEV;
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(!isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const [isPlatformAdmin, setIsPlatformAdmin] = useState<boolean>(false);
  const [demoAuthenticated, setDemoAuthenticated] = useState<boolean>(() =>
    canUseDemo ? readDemoAuth() : false
  );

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

  const handleEnterDemo = () => {
    try {
      window.sessionStorage.setItem(DEMO_AUTH_KEY, 'true');
    } catch {
      // Ignore storage failures
    }
    setIsPasswordRecovery(false);
    setDemoAuthenticated(true);
  };

  const handleEnterAdminDemo = () => {
    handleEnterDemo();
    navigate('/admin');
  };

  const handleOpenAllScreens = () => {
    navigate('/telas');
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setSession(null);
    }
    try {
      window.sessionStorage.removeItem(DEMO_AUTH_KEY);
    } catch {
      // Ignore storage failures
    }
    setIsPasswordRecovery(false);
    setIsPlatformAdmin(false);
    setDemoAuthenticated(false);
  };

  const isAuthenticated = isSupabaseConfigured
    ? Boolean(session) || (canUseDemo && demoAuthenticated)
    : demoAuthenticated;

  const showLoginScreen = !isAuthenticated || (isPasswordRecovery && !demoAuthenticated);

  const protectedFallback = !authChecked ? (
    <div className="min-h-[100dvh] bg-[#F3F2EE] flex items-center justify-center">
      <div
        role="status"
        aria-label="Verificando acesso"
        className="w-8 h-8 border-3 border-[#E0DFDA] border-t-[#0F3A45] rounded-full animate-spin"
      />
    </div>
  ) : showLoginScreen ? (
    <LoginPage
      initialMode={isPasswordRecovery ? 'update_password' : 'login'}
      onLoginSuccess={(nextSession) => {
        setIsPasswordRecovery(false);
        if (nextSession) {
          setSession(nextSession);
        } else if (canUseDemo) {
          handleEnterDemo();
        }
      }}
      onPasswordUpdated={() => {
        setIsPasswordRecovery(false);
      }}
      onCancelRecovery={handleSignOut}
      onEnterDemo={canUseDemo ? handleEnterDemo : undefined}
      onEnterAdminDemo={canUseDemo ? handleEnterAdminDemo : undefined}
      onOpenAllScreens={canUseDemo ? handleOpenAllScreens : undefined}
    />
  ) : (
    <Dashboard
      userEmail={session?.user?.email ?? null}
      isPlatformAdmin={isPlatformAdmin}
      showDevShortcuts={canUseDemo}
      onSignOut={handleSignOut}
    />
  );

  return (
    <Routes>
      <Route path="/app-paciente" element={<PatientMobileAppPage />} />
      <Route path="/app" element={<PatientMobileAppPage />} />
      <Route path="/p/:token" element={<PatientPage />} />
      <Route path="/telas" element={<ProjectScreensPage initialScreen="overview" />} />
      <Route
        path="/admin"
        element={
          isAuthenticated ? (
            <ProjectScreensPage initialScreen="admin" onSignOut={handleSignOut} />
          ) : (
            protectedFallback
          )
        }
      />
      <Route path="/*" element={protectedFallback} />
    </Routes>
  );
}
