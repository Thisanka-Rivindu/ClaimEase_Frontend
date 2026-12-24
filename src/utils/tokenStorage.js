const KEY = 'claimease.session'

/** The saved session: { accessToken, refreshToken, user }, or null. */
export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

export function saveSession({ accessToken, refreshToken, user }) {
  localStorage.setItem(KEY, JSON.stringify({ accessToken, refreshToken, user }))
}

export function clearSession() {
  localStorage.removeItem(KEY)
}
