import { useState, useEffect } from 'react'
import { Search, TrendingUp, MapPin, UtensilsCrossed, Car, Home, Hotel, Sparkles, type LucideIcon } from 'lucide-react'
import { Header } from '../components/Header'
import { ImageWithFallback } from '../components/ImageWithFallback'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface DashboardScreenProps {
  accessToken: string | null
  userProfile: any
  onNavigate: (screen: Screen, data?: any) => void
  onNotifications: () => void
}

export function DashboardScreen({ accessToken, userProfile, onNavigate, onNotifications }: DashboardScreenProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [featuredAccommodations, setFeaturedAccommodations] = useState<any[]>([])
  const [unreadNotifications, setUnreadNotifications] = useState(0)

  useEffect(() => {
    loadFeaturedAccommodations()
    if (accessToken) {
      loadUnreadNotifications()
    }
  }, [accessToken])

  const loadFeaturedAccommodations = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/accommodations`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setFeaturedAccommodations(data.accommodations.slice(0, 3))
      }
    } catch (error) {
      console.log('Error loading accommodations:', error)
    }
  }

  const loadUnreadNotifications = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/notifications`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        const unread = data.notifications.filter((n: any) => !n.read).length
        setUnreadNotifications(unread)
      }
    } catch (error) {
      console.log('Error loading notifications:', error)
    }
  }

  const quickActions: Array<{
    id: string
    icon: LucideIcon
    label: string
    color: string
    target: Screen
  }> = [
    { id: 'houses', icon: Home, label: 'Casas', color: 'bg-blue-100 text-blue-600', target: 'explore' },
    { id: 'hotels', icon: Hotel, label: 'Hoteles', color: 'bg-green-100 text-green-600', target: 'explore' },
    { id: 'restaurants', icon: UtensilsCrossed, label: 'Comidas', color: 'bg-orange-100 text-orange-600', target: 'restaurants' },
    { id: 'transport', icon: Car, label: 'Transporte', color: 'bg-purple-100 text-purple-600', target: 'transport' }
  ]

  const destinations = [
    { name: 'Tulum, México', image: 'https://images.unsplash.com/photo-1677190324951-93ebc25631c8?w=400' },
    { name: 'Barcelona, España', image: 'https://images.unsplash.com/photo-1700126689261-1f5bdfe5adcc?w=400' },
    { name: 'Dubái, EAU', image: 'https://images.unsplash.com/photo-1614506660579-c6c478e2f349?w=400' }
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        title="WorldTrip"
        onNotifications={onNotifications}
        unreadCount={unreadNotifications}
      />

      <div className="px-4 py-6 max-w-md mx-auto space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-br from-blue-600 to-green-500 rounded-3xl p-6 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5" />
            <span className="text-sm text-blue-100">
              {userProfile ? `Hola, ${userProfile.name}` : 'Bienvenido'}
            </span>
          </div>
          <h2 className="text-white mb-1">¿A dónde viajas?</h2>
          {userProfile && (
            <p className="text-blue-100 text-sm">
              Tienes {userProfile.points || 0} puntos WorldTrip
            </p>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar destinos, hoteles..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-gray-900 mb-3">Acceso rápido</h3>
          <div className="grid grid-cols-4 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <button
                  key={action.id}
                  onClick={() => onNavigate(action.target)}
                  className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl hover:shadow-md transition-shadow"
                >
                  <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs text-gray-700">{action.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Popular Destinations */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-gray-900">Destinos populares</h3>
            <button 
              onClick={() => onNavigate('explore')}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Ver todos
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
            {destinations.map((dest, index) => (
              <div
                key={index}
                onClick={() => onNavigate('explore')}
                className="flex-shrink-0 w-40 cursor-pointer"
              >
                <div className="relative rounded-2xl overflow-hidden mb-2">
                  <ImageWithFallback
                    src={dest.image}
                    alt={dest.name}
                    className="w-full h-28 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <p className="text-white text-sm">{dest.name}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Accommodations */}
        {featuredAccommodations.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <h3 className="text-gray-900">Destacados</h3>
            </div>
            <div className="space-y-3">
              {featuredAccommodations.map((acc) => (
                <div
                  key={acc.id}
                  onClick={() => onNavigate('accommodation-details', { id: acc.id })}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex gap-3">
                    <ImageWithFallback
                      src={acc.image}
                      alt={acc.name}
                      className="w-24 h-24 object-cover"
                    />
                    <div className="flex-1 py-2 pr-3">
                      <h4 className="text-gray-900 text-sm mb-1">{acc.name}</h4>
                      <div className="flex items-center gap-1 text-gray-600 text-xs mb-2">
                        <MapPin className="w-3 h-3" />
                        <span>{acc.location}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-blue-600 text-sm">${acc.price}/noche</span>
                        <span className="text-xs text-gray-600">★ {acc.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
