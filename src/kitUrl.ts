export function kitUrl(name: 'linework' | 'linework-loaders' = 'linework') {
  return (
    document.querySelector<HTMLMetaElement>('meta[name="' + name + '-archive"]')?.content ||
    './' + name + '.zip'
  )
}
