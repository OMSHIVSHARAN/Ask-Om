import { useState, useEffect, useRef } from 'react'
import './DesktopWindow.css'

const DesktopWindow = ({
  id,
  title,
  titleIcon,
  isMinimized = false,
  isFocused = false,
  zIndex = 100,
  initialX = 120,
  initialY = 80,
  width = 560,
  height = 420,
  onClose,
  onMinimize,
  onFocus,
  children,
}) => {
  const [isMaximized, setIsMaximized] = useState(false)
  const [position, setPosition] = useState({ x: initialX, y: initialY })
  const [isDragging, setIsDragging] = useState(false)
  const dragOffsetRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e) => {
      const nextX = e.clientX - dragOffsetRef.current.x
      const nextY = e.clientY - dragOffsetRef.current.y

      const minY = 30
      const maxY = Math.max(minY, window.innerHeight - 64)
      const minX = -Math.max(0, width - 120)
      const maxX = Math.max(0, window.innerWidth - 120)

      setPosition({
        x: Math.max(minX, Math.min(maxX, nextX)),
        y: Math.max(minY, Math.min(maxY, nextY)),
      })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, width])

  if (isMinimized) {
    return null
  }

  const handleTitleBarMouseDown = (e) => {
    if (e.button !== 0 || isMaximized || e.target.closest('.desktop-traffic-lights')) {
      return
    }
    e.preventDefault()
    onFocus?.(id)
    dragOffsetRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    }
    setIsDragging(true)
  }

  const handleToggleMaximize = (e) => {
    e.stopPropagation()
    onFocus?.(id)
    setIsMaximized((prev) => !prev)
  }

  const handleClose = (e) => {
    e.stopPropagation()
    onClose?.(id)
  }

  const handleMinimize = (e) => {
    e.stopPropagation()
    onMinimize?.(id)
  }

  const windowStyle = isMaximized
    ? { zIndex }
    : {
        left: position.x,
        top: position.y,
        width,
        height,
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100vh - 110px)',
        zIndex,
      }

  return (
    <div
      className={`desktop-window ${isFocused ? 'is-focused' : ''} ${isMaximized ? 'is-maximized' : ''}`}
      style={windowStyle}
      onMouseDown={() => onFocus?.(id)}
      role="dialog"
      aria-label={title}
    >
      <div
        className={`desktop-window-titlebar ${!isMaximized ? 'is-draggable' : ''} ${isDragging ? 'is-dragging' : ''}`}
        onMouseDown={handleTitleBarMouseDown}
        onDoubleClick={handleToggleMaximize}
      >
        <div className="desktop-traffic-lights">
          <button
            type="button"
            className="desktop-light red"
            onClick={handleClose}
            aria-label={`Close ${title}`}
            title="Close"
          >
            <span className="desktop-light-glyph">×</span>
          </button>
          <button
            type="button"
            className="desktop-light yellow"
            onClick={handleMinimize}
            aria-label={`Minimize ${title}`}
            title="Minimize"
          >
            <span className="desktop-light-glyph">−</span>
          </button>
          <button
            type="button"
            className="desktop-light green"
            onClick={handleToggleMaximize}
            aria-label={isMaximized ? `Restore ${title}` : `Maximize ${title}`}
            title={isMaximized ? 'Restore' : 'Maximize'}
          >
            <span className="desktop-light-glyph">+</span>
          </button>
        </div>

        <div className="desktop-window-title">
          {titleIcon}
          <span>{title}</span>
        </div>

        <div className="desktop-window-spacer" aria-hidden="true" />
      </div>

      <div className="desktop-window-content">{children}</div>
    </div>
  )
}

export default DesktopWindow
