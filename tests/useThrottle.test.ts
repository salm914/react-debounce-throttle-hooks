import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useThrottle } from '../src'

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('useThrottle', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useThrottle('a', 500))
    expect(result.current).toBe('a')
  })

  it('updates immediately when enough time has passed', () => {
    const { result, rerender } = renderHook(({ v }) => useThrottle(v, 500), {
      initialProps: { v: 0 },
    })
    advance(1000)
    rerender({ v: 1 })
    expect(result.current).toBe(1)
  })

  it('delays too-early changes and applies the latest value', () => {
    const { result, rerender } = renderHook(({ v }) => useThrottle(v, 500), {
      initialProps: { v: 0 },
    })
    advance(1000)
    rerender({ v: 1 }) 
    advance(100)
    rerender({ v: 2 })
    advance(100)
    rerender({ v: 3 })

    advance(299)
    expect(result.current).toBe(1)
    advance(1)
    expect(result.current).toBe(3)
  })

  it('updates about once per interval while the value keeps changing', () => {
    const seen = new Set<number>()
    const { result, rerender } = renderHook(({ v }) => useThrottle(v, 500), {
      initialProps: { v: 0 },
    })
    for (let i = 1; i <= 30; i++) {
      advance(100)
      rerender({ v: i })
      seen.add(result.current)
    }

    expect(seen.size).toBeGreaterThan(2)
    expect(seen.size).toBeLessThan(12)
  })

  it('does not throw when unmounted with a pending update', () => {
    const { rerender, unmount } = renderHook(({ v }) => useThrottle(v, 500), {
      initialProps: { v: 0 },
    })
    rerender({ v: 1 })
    unmount()
    expect(() => advance(1000)).not.toThrow()
  })
})
