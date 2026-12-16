import { createContext, useContext } from 'react'
import { Ink, Picker, Sketch } from './kit'

const rates=[2,4,6,8,12,16].map((n,i)=>{
  const count=i+2
  const d=Array.from({length:count},(_,j)=>{
    const x=4+j*4
    return 'M'+x+' '+(13-j%2)+'L'+(x+3)+' '+(3+j%3)
  }).join(' ')
  return {value:n,label:n+' fps',icon:<Sketch viewBox="0 0 34 16" width="34" height="16">
    <Ink d={d} width={1.85} seed={n} roughness={.32} still/>
  </Sketch>}
})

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
    <Picker label="Frame rate" className="fps" menuClass="rate-options" align="center"
      options={rates} value={fps} onChange={change} />
  </div>
}
