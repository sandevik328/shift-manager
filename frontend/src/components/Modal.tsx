import { useEffect, useId, useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

export default function Modal({ title, onClose, children }: ModalProps) {
  const titleId = useId()
  const modalRef = useRef<HTMLDivElement>(null)
  const pressedOnBackground = useRef(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    document.body.style.paddingRight = `${scrollbarWidth}px`
    modalRef.current?.focus()

    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
      previouslyFocused?.focus()
    }
  }, [])

  function handleMouseDown(event: MouseEvent<HTMLDivElement>) {
    pressedOnBackground.current = event.target === event.currentTarget
  }

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    if (pressedOnBackground.current && event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div
        ref={modalRef}
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={handleMouseDown}
        onClick={handleClick}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 id={titleId} className="modal-title h5 fw-semibold">
                {title}
              </h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
            </div>
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
