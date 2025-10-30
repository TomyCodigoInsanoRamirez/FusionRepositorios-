import { ArrowLeft, Bell } from 'lucide-react'

interface HeaderProps {
  title: string
  showBack?: boolean
  onBack?: () => void
  onNotifications?: () => void
  unreadCount?: number
}

export function Header({ title, showBack = false, onBack, onNotifications, unreadCount = 0 }: HeaderProps) {
  return (
    <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-4 z-40">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
          )}
          <span className="text-gray-900">{title}</span>
        </div>
        
        {onNotifications && (
          <button
            onClick={onNotifications}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors relative"
          >
            <Bell className="w-5 h-5 text-gray-700" />
            {unreadCount > 0 && (
              <div className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-red-500 rounded-full flex items-center justify-center px-1">
                <span className="text-white text-xs leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              </div>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
