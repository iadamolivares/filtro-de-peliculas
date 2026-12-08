import { createContext, useState } from "react"

const AuthContext = createContext()

const AuthProvider = ({children}) => {
const [token, setToken] = useState(localStorage.getItem("token"))
// Mensaje para mostrar en la pantalla de login (por ejemplo, "tu sesión venció")
const [authNotice, setAuthNotice] = useState(null)

const loginUser = (newToken) => {
    localStorage.setItem("token", newToken)
    setAuthNotice(null)
    setToken(newToken)
}

const logoutUser = (notice = null) => {
    localStorage.removeItem("token")
    setAuthNotice(notice)
    setToken(undefined)
}

return(
    <AuthContext.Provider value={{token,loginUser,logoutUser,authNotice,setAuthNotice}}>
{children}
    </AuthContext.Provider>
)
}

export {AuthProvider, AuthContext}
