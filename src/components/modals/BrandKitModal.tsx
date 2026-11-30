import React, { useState } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  FileText,
  Palette,
  Layers,
  Image as ImageIcon,
  Mail,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  Info
} from 'lucide-react';

interface BrandKitModalProps {
  onClose: () => void;
}

type BrandTab = 'logos' | 'tokens' | 'tipografia' | 'icones' | 'email' | 'social';

export const BrandKitModal: React.FC<BrandKitModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<BrandTab>('logos');
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedToken(label);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const brandColors = [
    { name: 'Petróleo', hex: '#0F3A45', variable: '--cor-marca-petroleo', role: 'Cor principal da marca, fundos nobres e contrastes', textColor: '#FFFFFF' },
    { name: 'Abeto Sóbrio', hex: '#4B6B60', variable: '--cor-marca-abeto-sobrio', role: 'Acolhimento clínico, elementos de apoio e estados', textColor: '#FFFFFF' },
    { name: 'Sálvia', hex: '#9DB2A9', variable: '--cor-marca-salvia', role: 'Tons suaves, divisores, ícones e seleções', textColor: '#0F3A45' },
    { name: 'Petróleo Médio', hex: '#2A6478', variable: '--cor-marca-petroleo-medio', role: 'Bordas ativas, botões secundários e estados de foco', textColor: '#FFFFFF' },
    { name: 'Barro', hex: '#7B4A37', variable: '--cor-marca-barro', role: 'Acento caloroso, pontos de atenção humana', textColor: '#FFFFFF' },
    { name: 'Barro Claro', hex: '#C99B89', variable: '--cor-marca-barro-claro', role: 'Destaques suaves, botões de ação principal', textColor: '#172A30' },
  ];

  const neutralColors = [
    { name: 'Fundo Areia', hex: '#F3F2EE', variable: '--cor-neutro-fundo', role: 'Fundo geral sem ofuscamento visual', textColor: '#172A30' },
    { name: 'Superfície Off-white', hex: '#FBFBF9', variable: '--cor-neutro-superficie', role: 'Cartões, modais e áreas de conteúdo', textColor: '#172A30' },
    { name: 'Borda', hex: '#E0DFDA', variable: '--cor-neutro-borda', role: 'Linhas divisórias e contornos de cartões', textColor: '#172A30' },
    { name: 'Apoio', hex: '#EBEAE5', variable: '--cor-neutro-apoio', role: 'Pílulas inativas, fundos de badge e barras', textColor: '#172A30' },
    { name: 'Contorno Campo', hex: '#7F8C91', variable: '--cor-neutro-contorno-campo', role: 'Bordas de formulários em foco/ativo', textColor: '#FFFFFF' },
    { name: 'Texto Principal', hex: '#172A30', variable: '--cor-neutro-texto', role: 'Tipografia de alta legibilidade', textColor: '#FFFFFF' },
    { name: 'Texto Secundário', hex: '#586870', variable: '--cor-neutro-texto-secundario', role: 'Legendas, metadados e orientações', textColor: '#FFFFFF' },
  ];

  const stateColors = [
    { name: 'Concluído', hex: '#3B5C51', variable: '--cor-estado-concluido', role: 'Fichas recebidas, exames validados' },
    { name: 'Informação', hex: '#2A6478', variable: '--cor-estado-informacao', role: 'Avisos neutros do sistema' },
    { name: 'Atenção', hex: '#7A500C', variable: '--cor-estado-atencao', role: 'Lembretes clínicos, prazos pendentes' },
    { name: 'Crítico / Falha', hex: '#A3302B', variable: '--cor-estado-critico', role: 'Falha técnica, alergias severas' },
  ];

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-[#E0DFDA] rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col font-dm">
        {/* Header */}
        <div className="bg-[#0F3A45] text-white p-6 border-b border-[#2A6478] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <img
              src="/brand/o-meu-paciente-marca/logo/svg/simbolo-negativo.svg"
              alt="Símbolo"
              className="w-10 h-10 object-contain drop-shadow"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-jakarta text-white tracking-tight">
                  Itens de Marca & Manual v3.1
                </h2>
                <span className="bg-[#9DB2A9]/20 text-[#9DB2A9] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#9DB2A9]/30">
                  Aprovado em 08/10/2026
                </span>
              </div>
              <p className="text-xs text-[#9DB2A9] mt-0.5">
                Elo Comunicação • Identidade Visual Oficial, Logos Vetoriais, Design Tokens e Manual Completo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/brand/o-meu-paciente-marca/manual-de-marca-o-meu-paciente.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-[#C99B89] hover:bg-[#b88a78] text-[#172A30] font-jakarta font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Baixar Manual PDF (10 pág.)</span>
            </a>
            <button
              onClick={onClose}
              className="p-2 text-[#9DB2A9] hover:text-white hover:bg-[#1A4B58] rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-[#F3F2EE] border-b border-[#E0DFDA] px-6 py-2.5 flex items-center gap-2 overflow-x-auto shrink-0">
          {[
            { id: 'logos', label: '1. Logotipos & Símbolos', icon: ImageIcon },
            { id: 'tokens', label: '2. Paleta & Tokens CSS', icon: Palette },
            { id: 'tipografia', label: '3. Tipografia & Regras', icon: Layers },
            { id: 'icones', label: '4. Ícones & Favicons', icon: Smartphone },
            { id: 'email', label: '5. Assinatura de E-mail', icon: Mail },
            { id: 'social', label: '6. Avatares & Redes', icon: ExternalLink },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as BrandTab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0F3A45] text-white shadow-xs'
                    : 'text-[#586870] hover:text-[#172A30] hover:bg-[#EBEAE5]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-white">
          {/* TAB 1: LOGOS */}
          {activeTab === 'logos' && (
            <div className="space-y-6">
              <div className="bg-[#F3F2EE] p-4 rounded-2xl border border-[#E0DFDA] flex items-start gap-3">
                <Info className="w-5 h-5 text-[#2A6478] shrink-0 mt-0.5" />
                <div className="text-xs text-[#586870] leading-relaxed">
                  <strong className="text-[#172A30] block font-jakarta">Guia de Aplicação de Logotipos:</strong>
                  Use a versão <strong>Horizontal</strong> como principal (painel, site, cabeçalhos). A versão <strong>Vertical</strong> para espaços estreitos e a versão <strong>Símbolo</strong> para ícones e favicons. Todas as versões estão disponíveis em 4 variações de cor vetoriais (SVG) e PNGs de alta definição.
                </div>
              </div>

              {/* Horizontal Versions Grid */}
              <div>
                <h3 className="text-sm font-bold font-jakarta text-[#172A30] mb-3 flex items-center justify-between">
                  <span>Versão Horizontal (Principal)</span>
                  <span className="text-xs font-normal text-[#586870]">Tamanho mínimo: 120 px de largura</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Positivo (fundo claro) */}
                  <div className="border border-[#E0DFDA] rounded-2xl p-5 bg-[#FBFBF9] flex flex-col justify-between">
                    <div className="h-28 flex items-center justify-center p-4 bg-white rounded-xl border border-[#E0DFDA]">
                      <img
                        src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-positivo.svg"
                        alt="Logo Horizontal Positivo"
                        className="max-h-14 w-auto object-contain"
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs">
                      <div>
                        <strong className="text-[#172A30] block">Positivo (Padrão)</strong>
                        <span className="text-[11px] text-[#586870]">Para fundos claros (off-white, branco)</span>
                      </div>
                      <div className="flex gap-1.5">
                        <a
                          href="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-positivo.svg"
                          download="o-meu-paciente-logo-horizontal-positivo.svg"
                          className="px-2.5 py-1 bg-[#0F3A45] hover:bg-[#1A4B58] text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> SVG
                        </a>
                        <a
                          href="/brand/o-meu-paciente-marca/logo/png/logo-horizontal-positivo-1200px.png"
                          download="o-meu-paciente-logo-horizontal-positivo-1200px.png"
                          className="px-2.5 py-1 bg-[#EBEAE5] hover:bg-[#E0DFDA] text-[#172A30] rounded-lg text-[11px] font-bold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> PNG
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Negativo (fundo petróleo) */}
                  <div className="border border-[#2A6478] rounded-2xl p-5 bg-[#0F3A45] text-white flex flex-col justify-between">
                    <div className="h-28 flex items-center justify-center p-4 bg-[#0C303A] rounded-xl border border-[#2A6478]">
                      <img
                        src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-negativo.svg"
                        alt="Logo Horizontal Negativo"
                        className="max-h-14 w-auto object-contain"
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs">
                      <div>
                        <strong className="text-white block">Negativo</strong>
                        <span className="text-[11px] text-[#9DB2A9]">Para fundo petróleo (#0F3A45)</span>
                      </div>
                      <div className="flex gap-1.5">
                        <a
                          href="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-negativo.svg"
                          download="o-meu-paciente-logo-horizontal-negativo.svg"
                          className="px-2.5 py-1 bg-[#C99B89] hover:bg-[#b88a78] text-[#172A30] rounded-lg text-[11px] font-bold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> SVG
                        </a>
                        <a
                          href="/brand/o-meu-paciente-marca/logo/png/logo-horizontal-negativo-1200px.png"
                          download="o-meu-paciente-logo-horizontal-negativo-1200px.png"
                          className="px-2.5 py-1 bg-[#1A4B58] hover:bg-[#235867] text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> PNG
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Uma Cor Petróleo */}
                  <div className="border border-[#E0DFDA] rounded-2xl p-5 bg-[#FBFBF9] flex flex-col justify-between">
                    <div className="h-28 flex items-center justify-center p-4 bg-white rounded-xl border border-[#E0DFDA]">
                      <img
                        src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-uma-cor-petroleo.svg"
                        alt="Logo Horizontal 1 Cor Petróleo"
                        className="max-h-14 w-auto object-contain"
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs">
                      <div>
                        <strong className="text-[#172A30] block">Uma cor (Petróleo)</strong>
                        <span className="text-[11px] text-[#586870]">Impressão monocromática, carimbo</span>
                      </div>
                      <div className="flex gap-1.5">
                        <a
                          href="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-uma-cor-petroleo.svg"
                          download="o-meu-paciente-logo-horizontal-uma-cor-petroleo.svg"
                          className="px-2.5 py-1 bg-[#0F3A45] hover:bg-[#1A4B58] text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> SVG
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Uma Cor Offwhite */}
                  <div className="border border-[#4B6B60] rounded-2xl p-5 bg-[#4B6B60] text-white flex flex-col justify-between">
                    <div className="h-28 flex items-center justify-center p-4 bg-[#3B5C51] rounded-xl border border-[#9DB2A9]/30">
                      <img
                        src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-uma-cor-offwhite.svg"
                        alt="Logo Horizontal 1 Cor Offwhite"
                        className="max-h-14 w-auto object-contain"
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs">
                      <div>
                        <strong className="text-white block">Uma cor (Off-white)</strong>
                        <span className="text-[11px] text-[#EBEAE5]">Sobre fotos ou fundos escuros alternativos</span>
                      </div>
                      <div className="flex gap-1.5">
                        <a
                          href="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-uma-cor-offwhite.svg"
                          download="o-meu-paciente-logo-horizontal-uma-cor-offwhite.svg"
                          className="px-2.5 py-1 bg-white hover:bg-[#F3F2EE] text-[#0F3A45] rounded-lg text-[11px] font-bold flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> SVG
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Símbolo Isolado */}
              <div className="pt-4 border-t border-[#E0DFDA]">
                <h3 className="text-sm font-bold font-jakarta text-[#172A30] mb-3 flex items-center justify-between">
                  <span>Símbolo Isolado (Acolhido)</span>
                  <span className="text-xs font-normal text-[#586870]">Tamanho mínimo: 24 px</span>
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl border border-[#E0DFDA] bg-[#FBFBF9] text-center">
                    <img
                      src="/brand/o-meu-paciente-marca/logo/svg/simbolo-positivo.svg"
                      alt="Símbolo Positivo"
                      className="h-14 w-auto mx-auto mb-2 object-contain"
                    />
                    <span className="text-xs font-bold text-[#172A30] block">Positivo</span>
                    <a
                      href="/brand/o-meu-paciente-marca/logo/svg/simbolo-positivo.svg"
                      download="simbolo-positivo.svg"
                      className="text-[10px] text-[#2A6478] hover:underline font-semibold mt-1 inline-block"
                    >
                      Baixar SVG
                    </a>
                  </div>

                  <div className="p-4 rounded-xl border border-[#2A6478] bg-[#0F3A45] text-center">
                    <img
                      src="/brand/o-meu-paciente-marca/logo/svg/simbolo-negativo.svg"
                      alt="Símbolo Negativo"
                      className="h-14 w-auto mx-auto mb-2 object-contain"
                    />
                    <span className="text-xs font-bold text-white block">Negativo</span>
                    <a
                      href="/brand/o-meu-paciente-marca/logo/svg/simbolo-negativo.svg"
                      download="simbolo-negativo.svg"
                      className="text-[10px] text-[#9DB2A9] hover:underline font-semibold mt-1 inline-block"
                    >
                      Baixar SVG
                    </a>
                  </div>

                  <div className="p-4 rounded-xl border border-[#E0DFDA] bg-[#FBFBF9] text-center">
                    <img
                      src="/brand/o-meu-paciente-marca/logo/svg/simbolo-uma-cor-petroleo.svg"
                      alt="Símbolo 1 cor"
                      className="h-14 w-auto mx-auto mb-2 object-contain"
                    />
                    <span className="text-xs font-bold text-[#172A30] block">1 Cor Petróleo</span>
                    <a
                      href="/brand/o-meu-paciente-marca/logo/svg/simbolo-uma-cor-petroleo.svg"
                      download="simbolo-uma-cor-petroleo.svg"
                      className="text-[10px] text-[#2A6478] hover:underline font-semibold mt-1 inline-block"
                    >
                      Baixar SVG
                    </a>
                  </div>

                  <div className="p-4 rounded-xl border border-[#4B6B60] bg-[#4B6B60] text-center">
                    <img
                      src="/brand/o-meu-paciente-marca/logo/svg/simbolo-uma-cor-offwhite.svg"
                      alt="Símbolo 1 cor offwhite"
                      className="h-14 w-auto mx-auto mb-2 object-contain"
                    />
                    <span className="text-xs font-bold text-white block">1 Cor Off-white</span>
                    <a
                      href="/brand/o-meu-paciente-marca/logo/svg/simbolo-uma-cor-offwhite.svg"
                      download="simbolo-uma-cor-offwhite.svg"
                      className="text-[10px] text-[#EBEAE5] hover:underline font-semibold mt-1 inline-block"
                    >
                      Baixar SVG
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TOKENS */}
          {activeTab === 'tokens' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold font-jakarta text-[#172A30] mb-3">
                  Cores Principais da Marca
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {brandColors.map((c) => (
                    <div
                      key={c.name}
                      onClick={() => copyToClipboard(c.hex, c.name)}
                      className="border border-[#E0DFDA] rounded-2xl p-4 flex items-center justify-between hover:shadow-md transition-all cursor-pointer bg-white group"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl shadow-xs border border-black/10 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        ></div>
                        <div>
                          <div className="text-xs font-bold text-[#172A30] flex items-center gap-1.5 font-jakarta">
                            <span>{c.name}</span>
                            {copiedToken === c.name && (
                              <span className="text-[10px] text-[#3B5C51] font-semibold flex items-center gap-0.5">
                                <Check className="w-3 h-3" /> Copiado!
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono font-semibold text-[#2A6478]">
                            {c.hex}
                          </div>
                          <div className="text-[10px] text-[#586870] line-clamp-1">
                            {c.role}
                          </div>
                        </div>
                      </div>
                      <Copy className="w-4 h-4 text-[#586870] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold font-jakarta text-[#172A30] mb-3">
                  Cores Neutras do Sistema
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {neutralColors.map((c) => (
                    <div
                      key={c.name}
                      onClick={() => copyToClipboard(c.hex, c.name)}
                      className="border border-[#E0DFDA] rounded-2xl p-4 flex items-center justify-between hover:shadow-md transition-all cursor-pointer bg-white group"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl shadow-xs border border-black/10 shrink-0"
                          style={{ backgroundColor: c.hex }}
                        ></div>
                        <div>
                          <div className="text-xs font-bold text-[#172A30] flex items-center gap-1.5 font-jakarta">
                            <span>{c.name}</span>
                            {copiedToken === c.name && (
                              <span className="text-[10px] text-[#3B5C51] font-semibold flex items-center gap-0.5">
                                <Check className="w-3 h-3" /> Copiado!
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono font-semibold text-[#2A6478]">
                            {c.hex}
                          </div>
                          <div className="text-[10px] text-[#586870] line-clamp-1">
                            {c.role}
                          </div>
                        </div>
                      </div>
                      <Copy className="w-4 h-4 text-[#586870] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold font-jakarta text-[#172A30] mb-3">
                  Cores de Estado & Alertas Clínicos
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {stateColors.map((c) => (
                    <div
                      key={c.name}
                      onClick={() => copyToClipboard(c.hex, c.name)}
                      className="border border-[#E0DFDA] rounded-2xl p-3 flex flex-col gap-2 hover:shadow-md transition-all cursor-pointer bg-white"
                    >
                      <div
                        className="w-full h-8 rounded-lg shadow-xs border border-black/10"
                        style={{ backgroundColor: c.hex }}
                      ></div>
                      <div>
                        <strong className="text-xs text-[#172A30] block font-jakarta">{c.name}</strong>
                        <span className="text-[11px] font-mono text-[#2A6478] font-bold block">{c.hex}</span>
                        <span className="text-[10px] text-[#586870]">{c.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Raios e Formas */}
              <div className="bg-[#F3F2EE] p-5 rounded-2xl border border-[#E0DFDA]">
                <h4 className="text-xs font-bold font-jakarta text-[#172A30] uppercase tracking-wider mb-3">
                  Raios de Borda (Tokens de Geometria)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-[#E0DFDA] text-center" style={{ borderRadius: '12px' }}>
                    <div className="font-bold text-[#172A30]">12px</div>
                    <div className="text-[10px] text-[#586870]">--raio-campo</div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E0DFDA] text-center" style={{ borderRadius: '10px' }}>
                    <div className="font-bold text-[#172A30]">10px</div>
                    <div className="text-[10px] text-[#586870]">--raio-botao</div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E0DFDA] text-center" style={{ borderRadius: '12px' }}>
                    <div className="font-bold text-[#172A30]">12px</div>
                    <div className="text-[10px] text-[#586870]">--raio-cartao</div>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E0DFDA] text-center" style={{ borderRadius: '8px' }}>
                    <div className="font-bold text-[#172A30]">8px</div>
                    <div className="text-[10px] text-[#586870]">--raio-menu</div>
                  </div>
                  <div className="bg-white p-3 rounded-full border border-[#E0DFDA] text-center">
                    <div className="font-bold text-[#172A30]">999px</div>
                    <div className="text-[10px] text-[#586870]">--raio-pilula</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TIPOGRAFIA */}
          {activeTab === 'tipografia' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Font 1 */}
                <div className="border border-[#E0DFDA] rounded-2xl p-6 bg-[#FBFBF9] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#7B4A37]">
                        Títulos e Identidade
                      </span>
                      <h3 className="text-2xl font-bold font-jakarta text-[#0F3A45]">
                        Plus Jakarta Sans
                      </h3>
                    </div>
                    <span className="text-xs bg-[#EBEAE5] text-[#172A30] px-2.5 py-1 rounded-lg font-mono">
                      OFL Google Fonts
                    </span>
                  </div>

                  <p className="text-xs text-[#586870] leading-relaxed">
                    Família geométrica moderna com excelente legibilidade e presença. Utilizada em títulos, nomes de médicos, cartões de destaque e logomarca.
                  </p>

                  <div className="bg-white p-4 rounded-xl border border-[#E0DFDA] space-y-2">
                    <p className="text-xl font-bold font-jakarta text-[#172A30]">
                      Pré-Consulta Médica Inteligente
                    </p>
                    <p className="text-sm font-semibold font-jakarta text-[#2A6478]">
                      Mariana Souza Lima • Nutrologia
                    </p>
                    <p className="text-xs font-medium font-jakarta text-[#586870]">
                      ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789
                    </p>
                  </div>
                </div>

                {/* Font 2 */}
                <div className="border border-[#E0DFDA] rounded-2xl p-6 bg-[#FBFBF9] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#4B6B60]">
                        Textos, Formulários & Tabelas
                      </span>
                      <h3 className="text-2xl font-bold font-dm text-[#0F3A45]">
                        DM Sans
                      </h3>
                    </div>
                    <span className="text-xs bg-[#EBEAE5] text-[#172A30] px-2.5 py-1 rounded-lg font-mono">
                      OFL Google Fonts
                    </span>
                  </div>

                  <p className="text-xs text-[#586870] leading-relaxed">
                    Tipografia neutra, orgânica e humanizada. Desenhada especificamente para telas, garantindo alta legibilidade em formulários médicos densos e dados clínicos.
                  </p>

                  <div className="bg-white p-4 rounded-xl border border-[#E0DFDA] space-y-2">
                    <p className="text-sm text-[#172A30] leading-relaxed">
                      "Gostaria de investigar queda de cabelo intensa e fadiga nos últimos meses."
                    </p>
                    <p className="text-xs text-[#586870]">
                      Levotiroxina 50 mcg em jejum • Sono regular de 6h • Alergia a Penicilina
                    </p>
                    <p className="text-xs font-mono text-[#586870]">
                      CPF: ***.728.190-** • Data: 14/10/2026
                    </p>
                  </div>
                </div>
              </div>

              {/* Critical Rule from Manual */}
              <div className="bg-[#FEF3C7] border border-[#F59E0B] p-5 rounded-2xl flex items-start gap-4">
                <ShieldCheck className="w-6 h-6 text-[#92400E] shrink-0 mt-0.5" />
                <div className="text-xs text-[#78350F] space-y-1.5 leading-relaxed">
                  <h4 className="font-bold text-[#92400E] font-jakarta text-sm">
                    Regra Oficial do Paciente (Manual v3.1 — Item 4):
                  </h4>
                  <p>
                    <strong>No formulário do paciente, a marca que aparece com maior destaque é a do médico ou consultório.</strong> A marca <em>O Meu Paciente</em> aparece exclusivamente como assinatura técnica discreta no rodapé: <code className="bg-white/80 px-2 py-0.5 rounded font-mono text-[11px] text-[#7B4A37]">"tecnologia O Meu Paciente"</code>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ÍCONES */}
          {activeTab === 'icones' && (
            <div className="space-y-6">
              <div className="bg-[#F3F2EE] p-5 rounded-2xl border border-[#E0DFDA] flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                    Ícones para Navegador e PWA (Web & Mobile)
                  </h3>
                  <p className="text-xs text-[#586870]">
                    Ativos prontos para iPhone (Apple Touch Icon), Android (Chrome PWA) e navegadores desktop.
                  </p>
                </div>
                <a
                  href="/site.webmanifest"
                  target="_blank"
                  className="px-3 py-1.5 bg-[#0F3A45] hover:bg-[#1A4B58] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Ver site.webmanifest
                </a>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl border border-[#E0DFDA] bg-white text-center space-y-2">
                  <img src="/brand/o-meu-paciente-marca/icones/favicon-48.png" alt="Favicon" className="w-12 h-12 mx-auto" />
                  <div className="text-xs font-bold text-[#172A30]">favicon.svg / 48px</div>
                  <div className="text-[10px] text-[#586870]">Aba do Navegador</div>
                </div>

                <div className="p-4 rounded-2xl border border-[#E0DFDA] bg-white text-center space-y-2">
                  <img src="/brand/o-meu-paciente-marca/icones/apple-touch-icon-180.png" alt="Apple Touch" className="w-12 h-12 mx-auto rounded-xl shadow-xs" />
                  <div className="text-xs font-bold text-[#172A30]">apple-touch-icon</div>
                  <div className="text-[10px] text-[#586870]">iOS Tela de Início (180px)</div>
                </div>

                <div className="p-4 rounded-2xl border border-[#E0DFDA] bg-white text-center space-y-2">
                  <img src="/brand/o-meu-paciente-marca/icones/icone-app-192.png" alt="App 192" className="w-12 h-12 mx-auto rounded-2xl shadow-xs" />
                  <div className="text-xs font-bold text-[#172A30]">icone-app-192.png</div>
                  <div className="text-[10px] text-[#586870]">Android PWA Padrão</div>
                </div>

                <div className="p-4 rounded-2xl border border-[#E0DFDA] bg-white text-center space-y-2">
                  <img src="/brand/o-meu-paciente-marca/icones/icone-app-512-maskable.png" alt="Maskable 512" className="w-12 h-12 mx-auto rounded-full shadow-xs" />
                  <div className="text-xs font-bold text-[#172A30]">icone-app-512</div>
                  <div className="text-[10px] text-[#586870]">Maskable Adaptativo</div>
                </div>
              </div>

              {/* HTML Snippet for <head> */}
              <div className="bg-[#172A30] text-[#EBEAE5] p-4 rounded-2xl font-mono text-[11px] space-y-1 overflow-x-auto">
                <div className="text-[#9DB2A9] font-bold mb-1">// Inserido no &lt;head&gt; do index.html:</div>
                <div>&lt;link rel="icon" href="/favicon.ico" sizes="any"&gt;</div>
                <div>&lt;link rel="icon" href="/favicon.svg" type="image/svg+xml"&gt;</div>
                <div>&lt;link rel="apple-touch-icon" href="/apple-touch-icon-180.png"&gt;</div>
                <div>&lt;link rel="manifest" href="/site.webmanifest"&gt;</div>
                <div>&lt;meta name="theme-color" content="#0F3A45"&gt;</div>
              </div>
            </div>
          )}

          {/* TAB 5: EMAIL */}
          {activeTab === 'email' && (
            <div className="space-y-6">
              <div className="bg-[#F3F2EE] p-4 rounded-2xl border border-[#E0DFDA] flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                    Assinatura de E-mail Oficial
                  </h3>
                  <p className="text-xs text-[#586870]">
                    Template HTML pronto para Gmail, Outlook e clientes de e-mail corporativo.
                  </p>
                </div>
                <a
                  href="/brand/o-meu-paciente-marca/email/assinatura-email.html"
                  target="_blank"
                  className="px-3.5 py-1.5 bg-[#0F3A45] hover:bg-[#1A4B58] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Abrir HTML
                </a>
              </div>

              {/* Email Signature Live Preview Card */}
              <div className="border border-[#E0DFDA] p-6 rounded-2xl bg-white max-w-lg shadow-xs">
                <table style={{ fontFamily: 'DM Sans, Arial, sans-serif', fontSize: '13px', color: '#172A30', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td style={{ paddingRight: '16px', verticalAlign: 'middle', borderRight: '2px solid #C99B89' }}>
                        <img
                          src="/brand/o-meu-paciente-marca/email/logo-assinatura.png"
                          alt="O Meu Paciente"
                          style={{ height: '36px', width: 'auto', display: 'block' }}
                        />
                      </td>
                      <td style={{ paddingLeft: '16px', verticalAlign: 'middle' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#0F3A45', fontFamily: 'Plus Jakarta Sans, Arial, sans-serif' }}>
                          Dra. Carolina Ritzmann Ziliotto
                        </div>
                        <div style={{ color: '#586870', fontSize: '11px', marginTop: '2px' }}>
                          Endocrinologia e Metabologia • CRM/PR: 27609 | RQE: 19460
                        </div>
                        <div style={{ color: '#2A6478', fontSize: '11px', marginTop: '4px', fontWeight: '500' }}>
                          omeupaciente.com.br
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: SOCIAL */}
          {activeTab === 'social' && (
            <div className="space-y-6">
              <div className="bg-[#F3F2EE] p-4 rounded-2xl border border-[#E0DFDA]">
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Avatares e Capa de Compartilhamento (OpenGraph)
                </h3>
                <p className="text-xs text-[#586870]">
                  Imagens em proporções oficiais para foto de perfil (1080x1080) e card de compartilhamento de link (1200x630).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Avatar Petróleo */}
                <div className="border border-[#E0DFDA] rounded-2xl p-4 bg-white text-center space-y-3">
                  <div className="w-36 h-36 mx-auto rounded-full overflow-hidden shadow-md border-2 border-[#2A6478]">
                    <img
                      src="/brand/o-meu-paciente-marca/avatar/avatar-petroleo-1080.png"
                      alt="Avatar Petróleo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#172A30] font-jakarta">Avatar Petróleo (1080×1080)</h4>
                    <span className="text-[10px] text-[#586870]">WhatsApp, Instagram, LinkedIn</span>
                  </div>
                  <a
                    href="/brand/o-meu-paciente-marca/avatar/avatar-petroleo-1080.png"
                    download="avatar-petroleo-1080.png"
                    className="inline-flex items-center gap-1 text-[11px] text-[#2A6478] font-bold hover:underline"
                  >
                    <Download className="w-3 h-3" /> Baixar PNG
                  </a>
                </div>

                {/* Avatar Claro */}
                <div className="border border-[#E0DFDA] rounded-2xl p-4 bg-white text-center space-y-3">
                  <div className="w-36 h-36 mx-auto rounded-full overflow-hidden shadow-md border-2 border-[#E0DFDA]">
                    <img
                      src="/brand/o-meu-paciente-marca/avatar/avatar-claro-1080.png"
                      alt="Avatar Claro"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#172A30] font-jakarta">Avatar Claro (1080×1080)</h4>
                    <span className="text-[10px] text-[#586870]">Fundo Off-white neutro</span>
                  </div>
                  <a
                    href="/brand/o-meu-paciente-marca/avatar/avatar-claro-1080.png"
                    download="avatar-claro-1080.png"
                    className="inline-flex items-center gap-1 text-[11px] text-[#2A6478] font-bold hover:underline"
                  >
                    <Download className="w-3 h-3" /> Baixar PNG
                  </a>
                </div>

                {/* Capa de Link 1200x630 */}
                <div className="border border-[#E0DFDA] rounded-2xl p-4 bg-white text-center space-y-3">
                  <div className="w-full h-36 rounded-xl overflow-hidden shadow-md border border-[#E0DFDA]">
                    <img
                      src="/brand/o-meu-paciente-marca/avatar/capa-link-1200x630.png"
                      alt="Capa de Link"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#172A30] font-jakarta">Capa de Link (1200×630)</h4>
                    <span className="text-[10px] text-[#586870]">Card OpenGraph para WhatsApp / Web</span>
                  </div>
                  <a
                    href="/brand/o-meu-paciente-marca/avatar/capa-link-1200x630.png"
                    download="capa-link-1200x630.png"
                    className="inline-flex items-center gap-1 text-[11px] text-[#2A6478] font-bold hover:underline"
                  >
                    <Download className="w-3 h-3" /> Baixar PNG
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#F3F2EE] border-t border-[#E0DFDA] px-6 py-4 flex items-center justify-between text-xs text-[#586870]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#3B5C51]"></span>
            <span>Manual de Marca v3.1 ativo no código através de CSS Tokens</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#0F3A45] hover:bg-[#1A4B58] text-white font-jakarta font-bold rounded-xl transition-all cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
