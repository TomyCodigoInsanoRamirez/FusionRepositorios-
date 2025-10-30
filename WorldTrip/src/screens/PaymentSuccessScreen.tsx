import { CheckCircle, Download, Share2 } from 'lucide-react'
import { motion } from 'motion/react'
import QRCode from 'react-qr-code'
import type { Screen } from '../types/navigation'

interface PaymentSuccessScreenProps {
  reservation: any
  token: any
  onNavigate: (screen: Screen) => void
}

export function PaymentSuccessScreen({ reservation, token, onNavigate }: PaymentSuccessScreenProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
          className="mb-6"
        >
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center">
            <CheckCircle className="w-16 h-16 text-white" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-900 text-center mb-2"
        >
          ¡Reserva confirmada!
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-gray-600 text-center mb-8"
        >
          Tu reserva ha sido procesada exitosamente
        </motion.p>

        {/* QR Code */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-3xl p-8 shadow-lg mb-6 max-w-sm w-full"
        >
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-white rounded-2xl">
              <QRCode value={token.hash} size={200} />
            </div>
          </div>

          <div className="text-center mb-4">
            <p className="text-sm text-gray-600 mb-1">Token WorldTrip</p>
            <p className="text-xs text-gray-500 font-mono break-all">
              {token.id}
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Blockchain</span>
              <span className="text-gray-900">{token.blockchain}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Estado</span>
              <span className="text-green-600">Confirmado</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Fecha</span>
              <span className="text-gray-900">
                {new Date(token.createdAt).toLocaleDateString('es-ES')}
              </span>
            </div>
          </div>
        </motion.div>

        {reservation && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="bg-white rounded-2xl p-4 shadow-sm mb-6 max-w-sm w-full text-sm"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">Reserva</span>
              <span className="text-blue-600 font-medium">{reservation.itemName}</span>
            </div>
            {reservation.itemLocation && (
              <div className="flex items-center justify-between mb-2 text-gray-600">
                <span>Ubicación</span>
                <span>{reservation.itemLocation}</span>
              </div>
            )}
            {reservation.dates && (
              <div className="flex items-center justify-between mb-2 text-gray-600">
                <span>Estancia</span>
                <span>
                  {new Date(reservation.dates.checkIn).toLocaleDateString('es-ES')} ·{' '}
                  {new Date(reservation.dates.checkOut).toLocaleDateString('es-ES')}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-gray-600">
              <span>Total</span>
              <span className="text-blue-600 font-medium">${reservation.totalPrice}</span>
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3 mb-8 max-w-sm w-full"
        >
          <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
            <Download className="w-4 h-4" />
            <span className="text-sm">Descargar</span>
          </button>
          <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
            <Share2 className="w-4 h-4" />
            <span className="text-sm">Compartir</span>
          </button>
        </motion.div>

        {/* Navigation Buttons */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="space-y-3 max-w-sm w-full"
        >
          <button
            onClick={() => onNavigate('reservations')}
            className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Ver mis reservas
          </button>
          <button
            onClick={() => onNavigate('dashboard')}
            className="w-full text-gray-700 px-6 py-3 hover:bg-white/50 transition-colors rounded-xl"
          >
            Volver al inicio
          </button>
        </motion.div>
      </div>
    </div>
  )
}
