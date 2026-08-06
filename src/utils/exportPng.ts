import { toPng } from 'html-to-image'

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'tournament'
  )
}

/** Renders a DOM node to a PNG download. */
export async function exportNodeToPng(
  node: HTMLElement,
  fileName: string,
  options?: { backgroundColor?: string },
): Promise<void> {
  const dataUrl = await toPng(node, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: options?.backgroundColor ?? '#0a1210',
    style: {
      transform: 'translate(0px, 0px) scale(1)',
      transformOrigin: '0 0',
    },
  })

  const link = document.createElement('a')
  link.download = `${slugify(fileName)}.png`
  link.href = dataUrl
  link.click()
}
