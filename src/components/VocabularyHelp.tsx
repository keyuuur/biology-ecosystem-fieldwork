import { useEffect, useState } from 'react'

import type { VocabularyEntry } from '../mission/types'

export const CLOSE_VOCABULARY_EVENT = 'fieldwork:close-vocabulary'

interface VocabularyHelpProps {
  entries: VocabularyEntry[]
}

export function VocabularyHelp({ entries }: VocabularyHelpProps) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const close = () => setOpen(false)
    window.addEventListener(CLOSE_VOCABULARY_EVENT, close)
    return () => window.removeEventListener(CLOSE_VOCABULARY_EVENT, close)
  }, [])

  return (
    <details
      className="vocabulary-help"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>Word help</summary>
      <div className="vocabulary-card">
        <h2>Mission vocabulary</h2>
        <dl>
          {entries.map((entry) => (
            <div key={entry.term}>
              <dt>{entry.term}</dt>
              <dd>{entry.studentFriendlyDefinition}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  )
}
