# react-debounce-throttle-hooks

[![npm version](https://img.shields.io/npm/v/react-debounce-throttle-hooks.svg)](https://www.npmjs.com/package/react-debounce-throttle-hooks)
[![npm downloads](https://img.shields.io/npm/dm/react-debounce-throttle-hooks.svg)](https://www.npmjs.com/package/react-debounce-throttle-hooks)
[![license](https://img.shields.io/npm/l/react-debounce-throttle-hooks.svg)](./LICENSE)

Tiny React hooks and a ready-made input for **debouncing** and **throttling**.
Write no timer code yourself: no `setTimeout`, no cleanup, no stale values.

- `useDebounce`: wait until a value stops changing
- `useThrottle`: update a value at most once per interval
- `DebouncedInput`: a text input with debounce built in
- Written in TypeScript, zero dependencies, works with React 17 and newer
- Runs entirely in the browser. It never sends your data anywhere.

## Install

```sh
npm install react-debounce-throttle-hooks
```

## Quick start

### `useDebounce`: search as the user types

```tsx
import { useState, useEffect } from 'react'
import { useDebounce } from 'react-debounce-throttle-hooks'

function Search() {
  const [text, setText] = useState('')
  const debouncedText = useDebounce(text, 500)

  useEffect(() => {
    if (debouncedText) fetch(`/api/search?q=${debouncedText}`)
  }, [debouncedText])

  return <input value={text} onChange={(e) => setText(e.target.value)} />
}
```

The input updates instantly. `debouncedText` only changes after the user stops
typing for 500ms, so you make one request instead of one per keystroke.

### `useThrottle`: smooth updates while scrolling

```tsx
import { useState, useEffect } from 'react'
import { useThrottle } from 'react-debounce-throttle-hooks'

function ScrollPosition() {
  const [scrollY, setScrollY] = useState(0)
  const throttledScrollY = useThrottle(scrollY, 200)

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return <p>Scrolled: {throttledScrollY}px</p>
}
```

While the user scrolls, `throttledScrollY` updates about 5 times per second
instead of on every scroll event.

### `DebouncedInput`: no hook code at all

```tsx
import { DebouncedInput } from 'react-debounce-throttle-hooks'

function Search() {
  return (
    <DebouncedInput
      placeholder="Search..."
      delay={500}
      onDebouncedChange={(text) => console.log('Search for:', text)}
    />
  )
}
```

## API

### `useDebounce<T>(value, delay?, maxWait?)`

Returns a copy of `value` that only updates after `value` has stopped changing
for `delay` milliseconds.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `T` | required | The value to debounce. Any type. |
| `delay` | `number` | `500` | Quiet time in milliseconds before the value updates. |
| `maxWait` | `number` | none | If the value keeps changing without a pause, force an update at least every `maxWait` milliseconds. |

**When to use `maxWait`:** by default, a user who types non-stop never triggers
an update until they pause. With `maxWait`, updates still happen regularly.
This suits autosave, where you don't want to lose work just because someone
never paused.

```tsx
// Update after a 500ms pause, but at least every 3 seconds while typing.
const debounced = useDebounce(text, 500, 3000)
```

### `useThrottle<T>(value, interval?)`

Returns a copy of `value` that updates at most once every `interval`
milliseconds. The latest value is never lost.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `T` | required | The value to throttle. Any type. |
| `interval` | `number` | `500` | Minimum time in milliseconds between updates. |

### `<DebouncedInput />`

A text input with debouncing built in. Every other prop (`placeholder`,
`className`, `type`, `name`, ...) is passed to the underlying `<input>`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onDebouncedChange` | `(value: string) => void` | required | Called once the user pauses typing. Not called on first render. |
| `delay` | `number` | `500` | Pause in milliseconds before `onDebouncedChange` fires. |
| `defaultValue` | `string` | `''` | Starting text of the input. |

## Debounce or throttle?

| | `useDebounce` | `useThrottle` |
| --- | --- | --- |
| Updates | Once, after activity stops | Regularly, while activity continues |
| Good for | Search boxes, validation, autosave | Scroll, mouse move, resize, sliders |

If a value changes every 100ms for 3 seconds with a 500ms setting, `useDebounce`
updates once at the end, while `useThrottle` updates about every 500ms.

## Good to know

**Pass stable values.** The hooks compare values by reference. A new object or
array created on every render looks "changed" every time, which restarts the
timer on every render.

```tsx
// Avoid: a new object on every render
const debounced = useDebounce({ page }, 500)

// Good: a primitive, state, or a memoized object
const debouncedPage = useDebounce(page, 500)

const params = useMemo(() => ({ page }), [page])
const debouncedParams = useDebounce(params, 500)
```

**Next.js and server rendering.** The hooks never touch `window` or
`document`, so they are safe to render on the server. The build includes a
`"use client"` directive, so you can import them straight into Next.js App
Router client components.

**Cleanup is automatic.** Pending timers are cancelled when the component
unmounts.

## TypeScript

Types are included. `useDebounce` and `useThrottle` infer their type from the
value you pass in:

```ts
const a = useDebounce('hello', 500) // string
const b = useDebounce(42, 500) // number
```

`DebouncedInputProps` is exported if you need to extend the component's props.

## License

MIT
