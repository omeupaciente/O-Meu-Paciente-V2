import React from 'react';
import { X, FileText, Download, ShieldCheck, Eye, Lock, ExternalLink } from 'lucide-react';
import { AttachedExam } from '../../types/patient';

interface ExamPreviewModalProps {
  exam: AttachedExam;
  patientName: string;
  onClose: () => void;
}

export const ExamPreviewModal: React.FC<ExamPreviewModalProps> = ({
  exam,
  patientName,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto font-dm text-xs text-[#172A30] flex flex-col">
        {/* Header */}
        <div className="bg-[#0F3A45] text-white p-5 flex items-center justify-between border-b border-[#2A6478]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#9DB2A9]/20 text-[#9DB2A9] flex items-center justify-center font-bold">
              <FileText className="w-5 h-5 text-[#9DB2A9]" />
            </div>
            <div>
              <h2 className="text-base font-bold font-jakarta text-white truncate max-w-md">
                {exam.fileName}
              </h2>
              <p className="text-xs text-[#9DB2A9]">
                Paciente: {patientName} • Categoria: {exam.category}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#1A4B58] text-[#9DB2A9] hover:text-white rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security & Signed URL Notice */}
        <div className="bg-[#EBEAE5] px-6 py-2.5 border-b border-[#E0DFDA] flex items-center justify-between text-[11px] text-[#586870]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#4B6B60]" />
            <span>Storage Seguro AES-256 • Signed URL temporária válida por 15 minutos</span>
          </div>
          <span className="font-mono text-[10px] text-[#4B6B60] font-bold">Autenticado via RLS</span>
        </div>

        {/* Document Simulation Preview Body */}
        <div className="p-6 space-y-4 overflow-y-auto max-h-[60vh]">
          {/* Mock Document Viewer Card */}
          <div className="border border-[#E0DFDA] rounded-2xl bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E0DFDA] pb-3">
              <div>
                <h3 className="font-bold text-sm font-jakarta text-[#0F3A45]">
                  Resultado de Exame / Arquivo Anexo
                </h3>
                <p className="text-[10px] text-[#586870]">
                  Documento digitalizado enviado pelo paciente via link pré-consulta seguro
                </p>
              </div>
              <span className="px-2.5 py-1 bg-[#2A6478]/15 text-[#0F3A45] rounded-full text-[10px] font-bold">
                {exam.category}
              </span>
            </div>

            <div className="space-y-3 font-mono text-[11px] bg-[#F3F2EE] p-4 rounded-xl border border-[#E0DFDA]/80">
              <div className="flex justify-between border-b border-[#E0DFDA] pb-2">
                <span className="text-[#586870]">Nome do Arquivo:</span>
                <span className="font-bold text-[#172A30]">{exam.fileName}</span>
              </div>
              <div className="flex justify-between border-b border-[#E0DFDA] pb-2">
                <span className="text-[#586870]">Tamanho do Arquivo:</span>
                <span className="text-[#172A30]">{exam.fileSize}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#586870]">Data do Envio:</span>
                <span className="text-[#172A30]">{exam.uploadedAt}</span>
              </div>
            </div>

            <div className="p-4 bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl text-center space-y-2">
              <Eye className="w-8 h-8 text-[#0F3A45] mx-auto opacity-70" />
              <p className="text-xs font-semibold text-[#172A30]">
                Pré-visualização do arquivo anexado
              </p>
              <p className="text-[11px] text-[#586870] max-w-md mx-auto">
                Este arquivo é armazenado no Object Storage privado compatível com S3 e servido diretamente ao navegador do médico sem sobrecarregar a memória do servidor.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F3F2EE] border-t border-[#E0DFDA] flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-[#586870] hover:text-[#172A30] cursor-pointer"
          >
            Fechar
          </button>

          <button
            onClick={() => {
              alert(`Download autorizado via Signed URL temporária para: ${exam.fileName}`);
            }}
            className="px-5 py-2.5 bg-[#0F3A45] hover:bg-[#1A4B58] text-white font-jakarta font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#9DB2A9]" />
            <span>Baixar Arquivo Original</span>
          </button>
        </div>
      </div>
    </div>
  );
};
