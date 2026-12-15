import type { Language } from '@/lib/messages'
export function Flag({ lang }: { lang: Language }) {
  return (
    <svg className="flag" width="22" height="15" viewBox="0 0 60 40" aria-hidden="true">
      {lang === 'hu' ? (
        <>
          <path fill="#ce2939" d="M0 0h60v14H0z" />
          <path fill="white" d="M0 13h60v14H0z" />
          <path fill="#477050" d="M0 27h60v13H0z" />
        </>
      ) : (
        <>
          <path fill="#012169" d="M0 0h60v40H0z" />
          <path stroke="white" strokeWidth="8" d="M0 0l60 40M60 0L0 40" />
          <path stroke="#c8102e" strokeWidth="3" d="M0 0l60 40M60 0L0 40" />
          <path stroke="white" strokeWidth="13" d="M30 0v40M0 20h60" />
          <path stroke="#c8102e" strokeWidth="8" d="M30 0v40M0 20h60" />
        </>
      )}
    </svg>
  )
}
