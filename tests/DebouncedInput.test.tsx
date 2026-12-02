import { act, fireEvent, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DebouncedInput } from '../src'

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('DebouncedInput', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the typed text instantly', () => {
    const { getByPlaceholderText } = render(
      <DebouncedInput placeholder="Search" onDebouncedChange={() => {}} />,
    )
    const input = getByPlaceholderText('Search') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'hello' } })
    expect(input.value).toBe('hello')
  })

  it('calls onDebouncedChange once, with the final text, after the pause', () => {
    const onChange = vi.fn()
    const { getByPlaceholderText } = render(
      <DebouncedInput
        placeholder="Search"
        delay={300}
        onDebouncedChange={onChange}
      />,
    )
    const input = getByPlaceholderText('Search')

    fireEvent.change(input, { target: { value: 'a' } })
    advance(100)
    fireEvent.change(input, { target: { value: 'ab' } })
    advance(299)
    expect(onChange).not.toHaveBeenCalled()

    advance(1)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('ab')
  })

  it('does not call onDebouncedChange on first render', () => {
    const onChange = vi.fn()
    render(<DebouncedInput defaultValue="start" onDebouncedChange={onChange} />)
    advance(2000)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('starts with defaultValue', () => {
    const { getByPlaceholderText } = render(
      <DebouncedInput
        placeholder="Search"
        defaultValue="start"
        onDebouncedChange={() => {}}
      />,
    )
    expect((getByPlaceholderText('Search') as HTMLInputElement).value).toBe(
      'start',
    )
  })

  it('passes other props to the underlying input', () => {
    const { getByPlaceholderText } = render(
      <DebouncedInput
        placeholder="Search"
        className="box"
        type="search"
        onDebouncedChange={() => {}}
      />,
    )
    const input = getByPlaceholderText('Search') as HTMLInputElement
    expect(input.className).toBe('box')
    expect(input.type).toBe('search')
  })

  it('always calls the latest callback', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { getByPlaceholderText, rerender } = render(
      <DebouncedInput
        placeholder="Search"
        delay={100}
        onDebouncedChange={first}
      />,
    )
    fireEvent.change(getByPlaceholderText('Search'), {
      target: { value: 'x' },
    })
    rerender(
      <DebouncedInput
        placeholder="Search"
        delay={100}
        onDebouncedChange={second}
      />,
    )
    advance(100)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith('x')
  })
})
