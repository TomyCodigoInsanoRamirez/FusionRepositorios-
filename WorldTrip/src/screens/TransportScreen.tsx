import { useState, useEffect } from 'react'
import { Plane, Car, Train, MapPin } from 'lucide-react'
import { Header } from '../components/Header'
import { projectId, publicAnonKey } from '../utils/supabase/info'
import type { Screen } from '../types/navigation'

interface TransportScreenProps {
  onBack: () => void
  onNavigate: (screen: Screen, data?: any) => void
}

export function TransportScreen({ onBack, onNavigate: _onNavigate }: TransportScreenProps) {
  const [transport, setTransport] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('flight')

  useEffect(() => {
    loadTransport()
  }, [])

  const loadTransport = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/transport`,
        {
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setTransport(data.transport)
      }
    } catch (error) {
      console.log('Error loading transport:', error)
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'flight', icon: Plane, label: 'Vuelos' },
    { id: 'car', icon: Car, label: 'Autos' },
    { id: 'train', icon: Train, label: 'Trenes' }
  ]

  const filteredTransport = transport.filter(t => t.type === activeTab)

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        title="Transporte"
        showBack
        onBack={onBack}
      />

      <div className="px-4 py-6 max-w-md mx-auto space-y-4">
        {/* Tabs */}
        <div className="bg-white rounded-2xl p-2 flex gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredTransport.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No hay opciones disponibles en este momento</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTransport.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                {item.type === 'flight' && (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Plane className="w-5 h-5 text-blue-600" />
                        <span className="text-gray-900">{item.company}</span>
                      </div>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                        {item.class}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-1">
                        <p className="text-sm text-gray-600">Desde</p>
                        <p className="text-gray-900">{item.from}</p>
                      </div>
                      <div className="text-gray-400">→</div>
                      <div className="flex-1 text-right">
                        <p className="text-sm text-gray-600">Hacia</p>
                        <p className="text-gray-900">{item.to}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                      <div>
                        <span className="text-sm text-gray-600">Duración: </span>
                        <span className="text-gray-900">{item.duration}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-blue-600">${item.price}</span>
                      </div>
                    </div>
                  </>
                )}

                {item.type === 'car' && (
                  <>
                    <div className="flex items-center gap-3 mb-3">
                      <Car className="w-8 h-8 text-purple-600" />
                      <div className="flex-1">
                        <p className="text-gray-900">{item.model}</p>
                        <p className="text-sm text-gray-600">{item.company}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-gray-600 text-sm mb-3">
                      <MapPin className="w-4 h-4" />
                      <span>{item.location}</span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                      <span className="text-sm text-gray-600">Por {item.priceUnit}</span>
                      <span className="text-blue-600">${item.price}</span>
                    </div>
                  </>
                )}

                <button className="w-full mt-3 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors">
                  Reservar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
