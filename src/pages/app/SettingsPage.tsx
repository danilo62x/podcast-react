import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { usePodcastStore } from '@/stores/podcast'
import { totalSponsorRevenue } from '@/data/query'
import { SHOW, pcImage } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import { LANGUAGES } from '@/i18n'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'

const control = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2.5 text-sm text-body'

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  usePageTitle(t('settings.title'))

  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const darkMode = useUiStore((s) => s.darkMode)
  const setDarkMode = useUiStore((s) => s.setDarkMode)
  const notify = useUiStore((s) => s.notifySuccess)
  const sponsors = usePodcastStore((s) => s.sponsors)
  const reset = usePodcastStore((s) => s.reset)

  const [tab, setTab] = useState(0)
  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    role: user?.role ?? '',
  })
  const [show, setShow] = useState({
    name: SHOW.name,
    tagline: SHOW.tagline,
    category: SHOW.category,
    language: SHOW.language,
    email: SHOW.email,
    coverSeed: SHOW.coverSeed,
    explicit: SHOW.explicit,
  })
  const [money, setMoney] = useState({
    ads: true,
    dynamic: false,
    supporters: true,
    cpmFloor: 35,
  })

  const profileTab = (
    <div className="max-w-xl space-y-4">
      <p className="text-sm font-medium text-heading">{t('settings.profile.title')}</p>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="pf-name">
          {t('settings.profile.name')}
        </label>
        <input
          id="pf-name"
          value={profile.name}
          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          className={control}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="pf-email">
          {t('settings.profile.email')}
        </label>
        <input
          id="pf-email"
          type="email"
          value={profile.email}
          onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          className={control}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="pf-role">
          {t('settings.profile.role')}
        </label>
        <input
          id="pf-role"
          value={profile.role}
          onChange={(e) => setProfile({ ...profile, role: e.target.value })}
          className={control}
        />
      </div>
      <button
        type="button"
        onClick={() => {
          updateProfile(profile)
          notify(t('settings.profile.saved'))
        }}
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="save" size={15} />
        {t('common.save')}
      </button>
    </div>
  )

  const showTab = (
    <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
      <div className="min-w-0 space-y-4">
        <p className="text-sm font-medium text-heading">{t('settings.show.title')}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sh-name">
              {t('settings.show.name')}
            </label>
            <input
              id="sh-name"
              value={show.name}
              onChange={(e) => setShow({ ...show, name: e.target.value })}
              className={control}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sh-cat">
              {t('settings.show.category')}
            </label>
            <input
              id="sh-cat"
              value={show.category}
              onChange={(e) => setShow({ ...show, category: e.target.value })}
              className={control}
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sh-tag">
            {t('settings.show.tagline')}
          </label>
          <input
            id="sh-tag"
            value={show.tagline}
            onChange={(e) => setShow({ ...show, tagline: e.target.value })}
            className={control}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sh-lang">
              {t('settings.show.language')}
            </label>
            <select
              id="sh-lang"
              value={show.language}
              onChange={(e) => setShow({ ...show, language: e.target.value })}
              className={control}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sh-email">
              {t('settings.show.email')}
            </label>
            <input
              id="sh-email"
              type="email"
              value={show.email}
              onChange={(e) => setShow({ ...show, email: e.target.value })}
              className={control}
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-heading" htmlFor="sh-cover">
            {t('settings.show.cover')}
          </label>
          <input
            id="sh-cover"
            value={show.coverSeed}
            onChange={(e) => setShow({ ...show, coverSeed: e.target.value })}
            className={control}
          />
        </div>

        <div className="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-heading">{t('settings.show.explicit')}</p>
            <p className="mt-0.5 text-xs text-muted">{t('settings.show.explicitHint')}</p>
          </div>
          <SwitchToggle checked={show.explicit} onChange={(v) => setShow({ ...show, explicit: v })} />
        </div>

        <button
          type="button"
          onClick={() => notify(t('settings.show.saved'))}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="save" size={15} />
          {t('common.save')}
        </button>
      </div>

      <div className="min-w-0">
        <img
          src={pcImage(show.coverSeed || 'capa-programa-onda', 480, 480)}
          alt={show.name}
          className="aspect-square w-full rounded-2xl object-cover"
        />
      </div>
    </div>
  )

  const moneyTab = (
    <div className="max-w-2xl space-y-4">
      <p className="text-sm font-medium text-heading">{t('settings.monetization.title')}</p>

      {(
        [
          { key: 'ads', value: money.ads },
          { key: 'dynamic', value: money.dynamic },
          { key: 'supporters', value: money.supporters },
        ] as const
      ).map((row) => (
        <div key={row.key} className="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-heading">{t(`settings.monetization.${row.key}`)}</p>
            <p className="mt-0.5 text-xs text-muted">{t(`settings.monetization.${row.key}Desc`)}</p>
          </div>
          <SwitchToggle
            checked={row.value}
            onChange={(v) => {
              setMoney({ ...money, [row.key]: v })
              notify(t('settings.saved'))
            }}
          />
        </div>
      ))}

      <div className="rounded-xl border border-themed p-4">
        <label className="block text-sm font-medium text-heading" htmlFor="mn-cpm">
          {t('settings.monetization.cpmFloor')}
        </label>
        <div className="mt-3 flex items-center gap-3">
          <input
            id="mn-cpm"
            type="range"
            min={0}
            max={150}
            step={5}
            value={money.cpmFloor}
            onChange={(e) => setMoney({ ...money, cpmFloor: Number(e.target.value) })}
            className="h-1 min-w-0 flex-1 cursor-pointer"
          />
          <span className="w-24 shrink-0 text-right text-sm font-semibold text-heading">
            {formatCurrency(money.cpmFloor, lang)}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-themed p-4">
        <p className="text-xs text-muted">{t('settings.monetization.estimated')}</p>
        <p className="mt-1 text-title-sm font-bold text-success-600">
          {formatCurrency(totalSponsorRevenue(sponsors) / 12, lang)}
        </p>
      </div>
    </div>
  )

  const appearanceTab = (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-heading">{t('settings.appearance.dark')}</p>
          <p className="mt-0.5 text-xs text-muted">{t('settings.appearance.darkDesc')}</p>
        </div>
        <SwitchToggle
          checked={darkMode}
          onChange={(v) => {
            setDarkMode(v)
            notify(t('settings.saved'))
          }}
        />
      </div>

      <div className="rounded-xl border border-themed p-4">
        <label className="block text-sm font-medium text-heading" htmlFor="ap-lang">
          {t('settings.appearance.language')}
        </label>
        <select
          id="ap-lang"
          value={i18n.language}
          onChange={(e) => i18n.changeLanguage(e.target.value)}
          className={`${control} mt-2`}
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.flag} {l.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-muted">{t('settings.appearance.languageHint')}</p>
      </div>

      <div className="rounded-xl border border-dashed border-themed p-4">
        <p className="text-sm font-medium text-heading">{t('settings.reset.title')}</p>
        <p className="mt-0.5 text-xs text-muted">{t('settings.reset.desc')}</p>
        <button
          type="button"
          onClick={() => {
            reset()
            notify(t('settings.reset.done'))
          }}
          className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="refresh-cw" size={15} />
          {t('settings.reset.action')}
        </button>
      </div>
    </div>
  )

  return (
    <div>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <div className="surface-card rounded-2xl border p-5">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: profileTab },
            { label: t('settings.tabs.show'), icon: 'radio', content: showTab },
            { label: t('settings.tabs.monetization'), icon: 'dollar', content: moneyTab },
            { label: t('settings.tabs.appearance'), icon: 'sparkles', content: appearanceTab },
          ]}
        />
      </div>
    </div>
  )
}
