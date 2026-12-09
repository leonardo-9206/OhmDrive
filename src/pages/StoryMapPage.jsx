import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Clock, Play, RotateCcw, Award, Cpu, Trash2 } from 'lucide-react'
import { NeonButton, FormulaText } from '../components/ui'
import KiloMascot from '../components/mascot/KiloMascot'
import { useGameStore } from '../store/useGameStore'

const OFFICIAL_UNITS = [
  {
    sector_id: 1,
    title: 'Unidad 1: Fundamentos y Potencia en CD',
    subtitle: 'Distrito Ohm',
    accentBorder: 'border-neon-volt/40',
    accentBadge: 'bg-neon-volt/15 text-neon-volt border-neon-volt/40',
    accentHex: '#00F0FF',
    buttonVariant: 'volt',
    levels: [
      {
        lesson_id: 1,
        title: 'Nivel 1: Voltaje, corriente y resistencia',
        formulaPreview: '$I = \\frac{q}{t}, \\; V = \\frac{W}{q}$',
        description: 'Carga eléctrica, corriente directa, diferencia de potencial, resistencia y convención pasiva.',
      },
      {
        lesson_id: 2,
        title: 'Nivel 2: Ley de Ohm y potencia',
        formulaPreview: '$V = I \\cdot R, \\; P = V \\cdot I$',
        description: 'Relación lineal tensión-corriente, Efecto Joule y potencia nominal en resistores.',
      },
    ],
  },
  {
    sector_id: 2,
    title: 'Unidad 2: Redes Resistivas y Divisores',
    subtitle: 'Red de Distribución',
    accentBorder: 'border-neon-amp/40',
    accentBadge: 'bg-neon-amp/15 text-neon-amp border-neon-amp/40',
    accentHex: '#FFB800',
    buttonVariant: 'amp',
    levels: [
      {
        lesson_id: 3,
        title: 'Nivel 3: Serie y paralelo',
        formulaPreview: '$R_{eq} = \\sum R_i, \\; \\frac{1}{R_{eq}} = \\sum \\frac{1}{R_i}$',
        description: 'Reducción de resistencias en serie, paralelo y redes mixtas en corriente directa.',
      },
      {
        lesson_id: 4,
        title: 'Nivel 4: Divisores de voltaje y corriente',
        formulaPreview: '$V_x = V_s \\frac{R_x}{R_{eq}}, \\; I_x = I_s \\frac{R_{eq}}{R_x}$',
        description: 'Cálculo directo de caídas de tensión en serie y reparto de corriente en ramas paralelas.',
      },
    ],
  },
  {
    sector_id: 3,
    title: 'Unidad 3: Kirchhoff y Análisis Sistemático',
    subtitle: 'Núcleo Kirchhoff',
    accentBorder: 'border-neon-ohm/40',
    accentBadge: 'bg-neon-ohm/15 text-neon-ohm border-neon-ohm/40',
    accentHex: '#FF2A85',
    buttonVariant: 'ohm',
    levels: [
      {
        lesson_id: 5,
        title: 'Nivel 5: Leyes de Kirchhoff (LCK y LVK)',
        formulaPreview: '$\\sum I_{entran} = \\sum I_{salen}, \\; \\sum V = 0$',
        description: 'Conservación de carga en nodos y conservación de energía en lazos cerrados.',
      },
      {
        lesson_id: 6,
        title: 'Nivel 6: Introducción a nodos y mallas',
        formulaPreview: '$\\frac{V_A - V_s}{R_1} + \\frac{V_A}{R_2} = 0$',
        description: 'Planteamiento de ecuaciones nodales y corrientes de malla en circuitos de 2 lazos.',
      },
    ],
  },
]

/**
 * Horizontal/vertical PCB trace connector linking two sequential levels (e.g. 1 → 2).
 */
function PcbTraceBridge({ isEnergized, label }) {
  const stroke = isEnergized ? '#00FF66' : '#334155'
  return (
    <div aria-hidden="true" className="flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 34" className="h-8 w-52 overflow-visible">
        <path
          d="M 110 0 L 110 12 L 154 20 L 154 34"
          fill="none"
          stroke={stroke}
          strokeWidth={isEnergized ? 3 : 2}
          strokeDasharray={isEnergized ? '6 4' : 'none'}
          strokeLinecap="round"
        />
        <path
          d="M 110 0 L 110 12 L 66 20 L 66 34"
          fill="none"
          stroke={stroke}
          strokeWidth={isEnergized ? 3 : 2}
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        <circle
          cx="110"
          cy="12"
          r="5"
          fill="#090D16"
          stroke={stroke}
          strokeWidth="2.5"
        />
        <circle cx="110" cy="12" r="2" fill={stroke} />
      </svg>
      {label && (
        <span
          className={[
            'mt-0.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider',
            isEnergized
              ? 'border-neon-watt/50 bg-neon-watt/10 text-neon-watt'
              : 'border-pcb-trace bg-pcb-panel text-slate-400',
          ].join(' ')}
        >
          {label}
        </span>
      )}
    </div>
  )
}

