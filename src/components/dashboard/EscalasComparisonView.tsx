import React from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

interface EscalasComparisonViewProps {
  onBack?: () => void;
}

export const EscalasComparisonView: React.FC<EscalasComparisonViewProps> = ({ onBack }) => {
  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-7xl mx-auto space-y-8 font-dm min-h-screen bg-[#F3F2EE]">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#586870] hover:text-[#0F3A45] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para a ficha</span>
        </button>
      )}

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-extrabold font-jakarta text-[#0F3A45]">
          Escalas · a mesma resposta em três formas
        </h1>
        <p className="text-sm md:text-base text-[#586870] leading-relaxed max-w-4xl">
          Energia = 2 (Baixa) e sono = 3 (Regular), escala de 1 a 5 do formulário de nutrologia. Só a forma de mostrar muda.
        </p>
      </div>

      {/* 3 Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* OPÇÃO A · ESCOLHIDA */}
        <div className="bg-white rounded-2xl border-2 border-[#172A30] p-6 sm:p-7 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#E0DFDA] pb-3">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#172A30] font-jakarta">
                OPÇÃO A · ESCOLHIDA
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3B5C51] bg-[#EAEFEA] px-2 py-0.5 rounded-md">
                <CheckCircle2 className="w-3 h-3 text-[#3B5C51]" />
                Em produção
              </span>
            </div>

            <h2 className="text-xl font-bold font-jakarta text-[#172A30]">
              Barra segmentada + posição
            </h2>

            {/* Energia */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#586870] font-medium">Energia no dia a dia</span>
                <span className="font-bold text-[#172A30]">Baixa 2 de 5</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                <div className="h-3 rounded-full bg-[#0F3A45]" />
                <div className="h-3 rounded-full bg-[#0F3A45]" />
                <div className="h-3 rounded-full bg-[#E0DFDA]" />
                <div className="h-3 rounded-full bg-[#E0DFDA]" />
                <div className="h-3 rounded-full bg-[#E0DFDA]" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#7F8C91]">
                <span>1 · Muito baixa</span>
                <span>5 · Muito boa</span>
              </div>
            </div>

            {/* Sono */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#586870] font-medium">Qualidade do sono</span>
                <span className="font-bold text-[#172A30]">Regular 3 de 5</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                <div className="h-3 rounded-full bg-[#0F3A45]" />
                <div className="h-3 rounded-full bg-[#0F3A45]" />
                <div className="h-3 rounded-full bg-[#0F3A45]" />
                <div className="h-3 rounded-full bg-[#E0DFDA]" />
                <div className="h-3 rounded-full bg-[#E0DFDA]" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#7F8C91]">
                <span>1 · Muito ruim</span>
                <span>5 · Muito bom</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-[#E0DFDA] text-xs text-[#586870] leading-relaxed">
            Sem fórmula. Cada bloco é um ponto da escala que a paciente viu.
          </div>
        </div>

        {/* OPÇÃO B · DESCARTADA */}
        <div className="bg-white rounded-2xl border border-[#E0DFDA] p-6 sm:p-7 shadow-xs flex flex-col justify-between opacity-95">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#E0DFDA] pb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7F8C91] font-jakarta">
                OPÇÃO B · DESCARTADA
              </span>
            </div>

            <h2 className="text-xl font-bold font-jakarta text-[#172A30]">
              Percentual da posição na escala
            </h2>

            {/* Energia */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#586870] font-medium">Energia no dia a dia</span>
                <span className="font-bold text-[#172A30]">Baixa 25% da escala</span>
              </div>
              <div className="h-3 rounded-full bg-[#E0DFDA] overflow-hidden">
                <div className="h-full bg-[#0F3A45] rounded-full" style={{ width: '25%' }} />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#7F8C91]">
                <span>1 · Muito baixa · 0%</span>
                <span>5 · Muito boa · 100%</span>
              </div>
            </div>

            {/* Sono */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#586870] font-medium">Qualidade do sono</span>
                <span className="font-bold text-[#172A30]">Regular 50% da escala</span>
              </div>
              <div className="h-3 rounded-full bg-[#E0DFDA] overflow-hidden">
                <div className="h-full bg-[#0F3A45] rounded-full" style={{ width: '50%' }} />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#7F8C91]">
                <span>1 · Muito ruim · 0%</span>
                <span>5 · Muito bom · 100%</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-[#E0DFDA] text-xs text-[#586870] leading-relaxed">
            Fórmula: (resposta - 1) ÷ 4. Resposta 1 vira 0%; resposta 5 vira 100%.
          </div>
        </div>

        {/* OPÇÃO C · DESCARTADA */}
        <div className="bg-white rounded-2xl border border-[#E0DFDA] p-6 sm:p-7 shadow-xs flex flex-col justify-between opacity-95">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2 border-b border-[#E0DFDA] pb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#7F8C91] font-jakarta">
                OPÇÃO C · DESCARTADA
              </span>
            </div>

            <h2 className="text-xl font-bold font-jakarta text-[#172A30]">
              Percentual simples
            </h2>

            {/* Energia */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#586870] font-medium">Energia no dia a dia</span>
                <span className="font-bold text-[#172A30]">Baixa 40%</span>
              </div>
              <div className="h-3 rounded-full bg-[#E0DFDA] overflow-hidden">
                <div className="h-full bg-[#0F3A45] rounded-full" style={{ width: '40%' }} />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#7F8C91]">
                <span>1 · Muito baixa · 20%</span>
                <span>5 · Muito boa · 100%</span>
              </div>
            </div>

            {/* Sono */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#586870] font-medium">Qualidade do sono</span>
                <span className="font-bold text-[#172A30]">Regular 60%</span>
              </div>
              <div className="h-3 rounded-full bg-[#E0DFDA] overflow-hidden">
                <div className="h-full bg-[#0F3A45] rounded-full" style={{ width: '60%' }} />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#7F8C91]">
                <span>1 · Muito ruim · 20%</span>
                <span>5 · Muito bom · 100%</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-[#E0DFDA] text-xs text-[#586870] leading-relaxed">
            Fórmula: resposta ÷ 5. Resposta 1 vira 20%; a escala nunca chega a 0%.
          </div>
        </div>
      </div>

      {/* Clarification banner */}
      <div className="p-4 bg-[#EBEAE5]/80 rounded-xl border border-[#E0DFDA] text-xs text-[#586870] leading-relaxed">
        A mesma resposta 2 aparece como 25% em B e 40% em C. Nenhuma das três indica estado de saúde: todas mostram só onde a paciente se colocou na escala.
      </div>
    </div>
  );
};
