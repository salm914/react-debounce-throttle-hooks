import { useState, useEffect, useRef } from 'react'

/**
 * Returns a copy of `value` that updates at most once every `interval`
 * milliseconds. The latest value is never lost: if it changes too soon after
 * the last update, it is applied as soon as the interval is over.
 *
 * @param value    The value to throttle.
 * @param interval Minimum time in milliseconds between updates. Default: 500
 *
 * @example
 * const [scrollY, setScrollY] = useState(0)
 * const throttledScrollY = useThrottle(scrollY, 200)
 */
export function useThrottle<T>(value: T, interval = 500): T {
  const [throttled, setThrottled] = useState(value)
  const lastRun = useRef(Date.now())

  useEffect(() => {
    const elapsed = Date.now() - lastRun.current


    if (elapsed >= interval) {
      lastRun.current = Date.now()
      setThrottled(value)
      return
    }


    const timer = setTimeout(() => {
      lastRun.current = Date.now()
      setThrottled(value)
    }, interval - elapsed)

    return () => clearTimeout(timer)
  }, [value, interval])

  return throttled
}
