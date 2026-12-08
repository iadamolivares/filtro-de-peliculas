import { useState } from "react"
import { useContext } from "react"
import { useNavigate } from "react-router-dom"
import { AuthContext } from "../context/AuthContext"
import { API_URL } from "../config"
import { Notice } from "../components/Notice"

const Auth = () => {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mode, setMode] = useState("login")
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState(null)
  const [loading, setLoading] = useState(false)

  const {loginUser, authNotice, setAuthNotice} = useContext(AuthContext)

  const navigate = useNavigate()

  // Mensaje propio de esta pantalla, o el que dejó el cierre de sesión ("tu sesión venció")
  const currentNotice = notice || authNotice

  const clearNotices = () => {
    setNotice(null)
    setAuthNotice(null)
  }

  const handleRegister = () => {
    clearNotices()
    setMode(mode === "register" ? "login" : "register")
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearNotices()

    if (mode === "register" && !name.trim()) {
      setNotice({ type: "error", text: "Escribe tu nombre para registrarte." })
      return
    }

    const urlApi = `${API_URL}/users`
    setLoading(true)

    try {
      const response = await fetch(mode === "register"
        ? `${urlApi}/register`
        : `${urlApi}/login`, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: mode === "register"
          ? JSON.stringify({ name, email, password })
          : JSON.stringify({ email, password })
      })

      const info = await response.json().catch(() => ({}))

      if (!response.ok) {
        setNotice({ type: "error", text: info.error || "Ocurrió un error, inténtalo de nuevo." })
        return
      }

      if (mode === "login") {
        // redirigir al usuario al home
        loginUser(info.data.token)
        navigate("/")
        return
      }

      // Registro correcto: se pasa al login con el email ya escrito
      setMode("login")
      setNotice({ type: "success", text: "¡Cuenta creada con éxito! Ahora inicia sesión." })
      setName("")
      setPassword("")
    } catch {
      setNotice({
        type: "error",
        text: "No se pudo conectar con el servidor. Si es la primera vez en un rato, espera unos segundos y vuelve a intentarlo.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="ticket">
        <div className="ticket-top">
          <span className="ticket-kicker">{mode === "login" ? "Admisión general" : "Nuevo espectador"}</span>
          <h1>{mode === "login" ? "Bienvenido, inicia sesión" : "Regístrate"}</h1>
          <p className="ticket-sub">
            {mode === "login"
              ? "Tu cartelera personal te está esperando."
              : "Crea tu cuenta y arma tu propia cartelera."}
          </p>
        </div>
        <div className="ticket-perforation" aria-hidden="true" />
        <form onSubmit={handleSubmit}>
          <Notice notice={currentNotice} onClose={clearNotices} />
          {
            mode === "register" && <input
              className="field"
              type="text"
              placeholder="Nombre"
              aria-label="Nombre"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          }
          <input
            className="field"
            type="email"
            placeholder="Correo electrónico"
            aria-label="Correo electrónico"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="password-wrap">
            <input
              className="field"
              type={showPassword ? "text" : "password"}
              placeholder="Contraseña"
              aria-label="Contraseña"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
              {showPassword ? "Ocultar" : "Ver"}
            </button>
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!email || !password || loading}>
            {loading
              ? "Un momento..."
              : mode === "register" ? "Crear mi cuenta" : "Entrar a la sala"}
          </button>
          <p className="auth-switch">
            {mode === "register" ? "¿Ya tienes cuenta? " : "¿Primera vez aquí? "}
            <button type="button" onClick={handleRegister}>
              {mode === "register" ? "Inicia sesión" : "Regístrate"}
            </button>
          </p>
        </form>
      </section>
    </main>
  )
}

export {Auth} 