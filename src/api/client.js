import { TOKEN_KEY } from '../auth/storage.js'

export const NETWORK_ERROR = 'Cannot reach the server. Check your connection and try again.'

export class ApiError extends Error { 
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

export async function apiRequest(path, { method = 'GET' , body} = {}) {
    const headers = {}
    
    const token =  localStorage.getItem(TOKEN_KEY)

    if (token) {
        headers.Authorization = `Bearer ${token}`
    }

  const isForm = body instanceof FormData

  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json'
  }

    let response 
    try {
        response = await fetch(`/api${path}`, 
            {
                method,
                headers,
                body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
            })
    } catch {
        throw new ApiError(0, NETWORK_ERROR)
    }

    if (response.status === 401 && token) {
        localStorage.removeItem(TOKEN_KEY)
        window.location.href = '/'
        throw new ApiError(401, 'Your session has ended. Please sign in again.')
    }

    const text = await response.text()
    const data = text ? parseJson(text) : null

    if (!response.ok) {
        throw new ApiError(response.status, data?.error ?? `Request failed (${response.status})`)
    }

    return data
    
}

function parseJson(text) {

    try {
        return JSON.parse(text)
    } catch {
        return text
    }
}

export async function apiDownload(path) {
  const token = localStorage.getItem(TOKEN_KEY)

  let response
  try {
    response = await fetch(`/api${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
  } catch {
    throw new ApiError(0, NETWORK_ERROR)
  }

  if (response.status === 401 && token) {
    localStorage.removeItem(TOKEN_KEY)
    window.location.href = '/'
    throw new ApiError(401, 'Your session has ended. Please sign in again.')
  }

  if (!response.ok) {
    const text = await response.text()
    const data = text ? parseJson(text) : null
    throw new ApiError(response.status, data?.error ?? `Download failed (${response.status})`)
  }

  return response.blob()
}



