import { useState, useEffect } from 'react'
import { CreditCard, Wallet, Shield, CheckCircle } from 'lucide-react'
import { Header } from '../components/Header'
import { projectId } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface PaymentScreenProps {
  accessToken: string | null
  bookingData: any
  onBack: () => void
  onNavigate: (screen: Screen, data?: any) => void
}

export function PaymentScreen({ accessToken, bookingData, onBack, onNavigate }: PaymentScreenProps) {
  const [paymentMethod, setPaymentMethod] = useState('wallet')
  const [walletBalance, setWalletBalance] = useState(0)
  const [loading, setLoading] = useState(false)
  const [loadingWallet, setLoadingWallet] = useState(true)

  useEffect(() => {
    if (accessToken) {
      loadWalletBalance()
    }
  }, [accessToken])

  const loadWalletBalance = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/wallet`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setWalletBalance(data.wallet.balance)
      }
    } catch (error) {
      console.log('Error loading wallet:', error)
    } finally {
      setLoadingWallet(false)
    }
  }

  const handlePayment = async () => {
    if (!accessToken) {
      alert('Debes iniciar sesión para realizar una reserva')
      return
    }

    const serviceFee = Math.round(bookingData.totalPrice * 0.05)
    const total = bookingData.totalPrice + serviceFee

    if (paymentMethod === 'wallet' && walletBalance < total) {
      alert('Saldo insuficiente. Por favor recarga tu billetera.')
      onNavigate('wallet')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/reservations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({
            type: bookingData.type,
            itemId: bookingData.itemId,
            itemName: bookingData.itemName,
            itemLocation: bookingData.itemLocation,
            dates: bookingData.dates,
            guests: bookingData.guests,
            pricePerNight: bookingData.pricePerNight,
            nights: bookingData.nights,
            subtotal: bookingData.totalPrice,
            serviceFee: serviceFee,
            totalPrice: total,
            paymentMethod: paymentMethod
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar el pago')
      }

      // Navigate to success screen with token
      onNavigate('payment-success', { 
        reservation: data.reservation,
        token: data.token
      })
    } catch (error: any) {
      alert(error.message || 'Error al procesar el pago')
      console.log('Payment error:', error)
    } finally {
      setLoading(false)
    }
  }

  const serviceFee = Math.round(bookingData.totalPrice * 0.05)
  const total = bookingData.totalPrice + serviceFee

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <Header 
        title="Confirmación de pago"
        showBack
        onBack={onBack}
      />

      <div className="px-4 py-6 max-w-md mx-auto space-y-4">
        {/* Booking Summary */}
        <div className="bg-white rounded-2xl p-4">
          <h3 className="text-gray-900 mb-3">Resumen de reserva</h3>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">{bookingData.itemName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Ubicación</span>
              <span className="text-gray-900">{bookingData.itemLocation}</span>
            </div>
            {bookingData.dates && (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-600">Check-in</span>
                  <span className="text-gray-900">
                    {new Date(bookingData.dates.checkIn).toLocaleDateString('es-ES')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Check-out</span>
                  <span className="text-gray-900">
                    {new Date(bookingData.dates.checkOut).toLocaleDateString('es-ES')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Noches</span>
                  <span className="text-gray-900">{bookingData.nights}</span>
                </div>
              </>
            )}
            {bookingData.guests && (
              <div className="flex justify-between">
                <span className="text-gray-600">Huéspedes</span>
                <span className="text-gray-900">{bookingData.guests}</span>
              </div>
            )}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="bg-white rounded-2xl p-4">
          <h3 className="text-gray-900 mb-3">Desglose de costos</h3>
          
          <div className="space-y-2 text-sm mb-3">
            <div className="flex justify-between">
              <span className="text-gray-600">
                ${bookingData.pricePerNight} x {bookingData.nights} noches
              </span>
              <span className="text-gray-900">${bookingData.totalPrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Comisión de servicio</span>
              <span className="text-gray-900">${serviceFee}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200 flex justify-between">
            <span className="text-gray-900">Total</span>
            <span className="text-blue-600">${total}</span>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-white rounded-2xl p-4">
          <h3 className="text-gray-900 mb-3">Método de pago</h3>
          
          <div className="space-y-3">
            <button
              onClick={() => setPaymentMethod('wallet')}
              className={`w-full p-4 border-2 rounded-xl transition-colors flex items-center gap-3 ${
                paymentMethod === 'wallet'
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                paymentMethod === 'wallet' ? 'bg-blue-600' : 'bg-gray-100'
              }`}>
                <Wallet className={`w-5 h-5 ${
                  paymentMethod === 'wallet' ? 'text-white' : 'text-gray-600'
                }`} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-gray-900 text-sm">Billetera WorldKey</p>
                {!loadingWallet && (
                  <p className="text-xs text-gray-600">
                    Saldo: ${walletBalance}
                  </p>
                )}
              </div>
              {paymentMethod === 'wallet' && (
                <CheckCircle className="w-5 h-5 text-blue-600" />
              )}
            </button>

            <button
              onClick={() => setPaymentMethod('card')}
              className={`w-full p-4 border-2 rounded-xl transition-colors flex items-center gap-3 ${
                paymentMethod === 'card'
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                paymentMethod === 'card' ? 'bg-blue-600' : 'bg-gray-100'
              }`}>
                <CreditCard className={`w-5 h-5 ${
                  paymentMethod === 'card' ? 'text-white' : 'text-gray-600'
                }`} />
              </div>
              <div className="flex-1 text-left">
                <p className="text-gray-900 text-sm">Tarjeta vinculada</p>
                <p className="text-xs text-gray-600">**** **** **** 4242</p>
              </div>
              {paymentMethod === 'card' && (
                <CheckCircle className="w-5 h-5 text-blue-600" />
              )}
            </button>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-green-50 rounded-2xl p-4 flex items-start gap-3">
          <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-green-800">
            Tu pago está protegido por WorldKey. Recibirás un token blockchain como comprobante de tu reserva.
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-4 z-50">
        <div className="max-w-md mx-auto">
          <button
            onClick={handlePayment}
            disabled={loading || (paymentMethod === 'wallet' && walletBalance < total)}
            className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Procesando...' : `Confirmar y pagar $${total}`}
          </button>
        </div>
      </div>
    </div>
  )
}
