import { createContext, useState } from "react"

const AuthContext = createContext()

const AuthProvider = ({children}) => {
const [token, setToken] = useState(localStorage.getItem("token"))

const loginUser = (newToken) => {
    localStorage.setItem("token", newToken)
    setToken(newToken)
}

const logoutUser = () => {
    localStorage.removeItem("token")
    setToken(undefined)
}

return(
    <AuthContext.Provider value={{token,loginUser,logoutUser}}>
{children}
    </AuthContext.Provider>
)
}

export {AuthProvider, AuthContext}