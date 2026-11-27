import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { buildRssXml, highlightXmlLine } from '@/data/query'
import { useUiStore } from '@/stores/ui'
import type { Episode } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  episodes: Episode[]
  /** Quantos episódios entram na prévia (o feed real leva todos). */
  limit?: number
  height?: number
}

const TOKEN_CLASS: Record<string, string> = {
  decl: 'text-gray-400',
  tag: 'text-brand-600 dark:text-brand-400',
  attr: 'text-warning-600 dark:text-warning-500',
  text: 'text-body',
}

/** Prévia do XML gerado dos episódios publicados, com botão de copiar. */
export default function RssPreview({ episodes, limit = 4, height = 420 }: Props) {
  const { t } = useTranslation()
  const notify = useUiStore((s) => s.notifySuccess)
  const notifyError = useUiStore((s) => s.notifyError)
  const [expanded, setExpanded] = useState(false)

  const fullXml = useMemo(() => buildRssXml(episodes), [episodes])
  const previewXml = useMemo(() => buildRssXml(episodes, limit), [episodes, limit])
  const shown = expanded ? fullXml : previewXml
  const lines = useMemo(() => shown.split('\n'), [shown])
  const itemCount = (shown.match(/<item>/g) ?? []).length

  async function copy() {
    try {
      await navigator.clipboard.writeText(fullXml)
      notify(t('distribution.copied'))
    } catch {
      notifyError(t('distribution.copyFailed'))
    }
  }

  return (
    <div className="surface-card overflow-hidden rounded-xl border">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-themed px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-heading">{t('distribution.xmlTitle')}</p>
          <p className="truncate text-xs text-muted">
            {t('distribution.xmlHint', { count: itemCount })}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((s) => !s)}
            className="focus-ring inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name={expanded ? 'chevron-up' : 'chevron-down'} size={14} />
            {expanded ? t('distribution.showLess') : t('distribution.showAll')}
          </button>
          <button
            type="button"
            onClick={copy}
            className="focus-ring inline-flex h-9 items-center gap-2 rounded-lg bg-brand-500 px-3 text-xs font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="copy" size={14} />
            {t('distribution.copy')}
          </button>
        </div>
      </div>

      <div className="overflow-auto bg-gray-50 dark:bg-gray-900/60" style={{ maxHeight: height }}>
        <pre className="min-w-max p-4 font-mono text-[11px] leading-relaxed">
          {lines.map((line, i) => (
            <code key={i} className="block whitespace-pre">
              {highlightXmlLine(line).map((token, j) => (
                <span key={j} className={TOKEN_CLASS[token.kind]}>
                  {token.value}
                </span>
              ))}
              {line.length === 0 ? ' ' : ''}
            </code>
          ))}
        </pre>
      </div>
    </div>
  )
}
