import { useState, useEffect } from 'react'
import { Star, MapPin, Clock, DollarSign } from 'lucide-react'
import { Header } from '../components/Header'
import { ImageWithFallback } from '../components/ImageWithFallback'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface RestaurantsScreenProps {
  onBack: () => void
  onNavigate: (screen: Screen, data?: any) => void
}

export function RestaurantsScreen({ onBack, onNavigate: _onNavigate }: RestaurantsScreenProps) {
  const [restaurants, setRestaurants] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRestaurants()
  }, [])

  const loadRestaurants = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/restaurants`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setRestaurants(data.restaurants)
      }
    } catch (error) {
      console.log('Error loading restaurants:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        title="Restaurantes"
        showBack
        onBack={onBack}
      />

      <div className="px-4 py-6 max-w-md mx-auto space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            {restaurants.map((restaurant) => (
              <div
                key={restaurant.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <ImageWithFallback
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="w-full h-48 object-cover"
                />
                
                <div className="p-4">
                  <h3 className="text-gray-900 mb-2">{restaurant.name}</h3>
                  
                  <div className="flex items-center gap-1 text-gray-600 text-sm mb-3">
                    <MapPin className="w-4 h-4" />
                    <span>{restaurant.location}</span>
                  </div>

                  <div className="flex items-center gap-4 mb-3 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-gray-900">{restaurant.rating}</span>
                    </div>
                    <span className="text-gray-600">•</span>
                    <span className="text-gray-600">{restaurant.cuisine}</span>
                    <span className="text-gray-600">•</span>
                    <div className="flex items-center gap-1 text-green-600">
                      <DollarSign className="w-4 h-4" />
                      <span>{restaurant.priceRange}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <Clock className="w-4 h-4" />
                    <span>{restaurant.hours}</span>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors text-sm">
                      Reservar mesa
                    </button>
                    <button className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-200 transition-colors text-sm">
                      Ordenar anticipadamente
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
