import { createContext, useContext, useState } from "react";
import { TOKEN_KEY } from './storage.js'


const AuthContext = createContext(null)


function readPayload(token)
{
    try {
        const part =token.split('.')[1]
        const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
        return JSON.parse(json)
    } catch {
        return null
    }
}

function loadSession()
{
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) return null  
    
    const payload = readPayload(token)   
    if( !payload || payload.exp * 1000 < Date.now())
    {
        localStorage.removeItem(TOKEN_KEY)
        return null
    }

    return {token, username: payload.sub, role: payload.role}
}

export function AuthProvider ({children})
{
    const [session, setSession] = useState(loadSession)

    function login(token){
        localStorage.setItem(TOKEN_KEY, token)
        setSession(loadSession())
    }

    function logout() {
        localStorage.removeItem(TOKEN_KEY)
        setSession(null)
    }

    return (
        <AuthContext.Provider value = {{session, login, logout}}>
            {children}
        </AuthContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext)
}