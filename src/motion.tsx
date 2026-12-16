import { createContext, useContext } from 'react'
import { Picker } from './kit'

const rates = [2, 4, 6, 8, 12, 16].map((n) => ({ value: n, label: n + ' fps' }))

type MotionState = {
  running: boolean
  fps: number
  toggle: () => void
  change: (n: number) => void
}
export const MotionContext = createContext<MotionState>({
  running: true,
  fps: 8,
  toggle: () => {},
  change: () => {},
})
export const useMotion = () => useContext(MotionContext)

export function MotionControls() {
  const { running, fps, toggle, change } = useMotion()
  return (
    <div className="motion-controls">
      <button className="boil" role="switch" aria-checked={running} onClick={toggle}>
        <span className="switch-track">
          <span />
        </span>
        Line boil
      </button>
      <span className="sep" />
      <Picker
        label="Frame rate"
        className="fps"
        menuClass="rate-options"
        align="center"
        options={rates}
        value={fps}
        onChange={change}
      />
    </div>
  )
}
