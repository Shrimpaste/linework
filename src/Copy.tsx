import { useEffect, useState } from 'react'
import { Icon } from './kit/icons'

async function writeCopy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    const root = document.querySelector('dialog[open]') ?? document.body
    const prior = document.activeElement as HTMLElement | null
    const temp = document.createElement('textarea')
    temp.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'
    temp.value = value
    root.appendChild(temp)
    temp.select()
    const ok = document.execCommand('copy')
    temp.remove()
    prior?.focus({ preventScroll: true })
    if (!ok) throw Error('Clipboard unavailable')
  }
}

export function Copy({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [status, setStatus] = useState('')
  useEffect(() => setStatus(''), [text])
  useEffect(() => {
    if (!status) return
    const timeout = setTimeout(() => setStatus(''), 1800)
    return () => clearTimeout(timeout)
  }, [status])
  return (
    <button
      type="button"
      className="text-button copy"
      aria-label={status || label}
      onClick={async () => {
        try {
          await writeCopy(text)
          setStatus('Copied')
        } catch {
          setStatus('Copy failed')
        }
      }}
    >
      <Icon name={status === 'Copied' ? 'check' : 'copy'} size={15} />
      <span aria-live="polite">{status || label}</span>
    </button>
  )
}
