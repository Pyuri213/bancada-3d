'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Cable,
  Check,
  Cpu,
  Crosshair,
  Gauge,
  ShieldAlert,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { NotebookModel } from '@/types/notebook';

export type BenchToolsModalTab =
  | 'multimeter'
  | 'power-supply'
  | 'usbc-pd'
  | 'bios';

interface BenchToolsModalProps {
  open: boolean;
  onClose: () => void;
  notebook: NotebookModel;
  activeTab: BenchToolsModalTab;
  onTabChange: (tab: BenchToolsModalTab) => void;
  onFocusTestPoint: (testPointId: string) => void;
}

const BIOS_CHECKLIST = [
  'Bateria interna/externa e carregador 100% desconectados da placa-mãe.',
  'Confirmar tensão exata do chip SPI Flash (3.3V comum vs 1.8V — usar adaptador 1.8V em placas mais novas para não queimar o CI!).',
  'Alinhar corretamente o Pino 1 (chanfro/ponto no chip) com o fio vermelho da garra SOIC-8.',
  'Fazer BACKUP da BIOS original pelo menos 2 vezes e comparar hashes/bytes antes de apagar.',
  'Salvar o arquivo original identificando modelo, revisão da placa e número de série (ME Region / DMI).',
  'Validar a gravação (Verify) após regravar e aguardar o primeiro boot completo (pode demorar 30–60s).',
];