export default function StoryMapPage() {
  const navigate = useNavigate()
  const levelStats = useGameStore((state) => state.levelStats)
  const getOverallProgress = useGameStore((state) => state.getOverallProgress)
  const resetAllProgress = useGameStore((state) => state.resetAllProgress)
  const [confirmReset, setConfirmReset] = useState(false)

  const overall = getOverallProgress()

  const isCompleted = (lessonId) => {
    const st = levelStats?.[lessonId] || levelStats?.[String(lessonId)]
    return Boolean(st?.isCompleted || st?.status === 'completed')
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner + Global Progress Bar + Discreet Reset */}
      <section className="rounded-2xl border border-neon-volt/40 bg-pcb-panel p-4 shadow-neon-volt md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <KiloMascot
              state={overall.completedLevels === overall.totalLevels ? 'happy' : 'idle'}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-neon-volt">
                <Cpu className="h-4 w-4" />
                <span>Circuitos Eléctricos en CD · 3 Unidades</span>
              </div>
              <h1 className="mt-1 font-display text-xl font-bold text-white md:text-2xl">
                Ruta de Aprendizaje OhmDrive
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                Elige libremente cualquiera de los <strong>6 niveles</strong>. Cada nivel incluye
                explicación, fórmulas, ejemplo resuelto y 4 ejercicios verificados.
              </p>
            </div>
          </div>

          <div className="shrink-0 space-y-2 rounded-xl border border-pcb-trace bg-pcb-base/80 px-4 py-3 md:min-w-[240px]">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-slate-400">AVANCE GLOBAL</span>
              <span className="font-bold text-neon-watt">
                {overall.completedLevels}/{overall.totalLevels} Niveles
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-pcb-elevated">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${overall.percentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="h-full rounded-full bg-neon-watt shadow-neon-watt"
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
              <span>{overall.completedExercises}/{overall.totalExercises} Ejercicios</span>
              <span>{overall.percentage}%</span>
            </div>

            {/* Discreet Reset Progress Action */}
            <div className="border-t border-pcb-trace/60 pt-2">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 transition-colors hover:text-neon-short"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Reiniciar progreso</span>
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-neon-short">¿Borrar avance?</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        resetAllProgress()
                        setConfirmReset(false)
                      }}
                      className="rounded-md border border-neon-short/60 bg-neon-short/15 px-2 py-0.5 font-mono text-[10px] font-bold text-neon-short hover:bg-neon-short/25"
                    >
                      Sí, reiniciar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-md border border-pcb-trace bg-pcb-elevated px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:text-white"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PCB Trace Map: 3 Units & 6 Free-Choice Levels (1 → 2 → 3 → 4 → 5 → 6) */}
      <div className="space-y-1">
        {OFFICIAL_UNITS.map((unit, unitIndex) => {
          const firstLevelDone = isCompleted(unit.levels[0].lesson_id)
          const secondLevelDone = isCompleted(unit.levels[1].lesson_id)

          return (
            <div key={unit.sector_id}>
              <section
                className={[
                  'relative overflow-hidden rounded-2xl border bg-pcb-panel/90 p-4 md:p-5',
                  unit.accentBorder,
                ].join(' ')}
              >
                {/* Decorative Background PCB Circuit Traces */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 800 220"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
                >
                  <path
                    d="M 0 110 H 260 L 290 90 H 510 L 540 110 H 800"
                    fill="none"
                    stroke={firstLevelDone ? '#00FF66' : '#334155'}
                    strokeWidth={firstLevelDone ? 2.5 : 1.5}
                    strokeDasharray={firstLevelDone ? '8 6' : 'none'}
                  />
                  <circle cx="290" cy="90" r="4" fill={firstLevelDone ? '#00FF66' : '#334155'} />
                  <circle cx="510" cy="90" r="4" fill={secondLevelDone ? '#00FF66' : '#334155'} />
                </svg>

                <div className="relative mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-pcb-trace pb-3">
                  <div>
                    <span
                      className={[
                        'inline-block rounded-lg border px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider',
                        unit.accentBadge,
                      ].join(' ')}
                    >
                      {unit.subtitle}
                    </span>
                    <h2 className="mt-1.5 font-display text-lg font-bold text-white md:text-xl">
                      {unit.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    Niveles {unit.levels[0].lesson_id} → {unit.levels[1].lesson_id} · 8 Ejercicios
                  </span>
                </div>

                <div className="relative grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8">
                  {/* Horizontal Desktop Trace Node Connector (Level A → Level B) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 items-center md:flex"
                  >
                    <div
                      className={[
                        'flex h-8 w-8 items-center justify-center rounded-full border-2 bg-pcb-base font-mono text-[10px] font-bold transition-colors',
                        firstLevelDone
                          ? 'border-neon-watt text-neon-watt shadow-neon-watt'
                          : 'border-pcb-trace text-slate-400',
                      ].join(' ')}
                    >
                      →
                    </div>
                  </div>

                  {unit.levels.map((level) => {
                    const stats = levelStats?.[level.lesson_id] || levelStats?.[String(level.lesson_id)]
                    const completed = Boolean(stats?.isCompleted || stats?.status === 'completed')
                    const hasStats = Boolean(stats && (stats.attemptsCount > 0 || completed))

                    return (
                      <article
                        key={level.lesson_id}
                        className={[
                          'relative flex flex-col justify-between rounded-2xl border bg-pcb-base/90 p-4 transition-colors',
                          completed
                            ? 'border-neon-watt/50 shadow-[0_0_16px_rgba(0,255,102,0.14)]'
                            : 'border-pcb-trace hover:border-neon-volt/50',
                        ].join(' ')}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className={[
                                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-bold',
                                  completed
                                    ? 'border-neon-watt bg-neon-watt/15 text-neon-watt'
                                    : 'border-neon-volt/40 bg-pcb-panel text-neon-volt',
                                ].join(' ')}
                              >
                                {level.lesson_id}
                              </span>
                              <h3 className="font-display text-base font-bold text-white">
                                {level.title}
                              </h3>
                            </div>
                            {completed ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neon-watt/50 bg-neon-watt/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-neon-watt">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                COMPLETADO
                              </span>
                            ) : (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-neon-amp/40 bg-neon-amp/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-neon-amp">
                                <Clock className="h-3.5 w-3.5" />
                                PENDIENTE
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-sm text-slate-300">{level.description}</p>

                          <div className="mt-3 rounded-xl border border-pcb-trace bg-pcb-panel px-3 py-2 text-xs text-neon-volt">
                            <FormulaText text={level.formulaPreview} />
                          </div>
                        </div>

                        <div className="mt-4 space-y-3">
                          {hasStats ? (
                            <div className="grid grid-cols-3 gap-2 rounded-xl border border-pcb-trace bg-pcb-panel/80 px-3 py-2 text-center font-mono text-xs">
                              <div>
                                <span className="block text-[10px] text-slate-400">ACIERTOS</span>
                                <span className="font-bold text-neon-watt">
                                  {stats.lastCorrectCount ?? 0}/4
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] text-slate-400">ERRORES</span>
                                <span className="font-bold text-neon-short">
                                  {stats.lastErrorCount ?? 0}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] text-slate-400">PUNTOS</span>
                                <span className="inline-flex items-center gap-1 font-bold text-neon-volt">
                                  <Award className="h-3 w-3" />
                                  {stats.bestScorePoints ?? 0}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <p className="font-mono text-[11px] text-slate-400">
                              Teoría + Fórmulas + Ejemplo Resuelto · 4 Ejercicios
                            </p>
                          )}

                          <NeonButton
                            variant={completed ? 'watt' : unit.buttonVariant}
                            size="md"
                            fullWidth
                            icon={
                              completed ? (
                                <RotateCcw className="h-4 w-4" />
                              ) : (
                                <Play className="h-4 w-4 fill-current" />
                              )
                            }
                            onClick={() => navigate(`/lesson/${level.lesson_id}`)}
                          >
                            {completed ? 'Repasar Nivel' : 'Iniciar Nivel'}
                          </NeonButton>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>

              {unitIndex < OFFICIAL_UNITS.length - 1 && (
                <PcbTraceBridge
                  isEnergized={firstLevelDone && secondLevelDone}
                  label={`Bus PCB · Nivel ${unit.levels[1].lesson_id} → Nivel ${OFFICIAL_UNITS[unitIndex + 1].levels[0].lesson_id}`}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
