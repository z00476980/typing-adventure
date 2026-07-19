import { useAuth } from '../store/AuthContext'

export default function LockScreen({ type, remainingMinutes }) {
  const { logout } = useAuth()

  if (type === 'cooldown') {
    return (
      <div className="fixed inset-0 z-[100] bg-gradient-to-b from-green-100 via-green-200 to-emerald-300 flex flex-col items-center justify-center px-4">
        <div className="text-8xl mb-6">🌿</div>
        <h1 className="text-3xl font-display text-forest-800 mb-4 text-center">休息一下眼睛吧</h1>
        <p className="text-xl text-forest-600 mb-2 text-center">4小时内只能允许玩一次</p>
        <p className="text-lg text-forest-500 mb-8 text-center">
          还需等待 {Math.floor(remainingMinutes / 60)} 小时 {remainingMinutes % 60} 分钟
        </p>
        <button
          onClick={logout}
          className="bg-forest-500 hover:bg-forest-600 text-white text-xl px-10 py-3 rounded-2xl shadow-lg font-display"
        >
          退出
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-b from-green-100 via-green-200 to-emerald-300 flex flex-col items-center justify-center px-4">
      <div className="text-8xl mb-6">⏰</div>
      <h1 className="text-3xl font-display text-forest-800 mb-4 text-center">时间到了！</h1>
      <p className="text-xl text-forest-600 mb-8 text-center">请休息一下眼睛 🌿</p>
      <button
        onClick={logout}
        className="bg-forest-500 hover:bg-forest-600 text-white text-xl px-10 py-3 rounded-2xl shadow-lg font-display"
      >
        退出
      </button>
    </div>
  )
}
