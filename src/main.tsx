import { createRoot } from 'react-dom/client'
import { App } from './App'
import './site.css'
import { getPalette, setPalette } from './palettes'

setPalette(getPalette())

createRoot(document.getElementById('root')!).render(<App />)
