import { BrowserRouter, Routes, Route, Link } from "react-router-dom"
import  { Auth }  from "../views/Auth"
import { Home } from "../views/Home"
import { ProtectedRoute } from "../components/ProtectedRoute"
import { Header } from "../components/Header"

const RouterApp = () => {
  return (
    <BrowserRouter>
    <Header />
      <Routes>
        <Route path="/" element={<ProtectedRoute>
          <Home />
        </ProtectedRoute>} />
        <Route path="/login" element={<ProtectedRoute>
          <Auth />
        </ProtectedRoute>} />
        <Route path="*" element={
          <main className="not-found">
            <strong>404</strong>
            <h1>Esta función no está en cartelera</h1>
            <p>La página que buscas no existe o cambió de sala.</p>
            <Link to="/" className="btn btn-primary">Volver a la cartelera</Link>
          </main>
        } />
      </Routes>
    </BrowserRouter>
  )
}

export { RouterApp }