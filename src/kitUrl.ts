export function kitUrl() {
  return (
    document.querySelector<HTMLMetaElement>('meta[name="linework-archive"]')?.content ||
    './linework.zip'
  )
}
