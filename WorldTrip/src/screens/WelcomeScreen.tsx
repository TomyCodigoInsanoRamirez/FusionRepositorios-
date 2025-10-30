import { Plane, Shield, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'

interface WelcomeScreenProps {
  onLogin: () => void
  onSignup: () => void
  onExplore: () => void
}

export function WelcomeScreen({ onLogin, onSignup, onExplore }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-green-500 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-white">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="relative">
            <Plane className="w-24 h-24 mb-4" strokeWidth={1.5} />
            <Sparkles className="w-8 h-8 absolute -top-2 -right-2 text-yellow-300" />
          </div>
        </motion.div>
        
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-white text-center mb-3"
        >
          WorldTrip
        </motion.h1>
        
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-blue-100 text-center mb-12 max-w-sm"
        >
          Viaja seguro con tu identidad digital
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="w-full max-w-sm space-y-3 mb-8"
        >
          <button
            onClick={onLogin}
            className="w-full bg-white text-blue-600 px-6 py-4 rounded-2xl hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
          >
            <Shield className="w-5 h-5" />
            <span>Iniciar sesión con WorldKey</span>
          </button>

          <button
            onClick={onSignup}
            className="w-full bg-blue-700 text-white px-6 py-4 rounded-2xl hover:bg-blue-800 transition-colors border border-blue-400"
          >
            Crear cuenta WorldKey
          </button>

          <button
            onClick={onExplore}
            className="w-full text-white px-6 py-3 hover:bg-white/10 transition-colors rounded-2xl"
          >
            Explorar como invitado
          </button>
        </motion.div>

        <div className="flex items-center gap-6 text-blue-100 text-sm">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span>Verificado</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>Seguro</span>
          </div>
        </div>
      </div>
    </div>
  )
}
