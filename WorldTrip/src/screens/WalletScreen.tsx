import { useState, useEffect } from 'react'
import { Wallet, Plus, ArrowUpRight, ArrowDownLeft, Shield } from 'lucide-react'
import { Header } from '../components/Header'
import { projectId } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface WalletScreenProps {
  accessToken: string | null
  onBack: () => void
  onNavigate: (screen: Screen) => void
}

export function WalletScreen({ accessToken, onBack, onNavigate }: WalletScreenProps) {
  const [wallet, setWallet] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showRecharge, setShowRecharge] = useState(false)
  const [rechargeAmount, setRechargeAmount] = useState('')

  useEffect(() => {
    if (accessToken) {
      loadWallet()
    }
  }, [accessToken])

  const loadWallet = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/wallet`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setWallet(data.wallet)
      }
    } catch (error) {
      console.log('Error loading wallet:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRecharge = async () => {
    const amount = parseFloat(rechargeAmount)
    if (isNaN(amount) || amount <= 0) {
      alert('Por favor ingresa un monto válido')
      return
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/wallet/recharge`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({ amount })
        }
      )
      const data = await response.json()
      if (data.success) {
        setWallet(data.wallet)
        setShowRecharge(false)
        setRechargeAmount('')
      }
    } catch (error) {
      console.log('Error recharging wallet:', error)
    }
  }

  if (!accessToken) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <Header title="Billetera" showBack onBack={onBack} />
        <div className="px-4 py-12 text-center">
          <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">Inicia sesión para ver tu billetera</p>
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
        title="Billetera WorldKey"
        showBack
        onBack={onBack}
      />

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="px-4 py-6 max-w-md mx-auto space-y-4">
          {/* Balance Card */}
          <div className="bg-gradient-to-br from-blue-600 to-green-500 rounded-3xl p-6 text-white">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5" />
              <span className="text-sm text-blue-100">Saldo disponible</span>
            </div>
            <h1 className="text-white mb-6">${wallet?.balance || 0}</h1>
            <button
              onClick={() => setShowRecharge(true)}
              className="w-full bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-xl hover:bg-white/30 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span>Recargar saldo</span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button className="bg-white rounded-2xl p-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-3">
                <ArrowDownLeft className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-sm text-gray-900">Recibir</p>
            </button>
            <button className="bg-white rounded-2xl p-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-3">
                <ArrowUpRight className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-sm text-gray-900">Enviar</p>
            </button>
          </div>

          {/* Transaction History */}
          <div className="bg-white rounded-2xl p-4">
            <h3 className="text-gray-900 mb-4">Historial de transacciones</h3>
            
            {wallet?.transactions && wallet.transactions.length > 0 ? (
              <div className="space-y-3">
                {wallet.transactions.slice(0, 10).map((transaction: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === 'recharge' 
                          ? 'bg-green-100' 
                          : 'bg-red-100'
                      }`}>
                        {transaction.type === 'recharge' ? (
                          <ArrowDownLeft className="w-5 h-5 text-green-600" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm text-gray-900">
                          {transaction.type === 'recharge' ? 'Recarga' : 'Pago'}
                        </p>
                        <p className="text-xs text-gray-600">
                          {new Date(transaction.date).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                    </div>
                    <span className={`${
                      transaction.type === 'recharge' 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {transaction.type === 'recharge' ? '+' : '-'}${transaction.amount}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-6">
                No hay transacciones aún
              </p>
            )}
          </div>
        </div>
      )}

      {/* Recharge Modal */}
      {showRecharge && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
          <div className="bg-white rounded-t-3xl p-6 w-full max-w-md">
            <h3 className="text-gray-900 mb-4">Recargar saldo</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Monto</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="number"
                    value={rechargeAmount}
                    onChange={(e) => setRechargeAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                {[50, 100, 200, 500].map(amount => (
                  <button
                    key={amount}
                    onClick={() => setRechargeAmount(amount.toString())}
                    className="flex-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                  >
                    ${amount}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRecharge(false)}
                className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleRecharge}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
              >
                Recargar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
