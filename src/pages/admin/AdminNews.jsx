import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AdminPageShell } from '../../components/admin/AdminPageShell.jsx'
import { PageCoverModal } from '../../components/admin/PageCoverModal.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx'
import { useContentEditorConcurrencyConflict } from '../../hooks/useContentEditorConcurrencyConflict.jsx'
import { useNewsList } from '../../hooks/useNewsList.js'
import { deleteNews } from '../../services/newsService.js'
import {
  fetchSitePageBanner,
  updateSitePageBanner,
} from '../../services/sitePageBannerService.js'
import { formatDate } from '../../utils/formatDate.js'
import { resolveMediaUrl } from '../../utils/imageUrl.js'
import {
  DEFAULT_NEWS_PAGE_HERO,
  mergePageHeroCover,
} from '../../data/pageHeroCoverContent.js'
import { isApiConfigured } from '../../utils/apiConfig.js'
import { ROUTES } from '../../utils/constants.js'
import { inputClass, labelClass } from '../../components/ui/formStyles.js'
import { AdminNewsStories } from './AdminNewsStories.jsx'

const ACTION_BTN_NEUTRAL =
  'inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50'
const ACTION_BTN_ACCENT =
  'inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 px-3 text-sm font-semibold text-violet-800 shadow-sm transition hover:bg-violet-100'
const ACTION_BTN_PRIMARY =
  'inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800'

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function startOfDayMs(isoDateStr) {
  if (!isoDateStr || !String(isoDateStr).trim()) return null
  const d = new Date(`${isoDateStr.trim()}T00:00:00`)
  const t = d.getTime()
  return Number.isNaN(t) ? null : t
}

function endOfDayMs(isoDateStr) {
  if (!isoDateStr || !String(isoDateStr).trim()) return null
  const d = new Date(`${isoDateStr.trim()}T23:59:59.999`)
  const t = d.getTime()
  return Number.isNaN(t) ? null : t
}

function AdminNewsRowThumb({ imageUrl, size = 'md' }) {
  const resolved = imageUrl ? resolveMediaUrl(imageUrl) : ''
  const src = resolved && resolved.trim() ? resolved : null
  const dim = size === 'sm' ? 'h-10 w-10' : 'h-11 w-11'
  if (!src) {
    return (
      <div
        className={`${dim} shrink-0 rounded-lg bg-slate-50 ring-1 ring-inset ring-slate-200/80`}
        aria-hidden
      />
    )
  }
  return (
    <img
      src={src}
      alt=""
      className={`${dim} shrink-0 rounded-lg object-cover ring-1 ring-inset ring-slate-200/80`}
      loading="lazy"
      decoding="async"
    />
  )
}

