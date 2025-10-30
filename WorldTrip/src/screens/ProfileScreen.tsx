import { User, Shield, Award, Settings, LogOut, ChevronRight, FileCheck, Globe, CreditCard } from 'lucide-react'
import { Header } from '../components/Header'
import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface ProfileScreenProps {
  accessToken: string | null
  userProfile: any
  onBack: () => void
  onNavigate: (screen: Screen) => void
  onLogout: () => void
}

export function ProfileScreen({ accessToken, userProfile, onBack, onNavigate, onLogout }: ProfileScreenProps) {
  const supabase = createClient(
    `https://${projectId}.supabase.co`,
    publicAnonKey
  )

  const handleLogout = async () => {
    await supabase.auth.signOut()
    onLogout()
  }

  if (!accessToken) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <Header title="Perfil" showBack onBack={onBack} />
        <div className="px-4 py-12 text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Inicia sesión para ver tu perfil</p>
          <button
            onClick={() => onNavigate('login')}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Iniciar sesión
          </button>
        </div>
      </div>
    )
  }

  const menuItems = [
    {
      icon: FileCheck,
      label: 'Documentos verificados',
      description: 'Gestiona tus documentos WorldKey',
      color: 'bg-green-100 text-green-600'
    },
    {
      icon: CreditCard,
      label: 'Métodos de pago',
      description: 'Tarjetas y cuentas vinculadas',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      icon: Globe,
      label: 'Idioma y moneda',
      description: 'Español • USD',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      icon: Shield,
      label: 'Seguridad',
      description: 'Autenticación y privacidad',
      color: 'bg-orange-100 text-orange-600'
    },
    {
      icon: Settings,
      label: 'Configuración',
      description: 'Preferencias de la app',
      color: 'bg-gray-100 text-gray-600'
    }
  ]

  const getLevelBadge = (level: string) => {
    const badges: any = {
      'Explorer': { color: 'bg-blue-100 text-blue-700', emoji: '🌍' },
      'Traveler': { color: 'bg-green-100 text-green-700', emoji: '✈️' },
      'Adventurer': { color: 'bg-purple-100 text-purple-700', emoji: '🏔️' },
      'Legend': { color: 'bg-yellow-100 text-yellow-700', emoji: '⭐' }
    }
    return badges[level] || badges['Explorer']
  }

  const badge = getLevelBadge(userProfile?.level || 'Explorer')

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        title="Perfil"
        showBack
        onBack={onBack}
      />

      <div className="px-4 py-6 max-w-md mx-auto space-y-4">
        {/* Profile Card */}
        <div className="bg-gradient-to-br from-blue-600 to-green-500 rounded-3xl p-6 text-white">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-3xl">
              {userProfile?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1">
              <h2 className="text-white mb-1">{userProfile?.name || 'Usuario'}</h2>
              <p className="text-blue-100 text-sm mb-2">{userProfile?.email}</p>
              <div className={`inline-flex items-center gap-2 px-3 py-1 ${badge.color} rounded-full text-xs`}>
                <span>{badge.emoji}</span>
                <span>{userProfile?.level || 'Explorer'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/20">
            <div>
              <p className="text-blue-100 text-xs mb-1">Puntos</p>
              <p className="text-white flex items-center gap-1">
                <Award className="w-4 h-4" />
                <span>{userProfile?.points || 0}</span>
              </p>
            </div>
            <div>
              <p className="text-blue-100 text-xs mb-1">País</p>
              <p className="text-white">{userProfile?.country || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* WorldKey Status */}
        <div className="bg-white rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <p className="text-gray-900 text-sm">Identidad WorldKey</p>
              <p className="text-green-600 text-xs">Verificada</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            return (
              <button
                key={index}
                className="w-full bg-white rounded-2xl p-4 hover:shadow-md transition-shadow text-left"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 ${item.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-900 text-sm">{item.label}</p>
                    <p className="text-gray-600 text-xs">{item.description}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                </div>
              </button>
            )
          })}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full bg-red-50 text-red-600 px-6 py-4 rounded-2xl hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  )
}
