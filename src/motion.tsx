import { createContext, useContext } from 'react'
import { Icon } from './kit/icons'

type MotionState = { running: boolean; fps: number; toggle: () => void; change: (n:number) => void }
export const MotionContext = createContext<MotionState>({ running:true, fps:8, toggle:()=>{}, change:()=>{} })
export const useMotion = () => useContext(MotionContext)

export function MotionControls() {
  const { running, fps, toggle, change } = useMotion()
  return <div className="motion-controls">
    <button className="boil" role="switch" aria-checked={running} onClick={toggle}>
      <span className="switch-track"><span /></span>Line boil
    </button>
    <span className="sep" />
    <label className="fps">
      <span>{fps} fps</span><Icon name="down" size={14} />
      <select aria-label="Frame rate" value={fps} onChange={e => change(Number(e.target.value))}>
        {[2,4,6,8,12,16].map(n => <option key={n} value={n}>{n} fps</option>)}
      </select>
    </label>
  </div>
}