export function AdminNews() {
  const { items, loading, error, refetch } = useNewsList({ admin: true })
  const location = useLocation()
  const navigate = useNavigate()
  const [flash, setFlash] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [bannerOpen, setBannerOpen] = useState(false)
  const [bannerSaving, setBannerSaving] = useState(false)
  const [bannerDraft, setBannerDraft] = useState(DEFAULT_NEWS_PAGE_HERO)
  const [bannerUpdatedAt, setBannerUpdatedAt] = useState(null)

  const loadBannerFromServer = useCallback(async () => {
    const content = await fetchSitePageBanner('news')
    setBannerDraft(mergePageHeroCover(DEFAULT_NEWS_PAGE_HERO, content))
    setBannerUpdatedAt(content?.updatedAt || null)
  }, [])

  const persistBanner = useCallback(
    async ({ forceOverwrite = false } = {}) => {
      const saved = await updateSitePageBanner('news', {
        ...bannerDraft,
        expectedUpdatedAt: bannerUpdatedAt,
        forceOverwrite,
      })
      setBannerDraft(mergePageHeroCover(DEFAULT_NEWS_PAGE_HERO, saved))
      setBannerUpdatedAt(saved?.updatedAt || null)
      setBannerOpen(false)
      setFlash('Se actualizó la portada de Noticias.')
    },
    [bannerDraft, bannerUpdatedAt],
  )

  const { conflictDialog: bannerConflictDialog, handleConflict: handleBannerConflict } =
    useContentEditorConcurrencyConflict({
      reloadFromServer: loadBannerFromServer,
      persistContent: persistBanner,
      entityLabel: 'la portada de Noticias',
      onReloadSuccess: () => setFlash('Se cargó la última versión de la portada.'),
      onReloadError: (e) => setFlash(e.message || 'No se pudo recargar la portada.'),
      onForceSaveError: (e) => setFlash(e.message || 'No se pudo guardar la portada de Noticias.'),
    })

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Todas')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [sectionTab, setSectionTab] = useState('list')

  useEffect(() => {
    const msg = location.state?.flash
    if (typeof msg === 'string' && msg.trim()) {
      setFlash(msg.trim())
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.pathname, location.state?.flash, navigate])

  useEffect(() => {
    let cancelled = false
    if (!isApiConfigured()) return () => {}
    fetchSitePageBanner('news')
      .then((content) => {
        if (cancelled) return
        setBannerDraft(mergePageHeroCover(DEFAULT_NEWS_PAGE_HERO, content))
        setBannerUpdatedAt(content?.updatedAt || null)
      })
      .catch(() => {
        if (!cancelled) {
          setBannerDraft(DEFAULT_NEWS_PAGE_HERO)
          setBannerUpdatedAt(null)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const categoryOptions = useMemo(() => {
    const set = new Set(items.map((n) => n.category || 'General'))
    return ['Todas', ...[...set].sort((a, b) => a.localeCompare(b))]
  }, [items])

  useEffect(() => {
    if (!categoryOptions.includes(categoryFilter)) {
      setCategoryFilter('Todas')
    }
  }, [categoryOptions, categoryFilter])

  const filtered = useMemo(() => {
    let list = [...items]
    const q = normalize(search.trim())
    if (q) {
      list = list.filter((n) =>
        normalize(`${n.title} ${n.summary || ''} ${n.body || ''}`).includes(q),
      )
    }
    if (categoryFilter !== 'Todas') {
      list = list.filter((n) => (n.category || 'General') === categoryFilter)
    }
    const fromMs = startOfDayMs(dateFrom)
    const toMs = endOfDayMs(dateTo)
    list = list.filter((n) => {
      const t = new Date(n.publishedAt).getTime()
      if (Number.isNaN(t)) return false
      if (fromMs != null && t < fromMs) return false
      if (toMs != null && t > toMs) return false
      return true
    })
    list.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    return list
  }, [items, search, categoryFilter, dateFrom, dateTo])

  const filtersActive =
    search.trim() !== '' ||
    categoryFilter !== 'Todas' ||
    dateFrom.trim() !== '' ||
    dateTo.trim() !== ''

  function clearFilters() {
    setSearch('')
    setCategoryFilter('Todas')
    setDateFrom('')
    setDateTo('')
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setDeleteError('')
    setDeletingId(deleteTarget.id)
    try {
      await deleteNews(deleteTarget.id)
      await refetch()
      setDeleteTarget(null)
    } catch (e) {
      setDeleteError(e.message || 'No se pudo eliminar la noticia.')
    } finally {
      setDeletingId(null)
    }
  }

  async function handleSaveBanner() {
    if (!isApiConfigured()) {
      setFlash('No hay conexión disponible con el backend.')
      return
    }
    setBannerSaving(true)
    try {
      await persistBanner()
    } catch (e) {
      if (handleBannerConflict(e)) return
      setFlash(e.message || 'No se pudo guardar la portada de Noticias.')
    } finally {
      setBannerSaving(false)
    }
  }

  const deleteLoading =
    deleteTarget != null && deletingId != null && deletingId === deleteTarget.id

  return (
    <>
      {bannerConflictDialog}
      <PageCoverModal
        open={bannerOpen}
        title="Portada de Noticias"
        description="Imagen, overlay, textos, buscador y botones del header público del listado de noticias."
        draft={bannerDraft}
        onFieldChange={(key, value) =>
          setBannerDraft((prev) => ({ ...prev, [key]: value }))
        }
        onClose={() => setBannerOpen(false)}
        onSave={handleSaveBanner}
        saving={bannerSaving}
        disabled={!isApiConfigured()}
        imageHelpText="Subí la imagen principal del listado de noticias o importala por URL."
        previewTitleClassName="news-editorial-masthead"
      />
      <ConfirmDialog
        open={deleteTarget != null}
        onClose={() => {
          if (!deleteLoading) setDeleteTarget(null)
        }}
        title="¿Eliminar esta noticia?"
        description={
          deleteTarget ? (
            <>
              Vas a eliminar{' '}
              <span className="font-semibold text-slate-800">
                «{deleteTarget.title}»
              </span>
              . Se borrará la noticia en el servidor, las filas de galería en la base de
              datos y las imágenes alojadas en Cloudinary cuando correspondan. Esta acción
              no se puede deshacer.
            </>
          ) : null
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        variant="danger"
      />

      <AdminPageShell
        showBackLink={false}
        eyebrow=""
        title="Noticias"
        subtitle="Clic en una fila para editar. El listado scrollea adentro de la tabla."
        variant="plain"
        fillViewport
        actions={
          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto">
            <div className="flex shrink-0 rounded-full border border-slate-200 bg-white p-1 text-xs font-semibold">
              <button
                type="button"
                className={`h-9 rounded-full px-3 ${
                  sectionTab === 'list' ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
                onClick={() => setSectionTab('list')}
              >
                Listado
              </button>
              <button
                type="button"
                className={`h-9 rounded-full px-3 ${
                  sectionTab === 'stories' ? 'bg-slate-900 text-white' : 'text-slate-600'
                }`}
                onClick={() => setSectionTab('stories')}
              >
                Historias
              </button>
            </div>
            {sectionTab === 'list' ? (
              <>
                <button type="button" onClick={() => setBannerOpen(true)} className={ACTION_BTN_NEUTRAL}>
                  Portada
                </button>
                <Link to={ROUTES.adminNewsStats} className={ACTION_BTN_ACCENT}>
                  Estadísticas
                </Link>
                <Link to={ROUTES.adminNewsCreate} className={ACTION_BTN_PRIMARY}>
                  Nueva noticia
                </Link>
              </>
            ) : null}
          </div>
        }
      >
        {!isApiConfigured() ? (
          <div
            className="mb-2 shrink-0 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            role="status"
          >
            No se detectó conexión con el backend para administrar noticias.
          </div>
        ) : null}

        {flash ? (
          <div
            className="mb-2 flex shrink-0 items-center justify-between gap-3 rounded-2xl border border-emerald-200/90 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            role="status"
          >
            <p className="font-medium">{flash}</p>
            <button
              type="button"
              onClick={() => setFlash('')}
              className="shrink-0 text-xs font-semibold text-emerald-800 underline-offset-2 hover:underline"
            >
              Cerrar
            </button>
          </div>
        ) : null}

        {sectionTab === 'stories' ? (
          <AdminNewsStories />
        ) : loading ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="space-y-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div
            className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 shadow-sm"
            role="alert"
          >
            {error}
          </div>
        ) : items.length === 0 ? (
          <div className="flex min-h-0 flex-1 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center">
            <div>
              <p className="text-base font-semibold text-slate-900">Todavía no hay noticias cargadas</p>
              <p className="mt-1 text-sm text-slate-500">
                Creá la primera para que aparezca en el portal y en este panel.
              </p>
              <Link to={ROUTES.adminNewsCreate} className={`${ACTION_BTN_PRIMARY} mt-5`}>
                Nueva noticia
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <div className="shrink-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
                <label className={`${labelClass} sm:col-span-5`} htmlFor="news-search">
                  Buscar
                  <input
                    id="news-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Título, resumen o cuerpo…"
                    className={inputClass}
                    autoComplete="off"
                  />
                </label>
                <label className={`${labelClass} sm:col-span-3`}>
                  Categoría
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="news-select-minimal"
                  >
                    {categoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={`${labelClass} sm:col-span-2`}>
                  Desde
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className={`${labelClass} sm:col-span-2`}>
                  Hasta
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <p className="tabular-nums">
                  {filtersActive ? (
                    <>
                      <span className="font-semibold text-slate-900">{filtered.length}</span> de{' '}
                      <span className="font-semibold text-slate-900">{items.length}</span> noticias coinciden con
                      los filtros.
                    </>
                  ) : (
                    <>
                      <span className="font-semibold text-slate-900">{items.length}</span> noticias publicadas en
                      total.
                    </>
                  )}
                </p>
                {filtersActive ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    Limpiar filtros
                  </button>
                ) : null}
              </div>
            </div>

            {deleteError ? (
              <p className="shrink-0 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                {deleteError}
              </p>
            ) : null}

            {filtered.length === 0 ? (
              <div className="flex min-h-0 flex-1 items-center justify-center rounded-2xl border border-dashed border-amber-200/90 bg-amber-50/50 px-6 text-center">
                <div>
                  <p className="text-base font-semibold text-slate-900">Nada coincide con los filtros</p>
                  <p className="mt-1 text-sm text-slate-500">Probá otra búsqueda o limpiá los filtros.</p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Limpiar filtros
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <div className="min-h-0 flex-1 overflow-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-sm">
                    <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wide text-slate-500">
                      <th className="w-14 px-4 py-3" scope="col">
                        <span className="sr-only">Portada</span>
                      </th>
                      <th className="min-w-0 px-3 py-3">Título</th>
                      <th className="w-40 px-4 py-3">Categoría</th>
                      <th className="w-36 whitespace-nowrap px-4 py-3">Fecha</th>
                      <th className="w-24 whitespace-nowrap px-4 py-3 text-right">Vistas</th>
                      <th className="w-28 px-4 py-3 text-right">
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((n) => (
                      <tr
                        key={n.id}
                        tabIndex={0}
                        className="cursor-pointer border-b border-slate-100 transition-colors last:border-0 hover:bg-sky-50/70 focus:bg-sky-50 focus:outline-none"
                        onClick={() => navigate(ROUTES.adminNewsEdit(n.id))}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            navigate(ROUTES.adminNewsEdit(n.id))
                          }
                        }}
                      >
                        <td className="px-4 py-3 align-middle">
                          <AdminNewsRowThumb imageUrl={n.imageUrl} />
                        </td>
                        <td className="min-w-0 px-3 py-3 align-middle">
                          <p className="line-clamp-2 font-semibold text-slate-900">{n.title}</p>
                        </td>
                        <td className="px-4 py-3 align-middle">
                          <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-900 ring-1 ring-sky-100">
                            {n.category || 'General'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-middle tabular-nums text-slate-600">
                          {formatDate(n.publishedAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-middle text-right tabular-nums text-slate-700">
                          {Number(n?.stats?.views || 0)}
                        </td>
                        <td className="px-4 py-3 text-right align-middle">
                          <Button
                            type="button"
                            variant="danger"
                            className="px-3! py-1.5! text-xs!"
                            disabled={deletingId === n.id}
                            onClick={(event) => {
                              event.stopPropagation()
                              setDeleteTarget({
                                id: n.id,
                                title: n.title?.trim() || 'Sin título',
                              })
                            }}
                          >
                            {deletingId === n.id ? '…' : 'Eliminar'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
            )}
          </div>
        )}
      </AdminPageShell>
    </>
  )
}
