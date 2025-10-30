import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Navigation } from './components/Navigation'
import { WelcomeScreen } from './screens/WelcomeScreen'
import { LoginScreen } from './screens/LoginScreen'
import { SignupScreen } from './screens/SignupScreen'
import { DashboardScreen } from './screens/DashboardScreen'
import { ExploreDestinationsScreen } from './screens/ExploreDestinationsScreen'
import { AccommodationDetailsScreen } from './screens/AccommodationDetailsScreen'
import { RestaurantsScreen } from './screens/RestaurantsScreen'
import { TransportScreen } from './screens/TransportScreen'
import { PaymentScreen } from './screens/PaymentScreen'
import { PaymentSuccessScreen } from './screens/PaymentSuccessScreen'
import { WalletScreen } from './screens/WalletScreen'
import { MyReservationsScreen } from './screens/MyReservationsScreen'
import { TokenDetailsScreen } from './screens/TokenDetailsScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { NotificationsScreen } from './screens/NotificationsScreen'
import { projectId, publicAnonKey } from './utils/supabase/info'
import type { Screen } from './types/navigation'

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome')
  const [screenData, setScreenData] = useState<any>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [initialized, setInitialized] = useState(false)

  const supabase = createClient(
    `https://${projectId}.supabase.co`,
    publicAnonKey
  )

  useEffect(() => {
    checkSession()
    initializeData()
  }, [])

  useEffect(() => {
    if (accessToken) {
      loadUserProfile()
    }
  }, [accessToken])

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.access_token) {
        setAccessToken(session.access_token)
        setCurrentScreen('dashboard')
      }
    } catch (error) {
      console.log('Error checking session:', error)
    }
  }

  const initializeData = async () => {
    if (initialized) return
    
    try {
      // Initialize sample data in the backend
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/init-data`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${publicAnonKey}` }
        }
      )
      setInitialized(true)
    } catch (error) {
      console.log('Error initializing data:', error)
    }
  }

  const loadUserProfile = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fb7128ce/auth/profile`,
        {
          headers: { 'Authorization': `Bearer ${accessToken}` }
        }
      )
      const data = await response.json()
      if (data.success) {
        setUserProfile(data.profile)
      }
    } catch (error) {
      console.log('Error loading profile:', error)
    }
  }

  const handleNavigate = (screen: Screen, data?: any) => {
    setCurrentScreen(screen)
    setScreenData(data)
  }

  const handleLoginSuccess = (token: string) => {
    setAccessToken(token)
    setCurrentScreen('dashboard')
  }

  const handleSignupSuccess = () => {
    setCurrentScreen('login')
  }

  const handleLogout = () => {
    setAccessToken(null)
    setUserProfile(null)
    setCurrentScreen('welcome')
  }

  const showNavigation = [
    'dashboard',
    'explore',
    'wallet',
    'reservations',
    'profile'
  ].includes(currentScreen)

  return (
    <div className="min-h-screen bg-gray-50">
      {currentScreen === 'welcome' && (
        <WelcomeScreen
          onLogin={() => handleNavigate('login')}
          onSignup={() => handleNavigate('signup')}
          onExplore={() => handleNavigate('dashboard')}
        />
      )}

      {currentScreen === 'login' && (
        <LoginScreen
          onBack={() => handleNavigate('welcome')}
          onSuccess={handleLoginSuccess}
        />
      )}

      {currentScreen === 'signup' && (
        <SignupScreen
          onBack={() => handleNavigate('welcome')}
          onSuccess={handleSignupSuccess}
        />
      )}

      {currentScreen === 'dashboard' && (
        <DashboardScreen
          accessToken={accessToken}
          userProfile={userProfile}
          onNavigate={handleNavigate}
          onNotifications={() => handleNavigate('notifications')}
        />
      )}

      {currentScreen === 'explore' && (
        <ExploreDestinationsScreen
          onBack={() => handleNavigate('dashboard')}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'accommodation-details' && screenData?.id && (
        <AccommodationDetailsScreen
          accommodationId={screenData.id}
          accessToken={accessToken}
          onBack={() => handleNavigate('explore')}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'restaurants' && (
        <RestaurantsScreen
          onBack={() => handleNavigate('dashboard')}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'transport' && (
        <TransportScreen
          onBack={() => handleNavigate('dashboard')}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'payment' && screenData && (
        <PaymentScreen
          accessToken={accessToken}
          bookingData={screenData}
          onBack={() => handleNavigate('accommodation-details', { id: screenData.itemId })}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'payment-success' && screenData && (
        <PaymentSuccessScreen
          reservation={screenData.reservation}
          token={screenData.token}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'wallet' && (
        <WalletScreen
          accessToken={accessToken}
          onBack={() => handleNavigate('dashboard')}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'reservations' && (
        <MyReservationsScreen
          accessToken={accessToken}
          onBack={() => handleNavigate('dashboard')}
          onNavigate={handleNavigate}
        />
      )}

      {currentScreen === 'token-details' && screenData?.tokenId && (
        <TokenDetailsScreen
          tokenId={screenData.tokenId}
          onBack={() => handleNavigate('reservations')}
        />
      )}

      {currentScreen === 'profile' && (
        <ProfileScreen
          accessToken={accessToken}
          userProfile={userProfile}
          onBack={() => handleNavigate('dashboard')}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      )}

      {currentScreen === 'notifications' && (
        <NotificationsScreen
          accessToken={accessToken}
          onBack={() => handleNavigate('dashboard')}
        />
      )}

      {showNavigation && (
        <Navigation
          currentScreen={currentScreen}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  )
}
