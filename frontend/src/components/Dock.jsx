import {
  FinderDockIcon,
  SafariDockIcon,
  NotesDockIcon,
  TerminalDockIcon,
  ResumeDockIcon,
  SparkleIcon,
} from './Icons'
import './Dock.css'

const DOCK_APPS = [
  { id: 'projects', label: 'Projects', Icon: FinderDockIcon },
  { id: 'skills', label: 'Skills', Icon: SafariDockIcon },
  { id: 'education', label: 'Education', Icon: NotesDockIcon },
  { id: 'contact', label: 'Contact', Icon: TerminalDockIcon },
  { id: 'resume', label: 'Resume.pdf', Icon: ResumeDockIcon },
]

const Dock = ({ windows, onOpenWindow }) => {
  const isChatOpen = Boolean(windows?.chat?.isOpen)

  return (
    <nav className="dock" aria-label="Application dock">
      <div className="dock-apps">
        {DOCK_APPS.map(({ id, label, Icon }) => {
          const isOpen = Boolean(windows?.[id]?.isOpen)
          return (
            <button
              key={id}
              type="button"
              className="dock-item"
              onClick={() => onOpenWindow?.(id)}
              title={label}
              aria-label={label}
            >
              <span className="dock-icon">
                <Icon size={44} />
              </span>
              <span
                className={`dock-indicator ${isOpen ? 'is-visible' : ''}`}
                aria-hidden="true"
              />
            </button>
          )
        })}
      </div>

      <span className="dock-divider" aria-hidden="true" />

      <button
        type="button"
        className={`dock-ask-wrap ${isChatOpen ? 'is-open' : ''}`}
        onClick={() => onOpenWindow?.('chat')}
        title="Ask Om"
        aria-label="Open Ask Om chat window"
      >
        <span className="dock-ask-pill">
          <SparkleIcon size={16} color="#2563eb" />
          <span>Ask Om</span>
        </span>
        <span
          className={`dock-indicator ${isChatOpen ? 'is-visible' : ''}`}
          aria-hidden="true"
        />
      </button>
    </nav>
  )
}

export default Dock