export function BenchToolsModal({
  open,
  onClose,
  notebook,
  activeTab,
  onTabChange,
  onFocusTestPoint,
}: BenchToolsModalProps) {
  const [biosChecks, setBiosChecks] = useState<Record<number, boolean>>({});

  if (!open) return null;

  const isUsbC = notebook.specs.powerInput.toLowerCase().includes('usb-c');
  const isHP = notebook.id === 'hp-elitebook-x360-1030-g3';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Bancada e Ferramentas"
      onClick={onClose}
    >
      <div
        className="animate-slide-up pb-safe flex h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-slate-700 bg-slate-950 shadow-2xl shadow-black/80 sm:h-auto sm:max-h-[88vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="flex shrink-0 justify-center pt-2 sm:hidden">
          <span className="h-1 w-10 rounded-full bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-slate-900/80 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-cyan-300">
              <Wrench className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-slate-100">
                Bancada &amp; Ferramentas — {notebook.name}
              </h2>
              <p className="truncate text-[11px] text-slate-400">
                Guia prático de instrumentação, medição e segurança
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            aria-label="Fechar modal"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Scrollable Tabs */}
        <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto border-b border-slate-800 bg-slate-900/50 px-3 py-2">
          <button
            type="button"
            onClick={() => onTabChange('multimeter')}
            className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors lg:min-h-0 ${
              activeTab === 'multimeter'
                ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-200'
                : 'border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <Gauge className="h-3.5 w-3.5" />
            Multímetro ({notebook.testPoints.length})
          </button>
          <button
            type="button"
            onClick={() => onTabChange('power-supply')}
            className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors lg:min-h-0 ${
              activeTab === 'power-supply'
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                : 'border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            Fonte Assimétrica
          </button>
          <button
            type="button"
            onClick={() => onTabChange('usbc-pd')}
            className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors lg:min-h-0 ${
              activeTab === 'usbc-pd'
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                : 'border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <Cable className="h-3.5 w-3.5" />
            Testador USB-C PD
          </button>
          <button
            type="button"
            onClick={() => onTabChange('bios')}
            className={`flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors lg:min-h-0 ${
              activeTab === 'bios'
                ? 'border-violet-500/60 bg-violet-500/15 text-violet-200'
                : 'border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            Gravador de BIOS
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 text-xs sm:p-4">
          {/* MULTIMETER TAB */}
          {activeTab === 'multimeter' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                  <p className="font-mono text-[10px] font-bold text-cyan-400">
                    DCV 20V
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Tensão primária (19V/20V), standby 3.3V e bateria.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                  <p className="font-mono text-[10px] font-bold text-emerald-400">
                    CONTINUIDADE (BIPE)
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Cabos flat e trilhas — sempre com aparelho desenergizado.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                  <p className="font-mono text-[10px] font-bold text-amber-400">
                    DIODO
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Queda de tensão reversa em linhas de dados e bobinas.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                  <p className="font-mono text-[10px] font-bold text-rose-400">
                    RESISTÊNCIA (Ω)
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Busca de curto-circuito para GND antes de energizar.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full min-w-[660px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/80 text-[10px] uppercase tracking-wider text-slate-400">
                      <th className="px-3 py-2">Pin</th>
                      <th className="px-3 py-2">Ponto / Escala</th>
                      <th className="px-3 py-2">Ponta Preta (GND)</th>
                      <th className="px-3 py-2">Ponta Vermelha</th>
                      <th className="px-3 py-2">Esperado (OK)</th>
                      <th className="px-3 py-2 text-right">3D</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {notebook.testPoints.map((tp) => (
                      <tr
                        key={tp.id}
                        className="bg-slate-950/60 transition-colors hover:bg-slate-900/80"
                      >
                        <td className="px-3 py-2.5 align-top">
                          <span className="inline-block rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                            {tp.id}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 align-top">
                          <p className="font-semibold text-slate-100">
                            {tp.name}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-cyan-300">
                            {tp.tool} • {tp.scale}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 align-top text-slate-300">
                          {tp.blackProbe}
                        </td>
                        <td className="px-3 py-2.5 align-top text-rose-200">
                          {tp.redProbe}
                        </td>
                        <td className="px-3 py-2.5 align-top">
                          <p className="font-medium text-emerald-300">
                            {tp.expectedOk}
                          </p>
                          <p className="mt-0.5 text-[10px] text-amber-300/80">
                            Defeito: {tp.faultIndication}
                          </p>
                        </td>
                        <td className="px-3 py-2.5 text-right align-top">
                          <button
                            type="button"
                            onClick={() => {
                              onFocusTestPoint(tp.id);
                              onClose();
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[10px] font-semibold text-amber-200 hover:border-amber-400 hover:bg-amber-500/25 hover:text-white lg:min-h-0"
                          >
                            <Crosshair className="h-3 w-3" />
                            Focar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* POWER SUPPLY TAB */}
          {activeTab === 'power-supply' && (
            <div className="space-y-4">
              {isUsbC && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/50 bg-rose-950/35 p-3 text-rose-100">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                  <div>
                    <p className="font-bold text-rose-200">
                      ATENÇÃO CRÍTICA: Alimentação USB-C Power Delivery
                    </p>
                    <p className="mt-1 leading-relaxed">
                      O <strong>{notebook.name}</strong> exige negociação de
                      protocolo USB-C PD (5V → 20V). <strong>NUNCA</strong>{' '}
                      injete 20V direto de uma fonte assimétrica comum na porta
                      USB-C sem controlador PD.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                    Preset Operação Normal
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">
                    {notebook.benchPowerPreset.voltageV.toFixed(1)} V
                  </p>
                  <p className="font-mono text-sm text-cyan-200">
                    Limite: {notebook.benchPowerPreset.currentLimitA.toFixed(2)} A
                  </p>
                </div>

                <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                    Injeção Segura (Busca de Curto)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">
                    {notebook.benchPowerPreset.shortTestVoltageV.toFixed(1)} V
                  </p>
                  <p className="font-mono text-sm text-amber-200">
                    Limite: {notebook.benchPowerPreset.shortTestCurrentA.toFixed(1)} A
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                    Consumo Standby Normal
                  </p>
                  <p className="mt-1 font-mono text-lg font-bold text-emerald-200">
                    {notebook.benchPowerPreset.standbyNormalMa}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Sem pressionar o botão Power
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                <h3 className="text-xs font-bold text-slate-100">
                  Observação Específica do Modelo
                </h3>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {notebook.benchPowerPreset.notes}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                <h3 className="mb-2 text-xs font-bold text-slate-100">
                  Protocolo Seguro de Injeção de Tensão
                </h3>
                <ol className="list-inside list-decimal space-y-1.5 text-slate-300">
                  <li>
                    Comece sempre em <strong>1.0V / 1.0A</strong> com a placa
                    desconectada da bateria e carregador.
                  </li>
                  <li>
                    Use <strong>álcool isopropílico</strong> ou câmera térmica
                    para localizar o componente que aquece primeiro.
                  </li>
                  <li>
                    Jamais injete 19V/20V diretamente em linhas secundárias de
                    baixa tensão (3.3V, 5V, RAM 1.35V ou VCORE).
                  </li>
                  <li>
                    Consumo imediato alto (&gt;100 mA) antes de acionar Power
                    indica provável curto primário ou capacitor cerâmico em
                    fuga.
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* USB-C PD TAB */}
          {activeTab === 'usbc-pd' && (
            <div className="space-y-4">
              {isHP && (
                <div className="rounded-xl border border-amber-500/50 bg-amber-950/30 p-3.5 text-amber-100">
                  <div className="flex items-center gap-2 font-bold text-amber-300">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    Destaque HP EliteBook x360 1030 G3 — 10 Piscadas Âmbar
                  </div>
                  <p className="mt-1.5 leading-relaxed">
                    Carregadores fora do padrão PD 65W ou travamento do
                    controlador Embedded/PD causam{' '}
                    <strong>10 piscadas âmbar no LED de energia</strong>.
                    Procedimento obrigatório antes de condenar placa:
                  </p>
                  <ol className="mt-2 list-inside list-decimal space-y-1 text-amber-50">
                    <li>
                      Desconectar tudo e executar <strong>Hard Reset</strong>{' '}
                      (segurar o botão Power por{' '}
                      <strong>40 segundos contínuos</strong>).
                    </li>
                    <li>
                      Testar nas <strong>duas portas USB-C Thunderbolt 3</strong>{' '}
                      com carregador USB-C PD 65W certificado.
                    </li>
                    <li>
                      Se persistir, abrir com Torx T5, desconectar a bateria
                      BM04XL e segurar Power por 30s.
                    </li>
                  </ol>
                </div>
              )}

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
                <h3 className="mb-2 text-xs font-bold text-slate-100">
                  Perfis PDO Esperados (USB-C Power Delivery)
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { v: '5V / 3A', desc: 'Handshake inicial (15W)' },
                    { v: '9V / 3A', desc: 'Perfil intermediário (27W)' },
                    { v: '15V / 3A', desc: 'Perfil médio (45W)' },
                    { v: '20V / 3.25A', desc: 'Operação notebook (65W)' },
                  ].map((pdo) => (
                    <div
                      key={pdo.v}
                      className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2.5 text-center"
                    >
                      <p className="font-mono text-sm font-bold text-emerald-300">
                        {pdo.v}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {pdo.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
                <h3 className="mb-1.5 text-xs font-bold text-slate-100">
                  Interpretação Rápida no Testador Inline
                </h3>
                <ul className="space-y-1.5 text-slate-300">
                  <li>
                    <strong className="text-emerald-300">
                      5V → 20V (0.5A a 3.0A):
                    </strong>{' '}
                    Negociação PD normal; carregador e controlador USB-C estão
                    comunicando.
                  </li>
                  <li>
                    <strong className="text-amber-300">
                      Travado em 5V / 0.00A:
                    </strong>{' '}
                    Sem negociação PD — testar cabo/fonte 65W diferente, outra
                    porta USB-C ou verificar curto nas linhas CC1/CC2.
                  </li>
                  <li>
                    <strong className="text-rose-300">
                      Reinicia em loop (5V → 0V → 5V):
                    </strong>{' '}
                    Possível curto na linha principal após chaveamento ou
                    proteção OCP atuando.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* BIOS TAB */}
          {activeTab === 'bios' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-violet-500/40 bg-violet-950/25 p-3.5">
                <h3 className="text-xs font-bold text-violet-200">
                  Regra de Ouro: 1.8V vs 3.3V
                </h3>
                <p className="mt-1 leading-relaxed text-violet-100/90">
                  Nunca conecte um chip BIOS SPI de <strong>1.8V</strong>{' '}
                  diretamente em gravador <strong>3.3V</strong> sem o adaptador
                  redutor — isso danifica permanentemente o chip e pode afetar a
                  PCH/CPU. Confira sempre o datasheet do código impresso no CI
                  (ex.: Winbond 25Q64FV = 3.3V vs 25Q64FW = 1.8V).
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Checklist de Segurança para Regravação
                </p>
                {BIOS_CHECKLIST.map((text, idx) => {
                  const checked = Boolean(biosChecks[idx]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setBiosChecks((prev) => ({
                          ...prev,
                          [idx]: !prev[idx],
                        }))
                      }
                      className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                        checked
                          ? 'border-emerald-500/35 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                            : 'border-slate-600 bg-slate-950'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span
                        className={`leading-relaxed ${
                          checked
                            ? 'text-slate-400 line-through'
                            : 'text-slate-200'
                        }`}
                      >
                        {text}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Ferramentas Físicas para {notebook.name}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {notebook.specs.toolsRequired.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Mandatory PRD Technical Safety Notice */}
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-[11px] leading-relaxed text-slate-400">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p>
              Os pontos de medição mapeados neste app cobrem testes universais e
              seguros de bancada (alimentação, continuidade de flats,
              conectores, bobinas principais e consumo). Para reparo em nível de
              componente SMD específico (CI PWM, MOSFETs, Super I/O), consulte
              sempre o esquema elétrico e boardview exatos da revisão da placa.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
