import { HighlightBlock } from './HighlightBlock.jsx'

export function ArticleBody({ body, highlightText }) {
  const paragraphs = String(body || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(220px,1fr)]">
      <div className="space-y-5 text-[18px] leading-[1.7] text-[#1c222c]">
        {paragraphs.map((p, i) => (
          <p key={i} className="whitespace-pre-wrap">
            {p}
          </p>
        ))}
      </div>
      <div>
        <HighlightBlock text={highlightText} />
      </div>
    </div>
  )
}
