import { useTranslation } from 'react-i18next'
import type { Block, BlockType } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  blocks: Block[]
  onChange: (blocks: Block[]) => void
}

const TYPES: BlockType[] = ['paragraph', 'heading', 'list', 'quote', 'link']

const TYPE_ICON: Record<BlockType, string> = {
  paragraph: 'file-text',
  heading: 'tag',
  list: 'list',
  quote: 'message-circle',
  link: 'link',
}

function emptyBlock(type: BlockType): Block {
  if (type === 'list') return { type, items: [''] }
  if (type === 'link') return { type, href: 'https://', label: '' }
  return { type, text: '' }
}

/** Editor das notas do episódio em blocos — parágrafo, título, lista, citação e link. */
export default function BlockEditor({ blocks, onChange }: Props) {
  const { t } = useTranslation()

  const patch = (index: number, next: Partial<Block>) => {
    onChange(blocks.map((b, i) => (i === index ? { ...b, ...next } : b)))
  }
  const move = (index: number, delta: number) => {
    const target = index + delta
    if (target < 0 || target >= blocks.length) return
    const next = [...blocks]
    const [row] = next.splice(index, 1)
    next.splice(target, 0, row)
    onChange(next)
  }
  const remove = (index: number) => onChange(blocks.filter((_, i) => i !== index))
  const add = (type: BlockType) => onChange([...blocks, emptyBlock(type)])

  const control =
    'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body'

  return (
    <div className="space-y-3">
      {blocks.map((block, i) => (
        <div key={i} className="surface-card rounded-xl border p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <IconBase name={TYPE_ICON[block.type]} size={14} />
              {t(`editor.notes.blocks.${block.type}`)}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label={t('editor.notes.moveUp')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
              >
                <IconBase name="arrow-up" size={14} />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === blocks.length - 1}
                aria-label={t('editor.notes.moveDown')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
              >
                <IconBase name="arrow-down" size={14} />
              </button>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={t('common.remove')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
              >
                <IconBase name="trash" size={14} />
              </button>
            </div>
          </div>

          {block.type === 'list' ? (
            <div className="space-y-2">
              {(block.items ?? []).map((item, j) => (
                <div key={j} className="flex items-center gap-2">
                  <input
                    value={item}
                    onChange={(e) =>
                      patch(i, {
                        items: (block.items ?? []).map((it, k) => (k === j ? e.target.value : it)),
                      })
                    }
                    placeholder={t('editor.notes.itemPlaceholder')}
                    className={control}
                  />
                  <button
                    type="button"
                    onClick={() => patch(i, { items: (block.items ?? []).filter((_, k) => k !== j) })}
                    aria-label={t('common.remove')}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                  >
                    <IconBase name="minus" size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => patch(i, { items: [...(block.items ?? []), ''] })}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                <IconBase name="plus" size={13} />
                {t('editor.notes.addItem')}
              </button>
            </div>
          ) : block.type === 'link' ? (
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                value={block.label ?? ''}
                onChange={(e) => patch(i, { label: e.target.value })}
                placeholder={t('editor.notes.linkLabel')}
                className={control}
              />
              <input
                value={block.href ?? ''}
                onChange={(e) => patch(i, { href: e.target.value })}
                placeholder="https://"
                className={control}
              />
            </div>
          ) : (
            <textarea
              value={block.text ?? ''}
              onChange={(e) => patch(i, { text: e.target.value })}
              rows={block.type === 'heading' ? 1 : 3}
              placeholder={t(`editor.notes.placeholders.${block.type}`)}
              className={control}
            />
          )}
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        {TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => add(type)}
            className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-dashed border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <IconBase name="plus" size={13} />
            {t(`editor.notes.blocks.${type}`)}
          </button>
        ))}
      </div>
    </div>
  )
}
