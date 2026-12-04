import React, { useState } from 'react';
import { Download, Share2, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'outline' | 'compact' | 'light';
  label?: string;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  label = 'Baixar app no celular',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running standalone on mobile, hide the button
  if (isInstalled) {
    return null;
  }

  // Styles based on variant
  const getButtonClass = () => {
    if (variant === 'compact') {
      return 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold font-jakarta bg-[#E5ECEF] text-[#0F3A45] hover:bg-[#D5E1E6] transition-all cursor-pointer shadow-2xs';
    }
    if (variant === 'light') {
      return 'inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold font-jakarta bg-white text-[#0F3A45] hover:bg-[#F3F2EE] border border-[#C5D5D2] transition-all cursor-pointer shadow-xs';
    }
    if (variant === 'outline') {
      return 'inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold font-jakarta border border-[#0F3A45] text-[#0F3A45] hover:bg-[#0F3A45]/5 transition-all cursor-pointer';
    }
    return 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold font-jakarta bg-[#0F3A45] text-white hover:bg-[#164653] transition-all cursor-pointer shadow-xs';
  };

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${getButtonClass()} ${className}`}
        title="Instalar o aplicativo na tela inicial do celular"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>

      {/* Guia de instalação para iOS Safari ou quando o navegador não suporta beforeinstallprompt nativo */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl text-[#172A30] font-dm space-y-4 relative">
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-[#586870] hover:text-[#172A30] hover:bg-[#F3F2EE] cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E5ECEF] text-[#0F3A45] flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold font-jakarta text-[#0F3A45]">
                  Instalar no Celular
                </h3>
                <p className="text-xs text-[#586870]">
                  Funciona como um aplicativo nativo
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs leading-relaxed text-[#405159] bg-[#FBFBF9] p-3.5 rounded-xl border border-[#E0DFDA]">
              {isIOS ? (
                <>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0F3A45] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      No navegador <strong>Safari</strong> do seu iPhone ou iPad, toque no botão{' '}
                      <strong>Compartilhar</strong> (<Share2 className="w-3.5 h-3.5 inline mx-0.5 text-[#0F3A45]" />) na barra inferior.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0F3A45] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Role para baixo e toque em{' '}
                      <strong>Adicionar à Tela de Início</strong> (<PlusSquare className="w-3.5 h-3.5 inline mx-0.5 text-[#0F3A45]" />).
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0F3A45] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Confirme em <strong>Adicionar</strong> no canto superior direito. O ícone aparecerá na sua tela de aplicativos!
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0F3A45] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      No <strong>Chrome</strong> ou navegador do seu celular, abra o menu (três pontinhos no canto superior).
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0F3A45] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Toque em <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0F3A45] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Pronto! O aplicativo abrirá em tela cheia com acesso instantâneo sem precisar abrir o navegador.
                    </span>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 rounded-xl bg-[#0F3A45] text-white font-jakarta text-xs font-bold hover:bg-[#164653] transition-colors cursor-pointer"
            >
              Entendi, obrigado!
            </button>
          </div>
        </div>
      )}
    </>
  );
};
