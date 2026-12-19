import { useState, useEffect } from 'react'
import { WifiIcon, SearchIcon, InfoIcon } from './Icons'
import './TopBar.css'

const formatDate = (date) => {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' })
  const month = date.toLocaleDateString('en-US', { month: 'short' })
  const day = date.getDate()
  const time = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  return `${weekday}, ${month} ${day}, ${time}`
}

const TopBar = ({ onOpenWindow }) => {
  const [currentDate, setCurrentDate] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDate(new Date())
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <button
          type="button"
          className="top-bar-brand"
          onClick={() => onOpenWindow?.('chat')}
          title="Ask Om"
        >
          <span className="top-bar-brand-title">Om&apos;s Portfolio</span>
        </button>

        <nav className="top-bar-nav" aria-label="Portfolio navigation">
          <button
            type="button"
            className="top-bar-nav-item"
            onClick={() => onOpenWindow?.('projects')}
          >
            Projects
          </button>
          <button
            type="button"
            className="top-bar-nav-item"
            onClick={() => onOpenWindow?.('match')}
          >
            JD Match
          </button>
          <button
            type="button"
            className="top-bar-nav-item"
            onClick={() => onOpenWindow?.('contact')}
          >
            Contact
          </button>
          <button
            type="button"
            className="top-bar-nav-item"
            onClick={() => onOpenWindow?.('resume')}
          >
            Resume
          </button>
        </nav>
      </div>

      <div className="top-bar-right">
        <span className="top-bar-status-icon" title="Connected">
          <WifiIcon size={15} />
        </span>
        <button
          type="button"
          className="top-bar-status-btn"
          onClick={() => onOpenWindow?.('chat')}
          title="Ask Om"
          aria-label="Search or Ask Om"
        >
          <SearchIcon size={14} />
        </button>
        <button
          type="button"
          className="top-bar-status-btn"
          onClick={() => onOpenWindow?.('contact')}
          title="About & Contact"
          aria-label="About and Contact"
        >
          <InfoIcon size={14} />
        </button>
        <span className="top-bar-date">{formatDate(currentDate)}</span>
      </div>
    </header>
  )
}

export default TopBar
