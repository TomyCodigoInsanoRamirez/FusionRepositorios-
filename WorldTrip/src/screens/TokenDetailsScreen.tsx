import { useState, useEffect } from 'react'
import { Shield, ExternalLink, Download, Share2 } from 'lucide-react'
import QRCode from 'react-qr-code'
import { Header } from '../components/Header'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface TokenDetailsScreenProps {
  tokenId: string
  onBack: () => void
}

export function TokenDetailsScreen({ tokenId, onBack }: TokenDetailsScreenProps) {
  const [token, setToken] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadToken()
  }, [tokenId])

  const loadToken = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/tokens/${tokenId}`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setToken(data.token)
      }
    } catch (error) {
      console.log('Error loading token:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-600">Token no encontrado</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        title="Detalles del Token"
        showBack
        onBack={onBack}
      />

      <div className="px-4 py-6 max-w-md mx-auto space-y-4">
        {/* QR Code Card */}
        <div className="bg-white rounded-3xl p-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-full mb-6 text-sm">
            <Shield className="w-4 h-4" />
            <span>Verificado en Blockchain</span>
          </div>

          <div className="flex justify-center mb-6">
            <div className="p-4 bg-white rounded-2xl border-4 border-gray-100">
              <QRCode value={token.hash} size={200} />
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-2">Token WorldTrip</p>
          <p className="text-xs text-gray-500 font-mono break-all mb-6">
            {token.id}
          </p>

          <div className="flex gap-2">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
              <Download className="w-4 h-4" />
              <span className="text-sm">Descargar</span>
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
              <Share2 className="w-4 h-4" />
              <span className="text-sm">Compartir</span>
            </button>
          </div>
        </div>

        {/* Token Details */}
        <div className="bg-white rounded-2xl p-4">
          <h3 className="text-gray-900 mb-4">Información del token</h3>
          
          <div className="space-y-3">
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-600 text-sm">Token ID</span>
              <span className="text-gray-900 text-sm font-mono">{token.id}</span>
            </div>
            
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-600 text-sm">Blockchain</span>
              <span className="text-gray-900 text-sm">{token.blockchain}</span>
            </div>
            
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-600 text-sm">Hash</span>
              <span className="text-gray-900 text-xs font-mono break-all">
                {token.hash.substring(0, 20)}...
              </span>
            </div>
            
            <div className="flex justify-between py-3 border-b border-gray-100">
              <span className="text-gray-600 text-sm">Fecha de creación</span>
              <span className="text-gray-900 text-sm">
                {new Date(token.createdAt).toLocaleDateString('es-ES', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
            
            <div className="flex justify-between py-3">
              <span className="text-gray-600 text-sm">Estado</span>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                Confirmado
              </span>
            </div>
          </div>
        </div>

        {/* Blockchain Explorer */}
        <div className="bg-blue-50 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <ExternalLink className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-900 mb-1">Ver en blockchain explorer</p>
              <p className="text-xs text-gray-600 mb-3">
                Verifica la autenticidad de este token en la blockchain de WorldKey
              </p>
              <button className="text-sm text-blue-600 hover:text-blue-700">
                Abrir explorer →
              </button>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-gray-100 rounded-2xl p-4 flex items-start gap-3">
          <Shield className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-gray-700">
            Este token es inmutable y está registrado permanentemente en la blockchain. 
            Úsalo para verificar tu reserva sin compartir documentos personales.
          </div>
        </div>
      </div>
    </div>
  )
}
