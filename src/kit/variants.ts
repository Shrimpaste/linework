/** The first drawing is the default for each control. */
export const variants = {
  Loader: ['rays', 'circle', 'dots', 'wave', 'orbit', 'pixels'],
  SendButton: ['paper', 'post', 'terminal'],
  SkySwitch: ['sky', 'lamp', 'binary'],
  SpringSlider: ['spring', 'ruler', 'levels'],
  Heart: ['heart', 'bookmark', 'star'],
  Progress: ['hatch', 'dial', 'blocks'],
} as const

export type VariantId = keyof typeof variants
export type Variant<T extends VariantId> = (typeof variants)[T][number]
