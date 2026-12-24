import { cleanup, configure } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Browser features that AntD needs and jsdom does not have
window.matchMedia = (query) => ({
  matches: false,
  media: query,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
})
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
const getComputedStyle = window.getComputedStyle.bind(window)
window.getComputedStyle = (element) => getComputedStyle(element)

afterEach(() => {
  cleanup()
  localStorage.clear()
})

// Pages are loaded on demand, which can take a moment in tests
configure({ asyncUtilTimeout: 5000 })
