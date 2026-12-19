import { FolderIcon, DocumentIcon } from './Icons'
import './DesktopCanvas.css'

const DESKTOP_ITEMS = [
  { id: 'projects', label: 'Projects', type: 'folder' },
  { id: 'skills', label: 'Skills', type: 'folder' },
  { id: 'education', label: 'Education', type: 'folder' },
  { id: 'resume', label: 'Resume.pdf', type: 'document' },
]

const DesktopCanvas = ({ onOpenWindow }) => {
  return (
    <main className="desktop-canvas" aria-label="Portfolio desktop">
      {/* Subtle wave wallpaper light shapes */}
      <div className="wallpaper-orb orb-one" aria-hidden="true" />
      <div className="wallpaper-orb orb-two" aria-hidden="true" />
      <div className="wallpaper-wave" aria-hidden="true" />

      {/* Top-left desktop icon column (no boxes or borders) */}
      <div className="desktop-icons" role="list" aria-label="Desktop shortcuts">
        {DESKTOP_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="desktop-icon"
            role="listitem"
            onClick={() => onOpenWindow?.(item.id)}
            title={`Open ${item.label}`}
          >
            <span className="desktop-icon-art">
              {item.type === 'folder' ? (
                <FolderIcon size={60} idSuffix={item.id} />
              ) : (
                <DocumentIcon size={56} />
              )}
            </span>
            <span className="desktop-icon-label">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Hero Greeting behind floating windows */}
      <div className="hero-greeting">
        <p className="hero-eyebrow">Hey, I'm Om! Welcome to my</p>
        <h1 className="hero-headline">PORTFOLIO</h1>
        <p className="hero-tagline">Don't just read my resume. Ask Om.</p>
      </div>
    </main>
  )
}

export default DesktopCanvas
