import { Home, Search, Wallet, Calendar, User } from 'lucide-react'
import type { Screen } from '../types/navigation'

interface NavigationProps {
  currentScreen: Screen
  onNavigate: (screen: Screen) => void
}

export function Navigation({ currentScreen, onNavigate }: NavigationProps) {
  const navItems: Array<{ id: Screen; icon: typeof Home; label: string }> = [
    { id: 'dashboard', icon: Home, label: 'Inicio' },
    { id: 'explore', icon: Search, label: 'Explorar' },
    { id: 'wallet', icon: Wallet, label: 'Billetera' },
    { id: 'reservations', icon: Calendar, label: 'Reservas' },
    { id: 'profile', icon: User, label: 'Perfil' }
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-50">
      <div className="max-w-md mx-auto flex justify-around items-center">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentScreen === item.id
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center gap-1 px-3 py-2 transition-colors"
            >
              <Icon 
                className={`w-6 h-6 ${isActive ? 'text-blue-600' : 'text-gray-400'}`}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className={`text-xs ${isActive ? 'text-blue-600' : 'text-gray-600'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
