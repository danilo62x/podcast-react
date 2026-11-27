import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePodcastStore } from '@/stores/podcast'
import { useUiStore } from '@/stores/ui'
import { episodesOfGuest, slugify } from '@/data/query'
import { pcAvatar } from '@/data/mock'
import type { Guest } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import FilterBar from '@/components/ui/FilterBar'
import ModalBase from '@/components/ui/ModalBase'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import { TextField, TextAreaField } from '@/components/ui/FormikField'

interface FormValues {
  name: string
  slug: string
  role: string
  bio: string
  avatarSeed: string
}

export default function GuestsAdminPage() {
  const { t } = useTranslation()
  usePageTitle(t('guestsAdmin.title'))

  const episodes = usePodcastStore((s) => s.episodes)
  const guests = usePodcastStore((s) => s.guests)
  const addGuest = usePodcastStore((s) => s.addGuest)
  const updateGuest = usePodcastStore((s) => s.updateGuest)
  const removeGuest = usePodcastStore((s) => s.removeGuest)
  const notify = useUiStore((s) => s.notifySuccess)

  const [term, setTerm] = useState('')
  const [editing, setEditing] = useState<Guest | null>(null)
  const [creating, setCreating] = useState(false)
  const [removing, setRemoving] = useState<Guest | null>(null)
  const [links, setLinks] = useState<{ label: string; href: string }[]>([])

  const rows = useMemo(() => {
    const q = term.trim().toLowerCase()
    if (!q) return guests
    return guests.filter((g) => `${g.name} ${g.role} ${g.bio}`.toLowerCase().includes(q))
  }, [guests, term])

  const schema = Yup.object({
    name: Yup.string().required(t('validation.required')),
    role: Yup.string().required(t('validation.required')),
    bio: Yup.string().min(20, t('validation.min', { count: 20 })).required(t('validation.required')),
  })

  const openNew = () => {
    setEditing(null)
    setLinks([{ label: '', href: 'https://' }])
    setCreating(true)
  }

  const openEdit = (guest: Guest) => {
    setCreating(false)
    setLinks(guest.links.map((l) => ({ ...l })))
    setEditing(guest)
  }

  const closeForm = () => {
    setEditing(null)
    setCreating(false)
  }

  const initialValues: FormValues = editing
    ? {
        name: editing.name,
        slug: editing.slug,
        role: editing.role,
        bio: editing.bio,
        avatarSeed: editing.slug,
      }
    : { name: '', slug: '', role: '', bio: '', avatarSeed: '' }

  const submit = (values: FormValues) => {
    const cleanLinks = links.filter((l) => l.label.trim() && l.href.trim())
    const slug = values.slug || slugify(values.name)
    const avatar = pcAvatar(values.avatarSeed || slug)
    if (editing) {
      updateGuest(editing.id, { ...values, slug, avatar, links: cleanLinks })
      notify(t('guestsAdmin.updated'))
    } else {
      addGuest({ name: values.name, slug, role: values.role, bio: values.bio, avatar, links: cleanLinks })
      notify(t('guestsAdmin.created'))
    }
    closeForm()
  }

  return (
    <div>
      <PageHeader
        title={t('guestsAdmin.title')}
        subtitle={t('guestsAdmin.subtitle')}
        action={
          <button
            type="button"
            onClick={openNew}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('guestsAdmin.new')}
          </button>
        }
      />

      <FilterBar search={term} onSearch={setTerm} searchPlaceholder={t('guestsAdmin.searchPlaceholder')} />

      {rows.length === 0 ? (
        <div className="surface-card rounded-2xl border">
          <EmptyState
            icon="users"
            title={t('guestsAdmin.emptyTitle')}
            description={t('guestsAdmin.emptyDesc')}
            action={
              <button
                type="button"
                onClick={openNew}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="plus" size={16} />
                {t('guestsAdmin.new')}
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((guest) => {
            const count = episodesOfGuest(episodes, guest.id).length
            return (
              <article key={guest.id} className="surface-card flex flex-col rounded-2xl border p-5">
                <div className="flex items-start gap-4">
                  <img
                    src={guest.avatar}
                    alt={guest.name}
                    className="h-14 w-14 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold text-heading">{guest.name}</h3>
                    <p className="truncate text-sm text-brand-600 dark:text-brand-400">{guest.role}</p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-3 flex-1 text-sm text-muted">{guest.bio}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <IconBase name="mic" size={13} />
                    {t('guestsAdmin.episodes')}: {count}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <IconBase name="link" size={13} />
                    {guest.links.length}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-themed pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(guest)}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <IconBase name="edit" size={14} />
                    {t('common.edit')}
                  </button>
                  <Link
                    to={`/convidado/${guest.slug}`}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <IconBase name="external-link" size={14} />
                    {t('guestsAdmin.viewPublic')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setRemoving(guest)}
                    aria-label={t('common.remove')}
                    className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                  >
                    <IconBase name="trash" size={15} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* ---- Formulário ---- */}
      <ModalBase
        open={creating || editing !== null}
        onClose={closeForm}
        size="lg"
        title={editing ? t('guestsAdmin.editTitle') : t('guestsAdmin.newTitle')}
        subtitle={t('guestsAdmin.subtitle')}
      >
        <Formik initialValues={initialValues} validationSchema={schema} onSubmit={submit} enableReinitialize>
          <Form className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="name" label={t('guestsAdmin.form.name')} />
              <TextField name="role" label={t('guestsAdmin.form.role')} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="slug" label={t('guestsAdmin.form.slug')} hint={t('common.optional')} />
              <TextField
                name="avatarSeed"
                label={t('guestsAdmin.form.avatar')}
                hint={t('guestsAdmin.form.avatarHint')}
              />
            </div>
            <TextAreaField name="bio" label={t('guestsAdmin.form.bio')} rows={4} />

            <div>
              <p className="mb-2 text-sm font-medium text-heading">{t('guestsAdmin.form.links')}</p>
              <div className="space-y-2">
                {links.map((link, i) => (
                  <div key={i} className="flex flex-col gap-2 sm:flex-row">
                    <input
                      value={link.label}
                      onChange={(e) =>
                        setLinks(links.map((l, j) => (j === i ? { ...l, label: e.target.value } : l)))
                      }
                      placeholder={t('guestsAdmin.form.linkLabel')}
                      className="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
                    />
                    <input
                      value={link.href}
                      onChange={(e) =>
                        setLinks(links.map((l, j) => (j === i ? { ...l, href: e.target.value } : l)))
                      }
                      placeholder={t('guestsAdmin.form.linkHref')}
                      className="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
                    />
                    <button
                      type="button"
                      onClick={() => setLinks(links.filter((_, j) => j !== i))}
                      aria-label={t('common.remove')}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                    >
                      <IconBase name="minus" size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setLinks([...links, { label: '', href: 'https://' }])}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                <IconBase name="plus" size={13} />
                {t('guestsAdmin.form.addLink')}
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-themed pt-4">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>

      {/* ---- Remover ---- */}
      <ModalBase
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title={t('guestsAdmin.confirmRemove')}
        subtitle={removing?.name}
        footer={(close) => (
          <>
            <button
              type="button"
              onClick={close}
              className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={() => {
                if (removing) removeGuest(removing.id)
                notify(t('guestsAdmin.removed'))
                setRemoving(null)
              }}
              className="rounded-lg bg-error-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-error-600"
            >
              {t('common.remove')}
            </button>
          </>
        )}
      >
        <p className="text-sm text-muted">{t('guestsAdmin.confirmRemoveDesc')}</p>
      </ModalBase>
    </div>
  )
}
