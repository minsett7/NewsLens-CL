import type { Token } from '../api/types'
import { useAnalysis } from '../state/analysisState'

export function TokenButton({ token }: { token: Token }) {
  const { selectedId, selectToken } = useAnalysis()
  return (
    <button
      type="button"
      aria-pressed={selectedId === token.id}
      aria-label={token.text + ', token ' + token.id}
      onClick={(event) => selectToken(token.id, event.currentTarget)}
      className="inline-block cursor-pointer rounded-sm text-left font-semibold wrap-anywhere text-teal-deep underline underline-offset-3 aria-pressed:bg-mint"
    >
      {token.text}
    </button>
  )
}
