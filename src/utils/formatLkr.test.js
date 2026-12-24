import { expect, it } from 'vitest'
import { formatLkr } from './formatLkr'

it('shows rupees with separators and 2 decimals', () => {
  expect(formatLkr(1250000)).toBe('Rs. 1,250,000.00')
  expect(formatLkr(0.5)).toBe('Rs. 0.50')
})
