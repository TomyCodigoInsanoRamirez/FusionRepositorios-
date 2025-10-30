import { useState, useEffect } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { Header } from '../components/Header'
import { AccommodationCard } from '../components/AccommodationCard'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface ExploreDestinationsScreenProps {
  onBack: () => void
  onNavigate: (screen: Screen, data?: any) => void
}

export function ExploreDestinationsScreen({ onBack, onNavigate }: ExploreDestinationsScreenProps) {
  const [accommodations, setAccommodations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    type: 'all',
    priceRange: 'all',
    country: 'all'
  })

  useEffect(() => {
    loadAccommodations()
  }, [])

  const loadAccommodations = async () => {
    try {
      setLoading(true)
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
    } finally {
      setLoading(false)
    }
  }

  const filteredAccommodations = accommodations.filter(acc => {
    if (filters.type !== 'all' && acc.type !== filters.type) return false
    if (filters.country !== 'all' && acc.country !== filters.country) return false
    if (filters.priceRange === 'budget' && acc.price > 150) return false
    if (filters.priceRange === 'luxury' && acc.price < 300) return false
    return true
  })

  const countries = [...new Set(accommodations.map(acc => acc.country))]

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        title="Explorar destinos"
        showBack
        onBack={onBack}
      />

      <div className="px-4 py-6 max-w-md mx-auto space-y-4">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-gray-900 mb-2">
            <SlidersHorizontal className="w-5 h-5" />
            <span>Filtros</span>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Tipo de alojamiento</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">Todos</option>
              <option value="house">Casas</option>
              <option value="apartment">Apartamentos</option>
              <option value="hotel">Hoteles</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">País</label>
            <select
              value={filters.country}
              onChange={(e) => setFilters({ ...filters, country: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">Todos</option>
              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-2">Rango de precio</label>
            <div className="flex gap-2">
              <button
                onClick={() => setFilters({ ...filters, priceRange: 'all' })}
                className={`flex-1 px-4 py-2 rounded-xl transition-colors ${
                  filters.priceRange === 'all' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilters({ ...filters, priceRange: 'budget' })}
                className={`flex-1 px-4 py-2 rounded-xl transition-colors ${
                  filters.priceRange === 'budget' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                $-$$
              </button>
              <button
                onClick={() => setFilters({ ...filters, priceRange: 'luxury' })}
                className={`flex-1 px-4 py-2 rounded-xl transition-colors ${
                  filters.priceRange === 'luxury' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                $$$
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div>
          <p className="text-sm text-gray-600 mb-3">
            {filteredAccommodations.length} alojamientos encontrados
          </p>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAccommodations.map((acc) => (
                <AccommodationCard
                  key={acc.id}
                  accommodation={acc}
                  onClick={() => onNavigate('accommodation-details', { id: acc.id })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
