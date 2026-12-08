// Mensaje dentro de la página (reemplaza a los alert del navegador).
// notice = { type: "success" | "error" | "info", text: "..." } o null
const ICONS = { success: "✓", error: "!", info: "i" }

const Notice = ({ notice, onClose }) => {
  if (!notice) return null

  const { type = "info", text } = notice

  return (
    <div
      className={`notice notice-${type}`}
      role={type === "error" ? "alert" : "status"}>
      <span className="notice-icon" aria-hidden="true">{ICONS[type]}</span>
      <p>{text}</p>
      {onClose && (
        <button type="button" className="notice-close" onClick={onClose} aria-label="Cerrar mensaje">
          ×
        </button>
      )}
    </div>
  )
}

export { Notice }
