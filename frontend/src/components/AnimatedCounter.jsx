import { useEffect, useState } from 'react'

function AnimatedCounter({ value, formatter = (item) => item, className = '' }) {
  const targetValue = Number.isFinite(Number(value)) ? Number(value) : 0
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    let animationFrameId = 0
    let startTimestamp = 0
    const duration = 900

    const step = (timestamp) => {
      if (!startTimestamp) {
        startTimestamp = timestamp
      }

      const progress = Math.min((timestamp - startTimestamp) / duration, 1)
      const easedProgress = 1 - Math.pow(1 - progress, 3)
      setDisplayValue(targetValue * easedProgress)

      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step)
      }
    }

    animationFrameId = window.requestAnimationFrame(step)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
    }
  }, [targetValue])

  return <span className={className}>{formatter(displayValue)}</span>
}

export default AnimatedCounter
