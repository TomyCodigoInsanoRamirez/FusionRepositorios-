import { Calendar, MapPin, QrCode } from 'lucide-react'

interface ReservationCardProps {
  reservation: {
    id: string
    type: string
    itemId: string
    dates: { checkIn: string; checkOut: string }
    status: string
    totalPrice: number
    tokenId: string
  }
  itemName?: string
  itemLocation?: string
  onViewToken: () => void
}

export function ReservationCard({ reservation, itemName, itemLocation, onViewToken }: ReservationCardProps) {
  const statusColors = {
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    cancelled: 'bg-red-100 text-red-800'
  }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-gray-900 mb-1">{itemName || 'Reserva'}</h3>
          {itemLocation && (
            <div className="flex items-center gap-1 text-gray-600 text-sm">
              <MapPin className="w-4 h-4" />
              <span>{itemLocation}</span>
            </div>
          )}
        </div>
        <span className={`px-3 py-1 rounded-full text-xs ${statusColors[reservation.status as keyof typeof statusColors]}`}>
          {reservation.status === 'confirmed' ? 'Confirmada' : 
           reservation.status === 'pending' ? 'Pendiente' : 'Cancelada'}
        </span>
      </div>
      
      <div className="flex items-center gap-4 mb-3 text-sm text-gray-700">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-500" />
          <span>{new Date(reservation.dates.checkIn).toLocaleDateString('es-ES')}</span>
        </div>
        <span className="text-gray-400">→</span>
        <span>{new Date(reservation.dates.checkOut).toLocaleDateString('es-ES')}</span>
      </div>
      
      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <div>
          <span className="text-sm text-gray-600">Total: </span>
          <span className="text-blue-600">${reservation.totalPrice}</span>
        </div>
        
        <button
          onClick={onViewToken}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          <QrCode className="w-4 h-4" />
          <span>Ver Token</span>
        </button>
      </div>
    </div>
  )
}
