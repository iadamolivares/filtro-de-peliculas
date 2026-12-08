# Proyecto Final — Catálogo de Películas  
  
Aplicación web en **React + Vite** que funciona como catálogo personal de películas.  
Permite registrarse, iniciar sesión y gestionar películas (crear, listar, actualizar  
y borrar) consumiendo una API.  
  
## Tecnologías  
  
- React 19 + React DOM  
- React Router DOM 7 (rutas protegidas)  
- Vite 8 (build tool y dev server)  
- ESLint (flat config)  
- Context API para autenticación (token JWT en `localStorage`) 

## Estructura del proyecto

src/  
├── main.jsx                  # Bootstrap: StrictMode + AuthProvider + RouterApp  
├── context/AuthContext.jsx   # Token JWT global (localStorage)  
├── router/RouterApp.jsx      # Rutas: / (Home), /login (Auth), 404  
├── components/  
│   ├── Header.jsx            # Navegación condicional + logout  
│   └── ProtectedRoute.jsx    # Guardia de rutas según token  
├── views/  
│   ├── Auth.jsx              # Login / Registro  
│   └── Home.jsx              # CRUD de películas  
└── styles/Home.css           # Grid responsivo de tarjetas  

## Proyecto

El proyecto es completamente utilizable en esta ruta : https://proyecto-final-backend-alpha-pink.vercel.app 

- Hosteado con Vercel.
- Backend con Render.
- Base de Datos en MongoDB Atlas.