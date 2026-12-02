import { useState, useEffect, useRef } from 'react'

/**
 * Returns a copy of `value` that only updates after `value` has stopped
 * changing for `delay` milliseconds.
 *
 * @param value   The value to debounce. Use state, a primitive, or a memoized
 *                object. A new object created on every render restarts the
 *                timer on every render.
 * @param delay   Quiet time in milliseconds before the value updates. Default: 500
 * @param maxWait Optional. If the value keeps changing without a pause, force
 *                an update at least every `maxWait` milliseconds.
 *
 * @example
 * const [text, setText] = useState('')
 * const debouncedText = useDebounce(text, 500)
 */
export function useDebounce<T>(value: T, delay = 500, maxWait?: number): T {
  const [debounced, setDebounced] = useState(value)
  const maxTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const latest = useRef(value)
  latest.current = value

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value)
      clearTimeout(maxTimer.current)
      maxTimer.current = undefined
    }, delay)

    if (maxWait !== undefined && maxTimer.current === undefined) {
      maxTimer.current = setTimeout(() => {
        maxTimer.current = undefined
        setDebounced(latest.current)
      }, maxWait)
    }

    return () => clearTimeout(timer)
  }, [value, delay, maxWait])

  useEffect(() => {
    return () => {
      clearTimeout(maxTimer.current)
      maxTimer.current = undefined
    }
  }, [])

  return debounced
}
