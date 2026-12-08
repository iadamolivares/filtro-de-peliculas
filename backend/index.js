import path from "node:path"
import { fileURLToPath } from "node:url"
import dotenv from "dotenv"
import express from "express"
import mongoose from "mongoose"
import cors from "cors"

// Carga el .env que está en la raíz del proyecto
const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, "../.env") })

const PORT = process.env.PORT || 3000
const URI_DB = process.env.URI_DB

const app = express()
app.use(cors())
app.use(express.json())

// Modelo con los mismos campos que usa el frontend (title, year, genre)
const Film = mongoose.model(
  "Film",
  new mongoose.Schema(
    {
      title: { type: String, required: true, trim: true },
      year: { type: Number, required: true },
      genre: { type: String, required: true, trim: true },
    },
    { versionKey: false, timestamps: true }
  )
)

// Listar películas (filtros opcionales: ?title=...&genre=...&year=...)
app.get("/api/films", async (req, res) => {
  try {
    const { title, genre, year } = req.query
    const filter = {}
    if (title) filter.title = { $regex: title, $options: "i" }
    if (genre) filter.genre = { $regex: genre, $options: "i" }
    if (year) filter.year = Number(year)
    res.json({ data: await Film.find(filter).sort({ createdAt: 1 }) })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Crear película
app.post("/api/films", async (req, res) => {
  try {
    res.status(201).json({ data: await Film.create(req.body), message: "Película agregada" })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// Editar película
app.patch("/api/films/:id", async (req, res) => {
  try {
    const film = await Film.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!film) return res.status(404).json({ error: "Película no encontrada" })
    res.json({ data: film, message: "Película actualizada" })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// Borrar película
app.delete("/api/films/:id", async (req, res) => {
  try {
    const film = await Film.findByIdAndDelete(req.params.id)
    if (!film) return res.status(404).json({ error: "Película no encontrada" })
    res.json({ data: film, message: "Película borrada" })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

if (!URI_DB) {
  console.error("❌ Falta URI_DB en el archivo .env")
  process.exit(1)
}

mongoose
  .connect(URI_DB, { dbName: "filtro_peliculas", serverSelectionTimeoutMS: 10000 })
  .then(() => {
    console.log("✅ Conectado a MongoDB Atlas")
    app.listen(PORT, () => console.log(`🚀 Servidor en http://localhost:${PORT}`))
  })
  .catch((error) => {
    console.error("❌ Error al conectar a MongoDB:", error.message)
    process.exit(1)
  })
