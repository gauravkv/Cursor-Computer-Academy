import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { getSubject } from '../subjects.js'
import CodeBlock from '../components/CodeBlock.jsx'
import SubjectHeader from '../components/SubjectHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import ListSidebar from '../components/ListSidebar.jsx'
import PrevNext from '../components/PrevNext.jsx'
import { useVisited } from '../components/useVisited.js'
import MatchBar from '../components/MatchBar.jsx'
import { highlightHtml, wordsFrom } from '../components/Highlight.jsx'
import { CloseIcon, ListIcon } from '../components/icons.jsx'
import { usePageMeta, subjectStats } from '../usePageMeta.js'
import { META } from '../seoText.js'

const JsChallengePanel = lazy(() => import('../components/JsChallengePanel.jsx'))
const HtmlChallengePanel = lazy(() => import('../components/HtmlChallengePanel.jsx'))
const ChallengePanel = lazy(() => import('../components/ChallengePanel.jsx')) // loads the SQL engine only when a challenge opens

// Give every <h2> an id (for "On this page") and collect them.
function prepare(topic, words) {
  const headings = []
  let n = 0, codes = 0
  const segments = topic.segments.map((seg) => {
    if (seg.t === 'code') { codes++; return seg }
    const v = seg.v.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (_, attrs, inner) => {
      const id = `sec-${n++}`
      headings.push({ id, text: inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() })
      return `<h2${attrs} id="${id}">${inner}</h2>`
    })
    return { ...seg, v: highlightHtml(v, words) }
  })
  return { segments, headings, codes }
}

