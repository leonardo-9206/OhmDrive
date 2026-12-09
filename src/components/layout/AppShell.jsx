import { Outlet, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Zap, Flame, ShieldAlert, Volume2, VolumeX, Music } from 'lucide-react'
import BottomNav from './BottomNav'
import KiloMascot from '../mascot/KiloMascot'
import { NeonButton } from '../ui'
import { useGameStore } from '../../store/useGameStore'
import {
  playClick,
  startBackgroundMusic,
  stopBackgroundMusic,
} from '../../utils/soundEngine'

/**
 * Main responsive application shell with compact top status bar, optional BGM toggle,
 * first-visit welcome modal, and persistent 4-tab BottomNav.
 */
export default function AppShell() {
  const user = useGameStore((state) => state.user)
  const soundEnabled = useGameStore((state) => state.soundEnabled)
  const toggleSound = useGameStore((state) => state.toggleSound)
  const musicEnabled = useGameStore((state) => state.musicEnabled)
  const toggleMusic = useGameStore((state) => state.toggleMusic)
  const hasSeenWelcome = useGameStore((state) => state.hasSeenWelcome)
  const markWelcomeSeen = useGameStore((state) => state.markWelcomeSeen)

  const handleToggleSound = () => {
    const nextEnabled = !soundEnabled
    toggleSound()
    if (nextEnabled) {
      setTimeout(() => playClick(), 0)
    }
  }

  const handleToggleMusic = () => {
    const nextEnabled = !musicEnabled
    toggleMusic()
    if (nextEnabled) {
      startBackgroundMusic()
    } else {
      stopBackgroundMusic()
    }
  }

  const handleEnterApp = () => {
    playClick()
    markWelcomeSeen()
  }

  return (
    <div className="bg-pcb-grid min-h-[100dvh] text-slate-100">
      <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col border-x border-pcb-trace/40 bg-pcb-base/80 md:max-w-5xl">
        {/* Top Status Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-pcb-trace bg-pcb-panel/90 px-2.5 py-2.5 backdrop-blur-md sm:px-4 sm:py-3">
          <Link to="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-neon-volt/50 bg-neon-volt/10 text-neon-volt shadow-neon-volt sm:h-8 sm:w-8">
              <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span className="whitespace-nowrap font-display text-base font-bold tracking-tight text-white sm:text-lg">
              Ohm<span className="text-neon-volt">Drive</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold sm:gap-2.5 sm:text-xs">
            <div className="hidden items-center gap-1 whitespace-nowrap rounded-lg border border-pcb-trace bg-pcb-elevated px-2 py-1 text-neon-amp sm:flex">
              <Flame className="h-3.5 w-3.5 shrink-0" />
              <span>{user?.streakDays ?? 1}d</span>
            </div>
            <div className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-pcb-trace bg-pcb-elevated px-1.5 py-1 text-neon-volt sm:px-2">
              <Zap className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
              <span>{user?.totalWattsXp ?? 0} W</span>
            </div>
            <div className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-pcb-trace bg-pcb-elevated px-1.5 py-1 text-neon-watt sm:px-2">
              <ShieldAlert className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
              <span>{user?.currentFuses ?? 5}/5</span>
            </div>
            <button
              type="button"
              onClick={handleToggleMusic}
              aria-label={musicEnabled ? 'Pausar música de fondo' : 'Activar música de fondo'}
              title={musicEnabled ? 'Música de fondo activada' : 'Música de fondo desactivada'}
              className={[
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors',
                musicEnabled
                  ? 'border-neon-amp/50 bg-neon-amp/15 text-neon-amp hover:bg-neon-amp/25'
                  : 'border-pcb-trace bg-pcb-elevated text-slate-500 hover:text-slate-300',
              ].join(' ')}
            >
              <Music className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? 'Silenciar efectos de sonido' : 'Activar efectos de sonido'}
              title={soundEnabled ? 'Sonido activado' : 'Sonido silenciado'}
              className={[
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors',
                soundEnabled
                  ? 'border-neon-volt/40 bg-neon-volt/10 text-neon-volt hover:bg-neon-volt/20'
                  : 'border-pcb-trace bg-pcb-elevated text-slate-500 hover:text-slate-300',
              ].join(' ')}
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>

        {/* Active Page Content */}
        <main className="flex-1 px-4 pb-24 pt-4">
          <Outlet />
        </main>

        <BottomNav />
      </div>

      {/* First-Visit Welcome Modal (persisted in localStorage) */}
      <AnimatePresence>
        {!hasSeenWelcome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ohmdrive-welcome-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-pcb-base/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.92, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ type: 'spring', damping: 24, stiffness: 300 }}
              className="w-full max-w-md rounded-3xl border border-neon-volt/50 bg-pcb-panel p-6 text-center shadow-neon-volt"
            >
              <div className="flex justify-center">
                <KiloMascot state="happy" size="lg" />
              </div>
              <span className="mt-3 inline-block rounded-full border border-neon-volt/40 bg-neon-volt/10 px-3 py-0.5 font-mono text-[11px] uppercase tracking-wider text-neon-volt">
                K-1L0 en línea · Circuitos en CD
              </span>
              <h2
                id="ohmdrive-welcome-title"
                className="mt-2 font-display text-2xl font-bold text-white"
              >
                ¡Bienvenido a Ohm<span className="text-neon-volt">Drive</span>!
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Domina <strong>Circuitos Eléctricos en Corriente Directa</strong> a través de{' '}
                <strong>3 Unidades</strong>, <strong>6 Niveles interactivos</strong> y un{' '}
                <strong>CyberLab</strong> en tiempo real. Tu avance se guarda automáticamente en
                este navegador.
              </p>

              <div className="mt-5">
                <NeonButton
                  variant="volt"
                  size="lg"
                  fullWidth
                  icon={<Zap className="h-4 w-4" />}
                  onClick={handleEnterApp}
                >
                  Entrar al Circuito
                </NeonButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
