const ROWS = [
  ['Q','W','E','R','T','Y','U','I','O','P'],
  ['A','S','D','F','G','H','J','K','L',';'],
  ['Z','X','C','V','B','N','M',',','.','/'],
]

export default function VirtualKeyboard({ targetLetter, feedback }) {
  const t = targetLetter?.toUpperCase()
  return (
    <div className="w-full max-w-2xl mx-auto">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex gap-1 justify-center mb-1">
          {row.map(key => {
            const isTarget = key === t
            let bg = 'bg-forest-50 text-forest-700'
            if (ri === 1 && !isTarget) bg = 'bg-forest-100 text-forest-700'
            if (isTarget && feedback === 'incorrect') bg = 'bg-red-400 text-white scale-110 shadow-md'
            else if (isTarget) bg = 'bg-forest-400 text-white scale-110 shadow-md'

            return (
              <div
                key={key}
                className={`${bg} rounded-lg w-9 h-11 md:w-11 md:h-12 flex items-center justify-center text-sm md:text-base font-bold transition-all duration-100 select-none`}
              >
                {key}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
