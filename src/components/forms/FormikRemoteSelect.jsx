import { useEffect, useRef, useState } from 'react'
import FormikSelect from './FormikSelect'

const DELAY_MS = 300

/**
 * Select that searches the backend as the user types.
 * `loadOptions(search)` returns a promise of [{ value, label }].
 */
export default function FormikRemoteSelect({ loadOptions, initialOptions = [], ...props }) {
  const [options, setOptions] = useState(initialOptions)
  const [loading, setLoading] = useState(false)
  const timer = useRef(null)
  const latest = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  function search(text, delay = DELAY_MS) {
    clearTimeout(timer.current)
    timer.current = setTimeout(async () => {
      const id = ++latest.current
      setLoading(true)
      const found = await loadOptions(text).catch(() => [])
      if (id !== latest.current) return // a newer search has started
      setOptions(found)
      setLoading(false)
    }, delay)
  }

  return (
    <FormikSelect
      showSearch
      filterOption={false}
      options={options}
      loading={loading}
      onSearch={(text) => search(text)}
      onOpenChange={(open) => open && search('', 0)}
      notFoundContent={loading ? 'Searching…' : 'No matches'}
      {...props}
    />
  )
}
