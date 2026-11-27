import type { Block } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  blocks: Block[]
}

/** Descrição do episódio em blocos — notas do programa e links citados. */
export default function BlockView({ blocks }: Props) {
  return (
    <div className="space-y-4">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'heading':
            return (
              <h3 key={i} className="pt-2 text-lg font-semibold text-heading">
                {block.text}
              </h3>
            )
          case 'list':
            return (
              <ul key={i} className="space-y-2">
                {(block.items ?? []).map((item, j) => (
                  <li key={j} className="flex gap-2.5 text-sm text-body">
                    <IconBase name="check" size={16} className="mt-0.5 shrink-0 text-brand-500" />
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            )
          case 'quote':
            return (
              <blockquote
                key={i}
                className="border-l-4 border-brand-500 bg-brand-50/50 py-3 pl-4 text-sm italic text-body dark:bg-brand-500/10"
              >
                {block.text}
              </blockquote>
            )
          case 'link':
            return (
              <a
                key={i}
                href={block.href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex max-w-full items-center gap-2 rounded-lg border border-themed px-3 py-2 text-sm font-medium text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
              >
                <IconBase name="external-link" size={15} className="shrink-0" />
                <span className="truncate">{block.label ?? block.href}</span>
              </a>
            )
          default:
            return (
              <p key={i} className="text-sm leading-relaxed text-body">
                {block.text}
              </p>
            )
        }
      })}
    </div>
  )
}
