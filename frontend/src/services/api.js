
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export async function apiRequest(
  endpoint,
  method = 'GET',
  data = null,
  token = null
) {
  const headers = {}

  // JSON content type
  if (data !== null && data !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  // Always get latest token if not passed
  const authToken = token || localStorage.getItem('token')

  // JWT Authorization header
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body:
      data !== null && data !== undefined
        ? JSON.stringify(data)
        : null
  })

  const responseText = await response.text()

  let result = null

  if (responseText.trim()) {
    try {
      result = JSON.parse(responseText)
    } catch {
      result = { message: responseText }
    }
  }

  if (!response.ok) {
    const errorMessage =
      result?.message ||
      result?.error ||
      `Request failed: ${response.status}`

    throw new Error(errorMessage)
  }

  return result
}
