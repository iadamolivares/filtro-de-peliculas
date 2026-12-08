import { useEffect, useState } from "react"
import "../styles/Home.css"
import { AuthContext } from "../context/AuthContext"
import { useContext } from "react"
import { API_URL } from "../config"

const API_FILMS = `${API_URL}/films`

const Home = () => {
  const [films, setFilms] = useState([])
  const [title, setTitle] = useState("")
  const [year, setYear] = useState("")
  const [genre, setGenre] = useState("")
  const [editingId, setEditingId] = useState(null)

  const { token, logoutUser } = useContext(AuthContext)

  const fetchFilms = async () => {
    const response = await fetch(API_FILMS, {
      method: "GET",
      headers: {
        authorization: `Bearer ${token}`
      }
    })
    if (response.ok) {
      const info = await response.json()
      setFilms(Array.isArray(info.data) ? info.data : [])
    } else if (response.status === 401) {
      // Token vencido o de otra API: se cierra la sesión y vuelve al login
      alert("Tu sesión venció, vuelve a iniciar sesión")
      logoutUser()
    } else {
      setFilms([])
    }
  }

  useEffect(() => {
    fetchFilms()
  }, [])

  const handleSubmit = async (e) => {
    try {
      e.preventDefault()

      // agregar validaciones de input

      const newFilm = { title, year, genre }



      const urlApi = API_FILMS

      const response = await fetch(editingId ? `${urlApi}/${editingId}` : urlApi, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json"
        },
        body: JSON.stringify(newFilm)
      })


      if (response.ok) {
        const info = await response.json()
        if (!editingId) {
          setFilms((prev) => (Array.isArray(prev) ? [...prev, info.data] : [info.data]))
          alert("Pelicula agregada exitosamente")
        } else {
          setFilms((prev) =>
            Array.isArray(prev)
              ? prev.map((film) => (film._id === editingId ? info.data : film))
              : []
          )
          alert("Pelicula actualizada exitosamente")
        }
      } else {
        const info = await response.json().catch(() => ({}))
        alert(`No se pudo guardar la pelicula: ${info.error || response.status}`)
        return
      }

      handleResetForm()
      setEditingId(null)
    } catch (error) {
      console.log(error)
    }
  }

  const handleUpdateFilm = (film) => {
    setEditingId(film._id)
    setTitle(film.title)
    setYear(film.year)
    setGenre(film.genre)
    // En pantallas chicas el formulario queda arriba: se lleva al usuario hasta él
    document.getElementById("form")?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const handleDeleteFilm = async (id) => {
    if (confirm("Está seguro que quiere borrar la pelicula?")) {
      const urlApi = `${API_FILMS}/${id}`
      const response = await fetch(urlApi, {
        method: "DELETE",
        headers: {
          authorization: `Bearer ${token}`
        }
      })

      if (response.ok) {
        const info = await response.json()
        alert(info.message)
        fetchFilms()
      }
    } else {
      alert("ok, ten cuidadito...")
    }
  }

  const handleCancelEditingFilm = () => {
    setEditingId(null)
    handleResetForm()
  }

  const handleResetForm = () => {
    setTitle("")
    setYear("")
    setGenre("")
  }

  const filmList = Array.isArray(films) ? films : []

  return (
    <>
      <main id="home">
        <header className="home-hero">
          <span className="home-kicker">Tu cartelera personal</span>
          <h1>Mis películas</h1>
          <p className="home-count">
            {filmList.length === 0
              ? "Todavía no hay funciones programadas"
              : <><strong>{filmList.length}</strong> {filmList.length === 1 ? "título" : "títulos"} en cartelera</>}
          </p>
        </header>

        <div className="home-layout">
          <section id="form" className={`film-form${editingId ? " is-editing" : ""}`}>
            <h2>{editingId ? "Editar película" : "Agregar película"}</h2>
            <p className="form-hint">
              {editingId ? "Cambia los datos y guarda el nuevo corte." : "Suma un estreno a tu cartelera."}
            </p>
            <form onSubmit={handleSubmit}>
              <label>
                Título
                <input
                  className="field"
                  type="text"
                  placeholder="Ej: Inception"
                  onChange={(e) => setTitle(e.target.value)}
                  value={title}
                />
              </label>
              <label>
                Año de estreno
                <input
                  className="field"
                  type="number"
                  placeholder="Ej: 2010"
                  min="1888"
                  max="2100"
                  onChange={(e) => setYear(e.target.value)}
                  value={year}
                />
              </label>
              <label>
                Género
                <input
                  className="field"
                  type="text"
                  placeholder="Ej: Ciencia ficción"
                  onChange={(e) => setGenre(e.target.value)}
                  value={genre}
                />
              </label>
              <div className="form-actions">
                <button type="submit" className={`btn ${editingId ? "btn-gold" : "btn-primary"}`}>
                  {editingId ? "Guardar cambios" : "Agregar a la cartelera"}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-ghost" onClick={handleCancelEditingFilm}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </section>

          <section id="films" aria-label="Cartelera">
            {filmList.length === 0 && (
              <div className="empty-state">
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <rect x="6" y="24" width="52" height="34" rx="5" fill="none" stroke="#e50914" strokeWidth="3" />
                  <path d="M6 14.5 54.5 6l1.7 9.6L7.7 24.1z" fill="none" stroke="#f5c518" strokeWidth="3" strokeLinejoin="round" />
                  <path d="M26 33v16l13-8z" fill="#f5c518" />
                </svg>
                <h3>La sala está vacía</h3>
                <p>Agrega tu primera película con el formulario y aparecerá aquí como un póster de estreno.</p>
              </div>
            )}
            {filmList.map((film, index) => (
              <article
                key={film._id}
                className={`film-card${editingId === film._id ? " is-editing" : ""}`}
                style={{ animationDelay: `${Math.min(index, 12) * 60}ms` }}>
                <div className="poster" style={{ "--hue": posterHue(film.title) }}>
                  <div className="poster-top">
                    <span className="poster-year">{film.year}</span>
                    <span className="poster-badge">Estreno</span>
                  </div>
                  <div className="poster-bottom">
                    <span className="poster-presents">Ahora en cines</span>
                    <h2>{film.title}</h2>
                    <span className="poster-genre">{film.genre}</span>
                  </div>
                </div>
                <div className="card-actions">
                  <button
                    className="btn btn-ghost"
                    onClick={() => handleUpdateFilm(film)}>
                    Editar
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDeleteFilm(film._id)}>
                    Borrar
                  </button>
                </div>
              </article>
            ))}
          </section>
        </div>
      </main>
    </>
  )
}

// Color del póster calculado a partir del título: cada película tiene siempre el mismo
const posterHue = (title = "") => {
  let hash = 0
  for (const char of title.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) % 360
  return hash
}

export { Home } 