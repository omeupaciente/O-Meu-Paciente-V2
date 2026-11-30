import React, { useState } from 'react';
import { FileText, Download, Eye, ShieldCheck, Search, Filter } from 'lucide-react';
import { FullPatientRecord, AttachedExam } from '../../types/patient';
import { ExamPreviewModal } from '../modals/ExamPreviewModal';

interface ExamesViewProps {
  records: FullPatientRecord[];
  onSelectPatient: (rec: FullPatientRecord) => void;
}

export const ExamesView: React.FC<ExamesViewProps> = ({ records, onSelectPatient }) => {
  const [selectedExam, setSelectedExam] = useState<{ exam: AttachedExam; patientName: string } | null>(null);
  const [examSearch, setExamSearch] = useState('');

  const allExams = records.flatMap((r) =>
    (r.preConsulta?.attachedExams || []).map((ex) => ({
      ...ex,
      patientName: r.patient.name,
      patientRecord: r,
    }))
  );

  const filteredExams = allExams.filter(
    (e) =>
      e.fileName.toLowerCase().includes(examSearch.toLowerCase()) ||
      e.patientName.toLowerCase().includes(examSearch.toLowerCase()) ||
      e.category.toLowerCase().includes(examSearch.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-dm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#EAE8E3]">
        <div>
          <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
            Central de Exames
          </h1>
          <p className="text-xs text-[#586870] mt-0.5">
            {allExams.length} arquivos e exames anexados pelos pacientes com segurança
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#FFFFFF] border border-[#EAE8E3] rounded-xl text-xs text-[#3D5A50] font-medium shadow-2xs">
          <ShieldCheck className="w-4 h-4 text-[#3D5A50]" />
          <span>Storage Seguro AES-256</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex items-center justify-between gap-3">
        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7B8B88]" />
          <input
            type="text"
            placeholder="Buscar exame ou paciente..."
            value={examSearch}
            onChange={(e) => setExamSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-[#FFFFFF] border border-[#EAE8E3] rounded-xl text-xs font-dm text-[#172A30] placeholder-[#7B8B88] focus:outline-none focus:border-[#0A2E36] transition-colors shadow-2xs"
          />
        </div>
      </div>

      {/* Grid of Exams */}
      <div className="bg-[#FFFFFF] border border-[#EAE8E3] rounded-2xl p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase font-bold tracking-wider text-[#7B8B88] font-dm">
            Exames recebidos ({filteredExams.length})
          </h2>
        </div>

        {filteredExams.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExams.map((exam) => (
              <div
                key={exam.id}
                className="p-4 bg-[#FAF9F6] border border-[#F0EFEA] rounded-xl space-y-3 hover:bg-[#F4F3EF] transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#0A2E36] text-white flex items-center justify-center font-bold shadow-2xs">
                    <FileText className="w-4 h-4 text-[#9DB2A9]" />
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E8F1F3] text-[#134E5E] border border-[#D0E2E5]">
                    {exam.category}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-xs text-[#172A30] truncate font-jakarta">
                    {exam.fileName}
                  </h3>
                  <p className="text-[11px] text-[#586870] mt-0.5">
                    Paciente: <strong className="text-[#172A30] font-medium">{exam.patientName}</strong>
                  </p>
                  <p className="text-[10px] text-[#7B8B88] mt-0.5">
                    {exam.fileSize} · Recebido: {exam.uploadedAt}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#EAE8E3] flex items-center justify-between text-xs">
                  <button
                    onClick={() => setSelectedExam({ exam, patientName: exam.patientName })}
                    className="text-[#0A2E36] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Visualizar</span>
                  </button>

                  <button
                    onClick={() => onSelectPatient(exam.patientRecord)}
                    className="text-[#586870] hover:text-[#0A2E36] font-medium cursor-pointer"
                  >
                    Ver na Ficha →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-[#7B8B88]">
            Nenhum exame encontrado.
          </div>
        )}
      </div>

      {/* Exam Preview Modal */}
      {selectedExam && (
        <ExamPreviewModal
          exam={selectedExam.exam}
          patientName={selectedExam.patientName}
          onClose={() => setSelectedExam(null)}
        />
      )}
    </div>
  );
};
