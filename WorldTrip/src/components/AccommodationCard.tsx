import { Star, MapPin, Shield } from 'lucide-react'
import { ImageWithFallback } from './ImageWithFallback'

interface AccommodationCardProps {
  accommodation: {
    id: string
    name: string
    location: string
    price: number
    rating: number
    reviews: number
    image: string
    type: string
    verified?: boolean
  }
  onClick: () => void
}

export function AccommodationCard({ accommodation, onClick }: AccommodationCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="relative">
        <ImageWithFallback
          src={accommodation.image}
          alt={accommodation.name}
          className="w-full h-48 object-cover"
        />
        {accommodation.verified && (
          <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full flex items-center gap-1 text-xs">
            <Shield className="w-3 h-3" />
            <span>Verificado</span>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-gray-900 mb-1">{accommodation.name}</h3>
            <div className="flex items-center gap-1 text-gray-600 text-sm">
              <MapPin className="w-4 h-4" />
              <span>{accommodation.location}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-sm text-gray-900">{accommodation.rating}</span>
            <span className="text-sm text-gray-500">({accommodation.reviews})</span>
          </div>
          
          <div className="text-right">
            <span className="text-blue-600">${accommodation.price}</span>
            <span className="text-sm text-gray-600"> /noche</span>
          </div>
        </div>
      </div>
    </div>
  )
}
