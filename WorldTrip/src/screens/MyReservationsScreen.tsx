import { useState, useEffect } from 'react'
import { Calendar, Package } from 'lucide-react'
import { Header } from '../components/Header'
import { ReservationCard } from '../components/ReservationCard'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface MyReservationsScreenProps {
  accessToken: string | null
  onBack: () => void
  onNavigate: (screen: Screen, data?: any) => void
}

export function MyReservationsScreen({ accessToken, onBack, onNavigate }: MyReservationsScreenProps) {
  const [reservations, setReservations] = useState<any[]>([])
  const [accommodations, setAccommodations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('active')

  useEffect(() => {
    if (accessToken) {
      loadReservations()
      loadAccommodations()
    }
  }, [accessToken])

  const loadReservations = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/reservations`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setReservations(data.reservations)
      }
    } catch (error) {
      console.log('Error loading reservations:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAccommodations = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/accommodations`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setAccommodations(data.accommodations)
      }
    } catch (error) {
      console.log('Error loading accommodations:', error)
    }
  }

  const getAccommodationData = (itemId: string) => {
    return accommodations.find(acc => acc.id === itemId)
  }

  const activeReservations = reservations.filter(r => r.status === 'confirmed')
  const pastReservations = reservations.filter(r => r.status === 'cancelled' || new Date(r.dates.checkOut) < new Date())

  if (!accessToken) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <Header title="Mis reservas" showBack onBack={onBack} />
        <div className="px-4 py-12 text-center">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Inicia sesión para ver tus reservas</p>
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

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        title="Mis reservas"
        showBack
        onBack={onBack}
      />

      <div className="px-4 py-6 max-w-md mx-auto space-y-4">
        {/* Tabs */}
        <div className="bg-white rounded-2xl p-2 flex gap-2">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex-1 px-4 py-3 rounded-xl transition-colors ${
              activeTab === 'active'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Activas ({activeReservations.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`flex-1 px-4 py-3 rounded-xl transition-colors ${
              activeTab === 'past'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Pasadas ({pastReservations.length})
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === 'active' && (
              <div className="space-y-4">
                {activeReservations.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No tienes reservas activas</p>
                    <button
                      onClick={() => onNavigate('explore')}
                      className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
                    >
                      Explorar destinos
                    </button>
                  </div>
                ) : (
                  activeReservations.map((reservation) => {
                    const accommodation = getAccommodationData(reservation.itemId)
                    return (
                      <ReservationCard
                        key={reservation.id}
                        reservation={reservation}
                        itemName={accommodation?.name}
                        itemLocation={accommodation?.location}
                        onViewToken={() => onNavigate('token-details', { tokenId: reservation.tokenId })}
                      />
                    )
                  })
                )}
              </div>
            )}

            {activeTab === 'past' && (
              <div className="space-y-4">
                {pastReservations.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No tienes reservas pasadas</p>
                  </div>
                ) : (
                  pastReservations.map((reservation) => {
                    const accommodation = getAccommodationData(reservation.itemId)
                    return (
                      <ReservationCard
                        key={reservation.id}
                        reservation={reservation}
                        itemName={accommodation?.name}
                        itemLocation={accommodation?.location}
                        onViewToken={() => onNavigate('token-details', { tokenId: reservation.tokenId })}
                      />
                    )
                  })
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