function OnThisPage({ headings }) {
  const [active, setActive] = useState(headings[0]?.id)
  useEffect(() => {
    setActive(headings[0]?.id)
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean)
    if (!els.length) return
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting); if (v.length) setActive(v[0].target.id) }, { rootMargin: '-90px 0px -65% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [headings])
  if (!headings.length) return null
  return (
    <div className="card p-4">
      <div className="mb-3 font-bold text-ink">On This Page</div>
      <ul className="relative space-y-0.5 border-l border-line">
        {headings.map((h) => (
          <li key={h.id}>
            <button type="button" onClick={() => document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className={`-ml-px block w-full border-l-2 py-1.5 pl-3 text-left text-sm transition ${active === h.id ? 'border-gold-500 font-semibold text-brand-700' : 'border-transparent text-slate-600 hover:text-brand-600'}`}>{h.text}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Theory({ challenge = false }) {
  const { slug, topicId } = useParams()
  const s = getSubject(slug)
  const [drawer, setDrawer] = useState(false)
  const [visited, mark] = useVisited(slug)
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const words = useMemo(() => wordsFrom(q), [q])
  const topics = s?.theory.topics ?? []
  const idx = topicId ? topics.findIndex((t) => t.id === topicId) : 0
  const topic = topics[idx]
  const data = useMemo(() => (topic ? prepare(topic, words) : null), [topic, words])
  // jump to the first match when arriving from search
  useEffect(() => {
    if (!words.length) return
    const t = setTimeout(() => document.querySelector('article mark.search-hit')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150)
    return () => clearTimeout(t)
  }, [topic, words])
  useEffect(() => { if (topic) mark(topic.id) }, [topic, mark])
  usePageMeta(!s ? META.home() : topicId && topic ? META.topic(subjectStats(s), topic) : META.subjectNotes(subjectStats(s)))
  if (!s) return <Navigate to="/" replace />
  if (!topic) return <Navigate to={`/${slug}/theory`} replace />
  const ch = s.challenges?.items[topic.id]
  if (challenge && !ch) return <Navigate to={`/${slug}/theory/${topic.id}`} replace />
  const topicUrl = `/${slug}/theory/${topic.id}`

  const link = (t) => ({ to: `/${slug}/theory/${t.id}`, label: t.label.trim() })
  const items = topics.map((t) => {
    const url = `/${slug}/theory/${t.id}`
    const has = !!s.challenges?.items[t.id]
    const on = t.id === topic.id
    return { key: t.id, group: t.group, label: t.label.trim(), to: url, active: on, visited: visited.includes(t.id),
      sub: has ? [{ label: 'Lesson', to: url, active: on && !challenge }, { label: 'Challenge', to: `${url}/challenge`, active: on && challenge, challenge: true }] : undefined }
  })
  const done = Math.round((visited.filter((v) => topics.some((t) => t.id === v)).length / topics.length) * 100)

  return (
    <>
      <SubjectHeader subject={s} />
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="flex items-center justify-between">
          <Breadcrumbs items={[{ label: s.name, to: `/${slug}` }, { label: 'Theory', to: `/${slug}/theory` }, challenge ? { label: topic.label.trim(), to: topicUrl } : { label: topic.label.trim() }, ...(challenge ? [{ label: 'Challenge' }] : [])]} />
          <button type="button" onClick={() => setDrawer(true)} className="btn btn-secondary btn-sm lg:hidden"><ListIcon size={16} />Topics</button>
        </div>
        <div className="grid items-start gap-6 pb-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_260px]">
          {drawer && <div className="fixed inset-0 z-[1500] bg-ink/40 lg:hidden" onClick={() => setDrawer(false)} />}
          <aside className={`${drawer ? 'fixed inset-y-0 left-0 z-[1600] w-[300px] bg-white p-3 shadow-pop' : 'hidden'} lg:sticky lg:top-20 lg:z-0 lg:block lg:max-h-[calc(100vh-6rem)] lg:w-auto lg:bg-transparent lg:p-0 lg:shadow-none`}>
            {drawer && <button type="button" onClick={() => setDrawer(false)} aria-label="Close topics" className="btn-icon btn-sm mb-2 ml-auto lg:hidden"><CloseIcon /></button>}
            <div className={drawer ? 'max-h-[calc(100vh-5rem)] overflow-y-auto' : 'max-h-[inherit] overflow-y-auto'}>
              <ListSidebar title={`${s.name} Theory`} subtitle={`${topics.length} topics`} items={items} onNavigate={() => setDrawer(false)} />
            </div>
          </aside>

          {challenge ? (
            <article className="card min-w-0 p-5 sm:p-8">
              <Suspense fallback={<p className="text-sm text-muted">Loading the challenge…</p>}>
                {s.challenges.kind === 'html' || s.challenges.kind === 'css'
                  ? <HtmlChallengePanel key={topic.id} kind={s.challenges.kind} topicLabel={`Challenge: ${topic.label.trim()}`} challenge={ch} />
                  : s.challenges.kind === 'js'
                  ? <JsChallengePanel key={topic.id} topicLabel={`Challenge: ${topic.label.trim()}`} challenge={ch} />
                  : <ChallengePanel key={topic.id} topicLabel={`Challenge: ${topic.label.trim()}`} challenge={ch} db={s.challenges.db} />}
              </Suspense>
              <PrevNext prev={{ to: topicUrl, label: `Back to the ${topic.label.trim()} lesson` }} next={idx < topics.length - 1 ? link(topics[idx + 1]) : null} />
            </article>
          ) : (
          <article className="card min-w-0 p-5 sm:p-8">
            <MatchBar words={words} onClear={() => setParams({}, { replace: true })} />
            <div className="theory-content">
              {data.segments.map((seg, i) => seg.t === 'code'
                ? <CodeBlock key={topic.id + i} code={seg.code} lang={seg.lang} words={words} />
                : <div key={topic.id + i} dangerouslySetInnerHTML={{ __html: seg.v }} />)}
            </div>
            {ch && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-brand-50 px-5 py-4">
                <div><div className="font-semibold text-ink">Test yourself</div><div className="text-sm text-muted">{{ html: 'Write a little HTML for this topic and tick off each requirement.', css: 'Write a little CSS for this topic and tick off each requirement.', js: 'Write a little JavaScript for this topic and check what it prints.' }[s.challenges.kind] || 'Write a short query for this topic and check it on sample tables.'}</div></div>
                <Link to={`${topicUrl}/challenge`} className="btn btn-primary">Take the challenge</Link>
              </div>
            )}
            <PrevNext prev={idx > 0 ? link(topics[idx - 1]) : null} next={idx < topics.length - 1 ? link(topics[idx + 1]) : null} />
          </article>
          )}

          <aside className={`${challenge ? 'hidden' : 'hidden xl:block'} space-y-4 xl:sticky xl:top-20`}>
            <div className="card p-4">
              <div className="flex items-center justify-between"><span className="font-semibold text-ink">Your progress</span><span className="text-sm font-semibold text-brand-600">{done}% Complete</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${done}%` }} /></div>
              <p className="mt-2 text-xs text-muted">Topics you have opened, saved in this browser.</p>
            </div>
            <OnThisPage headings={data.headings} />
            <div className="card p-4 text-sm">
              <div className="mb-2 font-semibold text-ink">In this topic</div>
              <div className="flex justify-between py-1 text-slate-600"><span>Sections</span><span className="font-semibold text-ink">{data.headings.length}</span></div>
              <div className="flex justify-between py-1 text-slate-600"><span>Code examples</span><span className="font-semibold text-ink">{data.codes}</span></div>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}
