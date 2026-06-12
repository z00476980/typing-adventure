export default function FeedbackBar({ score, combo, correct, incorrect, wpm }) {
  const total = correct + incorrect
  const accuracy = total === 0 ? 100 : Math.round((correct / total) * 100)
  return (
    <div className="flex gap-4 justify-center text-lg flex-wrap">
      <span className="bg-forest-100 px-4 py-2 rounded-xl text-forest-700">🪙 {score}</span>
      <span className="bg-forest-100 px-4 py-2 rounded-xl text-forest-700">🔥 {combo}</span>
      <span className="bg-forest-100 px-4 py-2 rounded-xl text-forest-700">🎯 {accuracy}%</span>
      <span className="bg-forest-100 px-4 py-2 rounded-xl text-forest-700">⚡ {wpm} WPM</span>
    </div>
  )
}
