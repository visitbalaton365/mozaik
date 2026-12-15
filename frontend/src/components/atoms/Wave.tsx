import { useId } from 'react'

// Tile with matching horizontal tangents at each end. One path crosses both edges.
export function Wave() {
  const id = useId()
  return (
    <svg className="wave" width="100%" height="22" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="190" height="22" patternUnits="userSpaceOnUse">
          <path fill="currentColor" d="M-1 1H0C48 1 47 16 95 16S142 1 190 1H191V23H-1Z" />
        </pattern>
      </defs>
      <rect width="100%" height="22" fill={'url(#' + id + ')'} />
    </svg>
  )
}
