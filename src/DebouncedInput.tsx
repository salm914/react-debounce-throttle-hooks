import { useState, useEffect, useRef } from 'react'
import type { InputHTMLAttributes, ReactElement } from 'react'
import { useDebounce } from './useDebounce'

export interface DebouncedInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'onChange' | 'value' | 'defaultValue'
  > {
  
  defaultValue?: string
 
  onDebouncedChange: (value: string) => void
 
  delay?: number
}

/**
 * A text input with debouncing built in. Typing stays instant, and
 * `onDebouncedChange` only fires when the user pauses. All other props
 * (placeholder, className, type, ...) go straight to the underlying `<input>`.
 *
 * @example
 * <DebouncedInput placeholder="Search..." onDebouncedChange={search} />
 */
export function DebouncedInput({
  defaultValue = '',
  onDebouncedChange,
  delay = 500,
  ...inputProps
}: DebouncedInputProps): ReactElement {
  const [text, setText] = useState(defaultValue)
  const debounced = useDebounce(text, delay)

  const lastEmitted = useRef(defaultValue)
  const callbackRef = useRef(onDebouncedChange)
  callbackRef.current = onDebouncedChange

  useEffect(() => {
    if (debounced === lastEmitted.current) return
    lastEmitted.current = debounced
    callbackRef.current(debounced)
  }, [debounced])

  return (
    <input
      {...inputProps}
      value={text}
      onChange={(e) => setText(e.target.value)}
    />
  )
}
