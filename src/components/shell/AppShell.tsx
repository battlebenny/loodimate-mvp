import { useEffect, useRef, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { MiniHeader } from './MiniHeader'
import './shell.css'

/**
 * Page frame: header, centered column with safe areas, bottom navigation.
 * The optional footer is sticky and in the flow (not fixed), so it reserves its real height whatever it holds
 * (photos, errors) and long content never ends up hidden behind it. Its height is also published as
 * scroll-padding-bottom, so a focused field scrolls into view above it rather than under it.
 */
export function AppShell({ children, back, hideNav, footer, footerHidden }: { children: ReactNode; back?: boolean | (() => void); hideNav?: boolean; footer?: ReactNode; footerHidden?: boolean }) {
  const navigate = useNavigate()
  const onBack = back === true ? () => navigate(-1) : typeof back === 'function' ? back : undefined
  const bottomSpace = footer ? 'pb-4' : hideNav ? 'pb-[calc(24px+var(--safe-area-inset-bottom))]' : 'pb-[calc(104px+var(--safe-area-inset-bottom))]'
  const footerRef = useRef<HTMLDivElement>(null)
  const hasFooter = !!footer

  useEffect(() => {
    const root = document.documentElement
    const el = footerRef.current
    if (!hasFooter || !el) return
    const ro = new ResizeObserver(() => root.style.setProperty('scroll-padding-bottom', `${el.offsetHeight}px`))
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty('scroll-padding-bottom')
    }
  }, [hasFooter])

  return (
    <div className="flex min-h-dvh flex-col">
      <MiniHeader onBack={onBack} />
      <main className={`mx-auto w-full max-w-[560px] grow px-5 pt-[calc(64px+var(--safe-area-inset-top))] ${bottomSpace}`}>{children}</main>
      {footer && (
        <div ref={footerRef} className={`sticky bottom-0 z-40 border-t border-line bg-bg ${footerHidden ? 'hidden' : ''}`}>
          <div className="mx-auto flex w-full max-w-[560px] gap-2.5 px-5 pt-4 pb-[calc(16px+var(--safe-area-inset-bottom))]">{footer}</div>
        </div>
      )}
      <BottomNav hidden={hideNav || !!footer} />
    </div>
  )
}
