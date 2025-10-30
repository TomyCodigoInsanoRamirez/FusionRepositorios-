import { useState, useEffect } from 'react'
import { MapPin, Star, Wifi, Waves, UtensilsCrossed, Car, Shield, Calendar } from 'lucide-react'
import { Header } from '../components/Header'
import { ImageWithFallback } from '../components/ImageWithFallback'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface AccommodationDetailsScreenProps {
  accommodationId: string
  accessToken: string | null
  onBack: () => void
  onNavigate: (screen: Screen, data?: any) => void
}

export function AccommodationDetailsScreen({ 
  accommodationId, 
  accessToken,
  onBack, 
  onNavigate 
}: AccommodationDetailsScreenProps) {
  const [accommodation, setAccommodation] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [dates, setDates] = useState({
    checkIn: '',
    checkOut: ''
  })
  const [guests, setGuests] = useState(1)

  useEffect(() => {
    loadAccommodation()
  }, [accommodationId])

  const loadAccommodation = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/accommodations/${accommodationId}`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setAccommodation(data.accommodation)
      }
    } catch (error) {
      console.log('Error loading accommodation:', error)
    } finally {
      setLoading(false)
    }
  }

  const amenityIcons: any = {
    'WiFi': Wifi,
    'Piscina': Waves,
    'Restaurante': UtensilsCrossed,
    'Estacionamiento': Car,
    'Desayuno incluido': UtensilsCrossed
  }

  const handleReserve = () => {
    if (!accessToken) {
      alert('Inicia sesión para realizar una reserva')
      onNavigate('login')
      return
    }

    if (!dates.checkIn || !dates.checkOut) {
      alert('Por favor selecciona las fechas de check-in y check-out')
      return
    }

    const nights = Math.ceil(
      (new Date(dates.checkOut).getTime() - new Date(dates.checkIn).getTime()) / (1000 * 60 * 60 * 24)
    )
    const totalPrice = accommodation.price * nights

    onNavigate('payment', {
      type: 'accommodation',
      itemId: accommodation.id,
      itemName: accommodation.name,
      itemLocation: accommodation.location,
      dates,
      guests,
      pricePerNight: accommodation.price,
      nights,
      totalPrice
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!accommodation) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-600">Alojamiento no encontrado</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white pb-32">
      <Header 
        title={accommodation.name}
        showBack
        onBack={onBack}
      />

      <div className="max-w-md mx-auto">
        {/* Image */}
        <ImageWithFallback
          src={accommodation.image}
          alt={accommodation.name}
          className="w-full h-64 object-cover"
        />

        <div className="px-4 py-6 space-y-6">
          {/* Title and Rating */}
          <div>
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h1 className="text-gray-900 mb-2">{accommodation.name}</h1>
                <div className="flex items-center gap-1 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{accommodation.location}</span>
                </div>
              </div>
              {accommodation.verified && (
                <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full flex items-center gap-1 text-sm">
                  <Shield className="w-4 h-4" />
                  <span>Verificado</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                <span className="text-gray-900">{accommodation.rating}</span>
                <span className="text-gray-600">({accommodation.reviews} reseñas)</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-gray-900 mb-2">Descripción</h3>
            <p className="text-gray-700">{accommodation.description}</p>
          </div>

          {/* Amenities */}
          <div>
            <h3 className="text-gray-900 mb-3">Servicios incluidos</h3>
            <div className="grid grid-cols-2 gap-3">
              {accommodation.amenities?.map((amenity: string, index: number) => {
                const Icon = amenityIcons[amenity] || Shield
                return (
                  <div key={index} className="flex items-center gap-2 text-gray-700">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Icon className="w-4 h-4 text-blue-600" />
                    </div>
                    <span className="text-sm">{amenity}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Booking */}
          <div className="bg-gray-50 rounded-2xl p-4 space-y-4">
            <h3 className="text-gray-900">Reserva tu estancia</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Check-in</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    value={dates.checkIn}
                    onChange={(e) => setDates({ ...dates, checkIn: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Check-out</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    value={dates.checkOut}
                    onChange={(e) => setDates({ ...dates, checkOut: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">Huéspedes</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setGuests(Math.max(1, guests - 1))}
                  className="w-10 h-10 bg-white border border-gray-300 rounded-xl hover:bg-gray-50"
                >
                  -
                </button>
                <span className="flex-1 text-center text-gray-900">{guests}</span>
                <button
                  onClick={() => setGuests(guests + 1)}
                  className="w-10 h-10 bg-white border border-gray-300 rounded-xl hover:bg-gray-50"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-4 z-50">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-gray-600 text-sm">Precio por noche</p>
            <p className="text-gray-900">
              <span className="text-blue-600">${accommodation.price}</span>
            </p>
          </div>
          <button
            onClick={handleReserve}
            className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Reservar ahora
          </button>
        </div>
      </div>
    </div>
  )
}
