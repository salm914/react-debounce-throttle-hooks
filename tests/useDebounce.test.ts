import { StrictMode } from 'react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebounce } from '../src'

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('a', 300))
    expect(result.current).toBe('a')
  })

  it('uses a default delay of 500ms', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v), {
      initialProps: { v: 'a' },
    })
    rerender({ v: 'b' })
    advance(499)
    expect(result.current).toBe('a')
    advance(1)
    expect(result.current).toBe('b')
  })

  it('updates only after the delay', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), {
      initialProps: { v: 'a' },
    })
    rerender({ v: 'b' })
    advance(299)
    expect(result.current).toBe('a')
    advance(1)
    expect(result.current).toBe('b')
  })

  it('restarts the timer on rapid changes and keeps only the last value', () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), {
      initialProps: { v: 'a' },
    })
    rerender({ v: 'b' })
    advance(200)
    rerender({ v: 'c' })
    advance(200)
    expect(result.current).toBe('a')
    advance(100)
    expect(result.current).toBe('c')
  })

  it('works with objects when the reference is stable', () => {
    const first = { page: 1 }
    const second = { page: 2 }
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 100), {
      initialProps: { v: first },
    })
    rerender({ v: second })
    advance(100)
    expect(result.current).toBe(second)
  })

  describe('maxWait', () => {
    const run = (wrapper?: typeof StrictMode) => {
      const { result, rerender } = renderHook(
        ({ v }) => useDebounce(v, 500, 1000),
        { initialProps: { v: 0 }, wrapper },
      )
      
      for (let i = 1; i <= 9; i++) {
        advance(100)
        rerender({ v: i })
      }
      expect(result.current).toBe(0) 
      advance(100) 
      return result
    }

    it('forces an update while the value keeps changing', () => {
      const result = run()
      expect(result.current).toBe(9)
    })

    it('still works in React StrictMode (regression test)', () => {
      const result = run(StrictMode)
      expect(result.current).toBe(9)
    })

    it('does nothing extra when maxWait is not set', () => {
      const { result, rerender } = renderHook(({ v }) => useDebounce(v, 500), {
        initialProps: { v: 0 },
      })
      for (let i = 1; i <= 15; i++) {
        advance(100)
        rerender({ v: i })
      }
      expect(result.current).toBe(0)
      advance(500)
      expect(result.current).toBe(15)
    })
  })

  it('does not update state after unmount', () => {
    const { result, rerender, unmount } = renderHook(
      ({ v }) => useDebounce(v, 100, 200),
      { initialProps: { v: 'a' } },
    )
    rerender({ v: 'b' })
    unmount()
    expect(() => advance(1000)).not.toThrow()
    expect(result.current).toBe('a')
  })
})
