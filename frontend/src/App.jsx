import { useState, useCallback, useRef } from 'react'
import TopBar from './components/TopBar'
import DesktopCanvas from './components/DesktopCanvas'
import Dock from './components/Dock'
import DesktopWindow from './components/DesktopWindow'
import ChatWindow from './components/ChatWindow'
import JobMatchWindow from './components/JobMatchWindow'
import { SparkleIcon } from './components/Icons'
import {
  ProjectsWindowContent,
  SkillsWindowContent,
  EducationWindowContent,
  ResumeWindowContent,
  ContactWindowContent,
} from './components/WindowContents'
import './App.css'

const SUGGESTIONS = [
  "Tell me about Om's projects.",
  "What are Om's technical skills?",
  "Tell me about Om's education.",
]

function createInitialWindows() {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800

  const chatWidth = Math.min(420, Math.max(320, vw - 32))
  const chatHeight = Math.min(520, Math.max(360, vh - 140))
  const chatX = Math.max(20, vw - chatWidth - Math.max(36, Math.round(vw * 0.08)))
  const chatY = Math.max(46, Math.round((vh - chatHeight - 50) / 2))

  return {
    chat: {
      id: 'chat',
      title: 'Ask Om',
      isOpen: true,
      isMinimized: false,
      zIndex: 101,
      initialX: chatX,
      initialY: chatY,
      width: chatWidth,
      height: chatHeight,
    },
    projects: {
      id: 'projects',
      title: 'Projects',
      isOpen: false,
      isMinimized: false,
      zIndex: 100,
      initialX: 160,
      initialY: 84,
      width: 560,
      height: 390,
    },
    skills: {
      id: 'skills',
      title: 'Skills',
      isOpen: false,
      isMinimized: false,
      zIndex: 100,
      initialX: 210,
      initialY: 112,
      width: 520,
      height: 430,
    },
    education: {
      id: 'education',
      title: 'Education',
      isOpen: false,
      isMinimized: false,
      zIndex: 100,
      initialX: 260,
      initialY: 140,
      width: 460,
      height: 340,
    },
    resume: {
      id: 'resume',
      title: 'Resume.pdf',
      isOpen: false,
      isMinimized: false,
      zIndex: 100,
      initialX: 190,
      initialY: 96,
      width: 540,
      height: 460,
    },
    contact: {
      id: 'contact',
      title: 'Contact',
      isOpen: false,
      isMinimized: false,
      zIndex: 100,
      initialX: 240,
      initialY: 128,
      width: 500,
      height: 380,
    },
    match: {
      id: 'match',
      title: 'Job Description Match',
      isOpen: false,
      isMinimized: false,
      zIndex: 100,
      initialX: 120,
      initialY: 72,
      width: Math.min(620, Math.max(340, vw - 40)),
      height: Math.min(580, Math.max(400, vh - 130)),
    },
  }
}

function App() {
  const [windows, setWindows] = useState(() => createInitialWindows())
  const [focusedId, setFocusedId] = useState('chat')
  const [initialChatPrompt, setInitialChatPrompt] = useState(null)
  const chatApiRef = useRef(null)
  const zCounterRef = useRef(102)

  const getNextZ = () => {
    zCounterRef.current += 1
    return zCounterRef.current
  }

  const openOrFocusWindow = useCallback((id) => {
    const nextZ = getNextZ()
    setWindows((prev) => {
      const target = prev[id]
      if (!target) return prev
      return {
        ...prev,
        [id]: {
          ...target,
          isOpen: true,
          isMinimized: false,
          zIndex: nextZ,
        },
      }
    })
    setFocusedId(id)
  }, [])

  const focusWindow = useCallback((id) => {
    if (focusedId === id) return
    const nextZ = getNextZ()
    setWindows((prev) => {
      const target = prev[id]
      if (!target) return prev
      return {
        ...prev,
        [id]: {
          ...target,
          zIndex: nextZ,
        },
      }
    })
    setFocusedId(id)
  }, [focusedId])

  const closeWindow = useCallback((id) => {
    setWindows((prev) => {
      const target = prev[id]
      if (!target) return prev
      return {
        ...prev,
        [id]: {
          ...target,
          isOpen: false,
          isMinimized: false,
        },
      }
    })
  }, [])

  const minimizeWindow = useCallback((id) => {
    setWindows((prev) => {
      const target = prev[id]
      if (!target) return prev
      return {
        ...prev,
        [id]: {
          ...target,
          isMinimized: true,
        },
      }
    })
  }, [])

  const askOmWithPrompt = useCallback(
    (prompt) => {
      openOrFocusWindow('chat')
      if (chatApiRef.current) {
        chatApiRef.current.send(prompt)
      } else {
        setInitialChatPrompt({ id: Date.now(), text: prompt })
      }
    },
    [openOrFocusWindow]
  )

  const handleInitialPromptHandled = useCallback(() => {
    setInitialChatPrompt(null)
  }, [])

  const renderWindowContent = (id) => {
    switch (id) {
      case 'chat':
        return (
          <ChatWindow
            ref={chatApiRef}
            suggestions={SUGGESTIONS}
            initialPrompt={initialChatPrompt}
            onInitialPromptHandled={handleInitialPromptHandled}
            onOpenJobMatch={() => openOrFocusWindow('match')}
          />
        )
      case 'match':
        return <JobMatchWindow onBackToChat={() => openOrFocusWindow('chat')} />
      case 'projects':
        return <ProjectsWindowContent onAskOm={askOmWithPrompt} />
      case 'skills':
        return <SkillsWindowContent onAskOm={askOmWithPrompt} />
      case 'education':
        return <EducationWindowContent onAskOm={askOmWithPrompt} />
      case 'resume':
        return <ResumeWindowContent onAskOm={askOmWithPrompt} />
      case 'contact':
        return <ContactWindowContent onAskOm={askOmWithPrompt} />
      default:
        return null
    }
  }

  return (
    <div className="app-shell">
      <TopBar onOpenWindow={openOrFocusWindow} />

      <DesktopCanvas onOpenWindow={openOrFocusWindow} />

      {Object.values(windows).map((win) => {
        if (!win.isOpen) return null
        return (
          <DesktopWindow
            key={win.id}
            id={win.id}
            title={win.title}
            titleIcon={win.id === 'chat' ? <SparkleIcon size={13} color="#38bdf8" /> : null}
            isMinimized={win.isMinimized}
            isFocused={focusedId === win.id && !win.isMinimized}
            zIndex={win.zIndex}
            initialX={win.initialX}
            initialY={win.initialY}
            width={win.width}
            height={win.height}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onFocus={focusWindow}
          >
            {renderWindowContent(win.id)}
          </DesktopWindow>
        )
      })}

      <Dock windows={windows} onOpenWindow={openOrFocusWindow} />
    </div>
  )
}

export default App
