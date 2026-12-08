import path from "node:path"
import { fileURLToPath } from "node:url"
import dotenv from "dotenv"
import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

// Carga el .env de la raíz del proyecto (en Render las variables vienen de "Environment")
const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, "../.env") })

const PORT = process.env.PORT || 3000
const URI_DB = process.env.URI_DB
const JWT_SECRET = process.env.JWT_SECRET

for (const [name, value] of Object.entries({ URI_DB, JWT_SECRET })) {
  if (!value) {
    console.error(`❌ Falta la variable ${name} (en local: archivo .env; en Render: Environment)`)
    process.exit(1)
  }
}

const app = express()
app.use(cors())
app.use(express.json())

// ---------- Modelos ----------

const User = mongoose.model(
  "User",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      password: { type: String, required: true }, // guardada cifrada con bcrypt
    },
    { versionKey: false, timestamps: true }
  )
)

const Film = mongoose.model(
  "Film",
  new mongoose.Schema(
    {
      title: { type: String, required: true, trim: true },
      year: { type: Number, required: true },
      genre: { type: String, required: true, trim: true },
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    },
    { versionKey: false, timestamps: true }
  )
)

// ---------- Usuarios ----------

app.post("/api/users/register", async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Nombre, email y contraseña son obligatorios" })
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" })
    }
    if (await User.exists({ email: email.toLowerCase().trim() })) {
      return res.status(409).json({ error: "Ese email ya está registrado" })
    }
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) })
    res.status(201).json({
      data: { _id: user._id, name: user.name, email: user.email },
      message: "Usuario registrado",
    })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

app.post("/api/users/login", async (req, res) => {
  try {
    const { email, password } = req.body
    const user = email && (await User.findOne({ email: email.toLowerCase().trim() }))
    if (!user || !password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Email o contraseña incorrectos" })
    }
    const token = jwt.sign({ id: user._id, name: user.name }, JWT_SECRET, { expiresIn: "7d" })
    res.json({ data: { token }, message: "Sesión iniciada" })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// Verifica el token "Authorization: Bearer <token>" y guarda el id del usuario en req.userId
const auth = (req, res, next) => {
  const [type, token] = (req.headers.authorization || "").split(" ")
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Falta iniciar sesión" })
  }
  try {
    req.userId = jwt.verify(token, JWT_SECRET).id
    next()
  } catch {
    res.status(401).json({ error: "Sesión inválida o vencida, vuelve a iniciar sesión" })
  }
}

// ---------- Películas (cada usuario solo ve y modifica las suyas) ----------

app.get("/api/films", auth, async (req, res) => {
  try {
    const { title, genre, year } = req.query
    const filter = { user: req.userId }
    if (title) filter.title = { $regex: title, $options: "i" }
    if (genre) filter.genre = { $regex: genre, $options: "i" }
    if (year) filter.year = Number(year)
    res.json({ data: await Film.find(filter).sort({ createdAt: 1 }) })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.post("/api/films", auth, async (req, res) => {
  try {
    const { title, year, genre } = req.body
    const film = await Film.create({ title, year, genre, user: req.userId })
    res.status(201).json({ data: film, message: "Película agregada" })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

app.patch("/api/films/:id", auth, async (req, res) => {
  try {
    // Solo se pueden cambiar estos campos (nunca el dueño)
    const changes = {}
    for (const key of ["title", "year", "genre"]) {
      if (req.body[key] !== undefined) changes[key] = req.body[key]
    }
    const film = await Film.findOneAndUpdate({ _id: req.params.id, user: req.userId }, changes, {
      new: true,
      runValidators: true,
    })
    if (!film) return res.status(404).json({ error: "Película no encontrada" })
    res.json({ data: film, message: "Película actualizada" })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

app.delete("/api/films/:id", auth, async (req, res) => {
  try {
    const film = await Film.findOneAndDelete({ _id: req.params.id, user: req.userId })
    if (!film) return res.status(404).json({ error: "Película no encontrada" })
    res.json({ data: film, message: "Película borrada" })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// ---------- Arranque ----------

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
