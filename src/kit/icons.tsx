import type { SVGProps } from 'react'

const symbols = {
  bezier: 'M3 17Q12 -6 21 17M4 6h16M2 16h4v4H2zM18 16h4v4h-4zM10 4h4v4h-4z',
  layers: 'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  minus: 'M4 12h16',
  plus: 'M4 12h16M12 4v16',
  eye: 'M2 12C7 3 17 3 22 12 17 21 7 21 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  hidden: 'M3 3l18 18M6 6Q3 9 2 12Q9 22 16 17M10 5Q17 4 22 12l-2 3',
  pen: 'm4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-7 2zM14 5l5 5M4 15l5 5',
  pointer: 'M4 3 21 12l-8 1-4 8z',
  enter: 'M20 5v9H4m6-6-6 6 6 6',
  file: 'M5 3h9l5 5v13H5zM14 3v6h5',
  folder: 'M2 6a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z',
  terminal: 'm4 5 7 7-7 7m9 0h8',
  panel: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM10 3v18',
  download:
    'M12 2.8v12.5m-5-5 5 5 5-5M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  close: 'M5 5l14 14M5 19 19 5',
  open: 'M5 19 19 5M5 5h14v14',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  down: 'M5.5 9 12 15.5 18.5 9',
  check: 'M4 12l5 5L20 6',
  reset: 'M4.5 9A8 8 0 1 1 5 16M4 4v5.5h5.5',
  code: 'm7 6-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
  copy: 'M9.5 8H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9.5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 16H3.5V5A2 2 0 0 1 5.5 3H16v1',
  menu: 'M2.5 7.5h19m-19 9h19',
  undo: 'm9 4-6 6 6 6M3 10h10c5 0 7.5 3 7.5 7.5v2',
  redo: 'm15 4 6 6-6 6m6-6H11c-5 0-7.5 3-7.5 7.5v2',
  clear: 'M3 6h18M9 6V3h6v3M5 6l1.3 15h11.4L19 6m-9 4v7m4-7v7',
  play: 'M6 4 20 12 6 20Z',
  pause: 'M8 4v16m8-16v16',
  back: 'm10 5-7 7 7 7m-7-7h18',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M3 5h.5m4.5 0h13M3 12h.5m4.5 0h13M3 19h.5m4.5 0h13',
  settings:
    'M4 7h8m6 0h2M4 17h2m6 0h8M18 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM12 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  frame: 'M7 3h12v14H7zM3 7v14h12',
}
export type IconName = keyof typeof symbols
export function Icon({
  name,
  size = 18,
  ...props
}: SVGProps<SVGSVGElement> & { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d={symbols[name]} />
    </svg>
  )
}
