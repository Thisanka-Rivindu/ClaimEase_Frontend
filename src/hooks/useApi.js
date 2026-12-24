import { useCallback, useEffect, useState } from 'react'

/**
 * Loads data when the page opens, and again whenever `request` changes.
 * Wrap `request` in useCallback. Late answers to an old request are ignored.
 */
export function useApi(request) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({})

  useEffect(() => {
    let current = true
    const finish = (outcome) => current && setResult({ request, attempt, ...outcome })
    request().then(
      ({ data }) => finish({ data }),
      (error) => finish({ error }),
    )
    return () => {
      current = false
    }
  }, [request, attempt])

  const loading = result.request !== request || result.attempt !== attempt
  return {
    data: result.data, // while reloading, this is still the previous data
    error: loading ? undefined : result.error,
    loading,
    reload: useCallback(() => setAttempt((n) => n + 1), []),
  }
}
