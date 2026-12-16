import { useMemo, useState } from 'react'
import CodeBlock from './CodeBlock.jsx'
import { checkHtml } from '../htmlEngine.js'
import { checkCss } from '../cssEngine.js'

/** HTML code challenge: edit the starter code, see it live, and tick off each requirement. */
export default function HtmlChallengePanel({ topicLabel, challenge, kind = 'html' }) {
  const [tab, setTab] = useState('code')
  const [code, setCode] = useState(challenge.starter || '')
  const [results, setResults] = useState(null)
  const [shown, setShown] = useState(code) // preview refreshes when the student checks

  const check = async () => { setShown(code); setResults(kind === 'css' ? await checkCss(code, challenge.checks) : checkHtml(code, challenge.checks)) }
  const done = results ? results.filter((r) => r.pass).length : 0
  const ok = results && done === results.length
  const srcDoc = useMemo(() => shown, [shown])

  return (
    <div>
      <p className="eyebrow">Code challenge</p>
      <h1 className="page-title mt-2 !text-3xl">{topicLabel}</h1>
      <p className="page-lead">{kind === 'css' ? 'Write the CSS the instructions ask for. Press Check code to see your page and tick off each requirement.' : 'Edit the code to do what the instructions ask. Press Check code to see your page and tick off each requirement.'}</p>

      <section className="card mt-6 p-5" aria-label="Instructions">
        <h2 className="section-title !text-base">Instructions</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-[15px] text-slate-700 [&_code]:rounded [&_code]:bg-brand-50 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] [&_code]:text-brand-700">
          {challenge.steps.map((s, i) => <li key={i} dangerouslySetInnerHTML={{ __html: s }} />)}
        </ol>
      </section>

      <section className="mt-5 overflow-hidden rounded-xl border border-[#1b2a44] bg-[#0f1b2e]" aria-label="Editor">
        <div className="flex items-center gap-1 border-b border-white/10 px-3 py-2">
          {[['code', 'Code'], ['solution', 'Solution']].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${tab === k ? 'bg-white/10 text-white' : 'text-[#9db0cc] hover:text-white'}`}>{l}</button>
          ))}
          {tab === 'code' && <button type="button" onClick={check} disabled={!code.trim()} className="btn btn-sm btn-primary ml-auto">Check code</button>}
        </div>
        {tab === 'code' ? (
          <textarea value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={9} aria-label={kind === 'css' ? 'CSS editor' : 'HTML editor'}
            onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); if (code.trim()) check() } }}
            className="block w-full resize-y bg-transparent px-4 py-3 font-mono text-[13px] leading-[1.75] text-[#e6edf8] outline-none sm:text-sm" />
        ) : (
          <div className="p-3"><CodeBlock code={challenge.solution} lang={kind === 'css' ? 'HTML' : 'HTML'} /><p className="px-1 pb-1 text-xs text-[#9db0cc]">Other correct pages are accepted too: we check what the page contains and how it looks, not the exact wording.</p></div>
        )}
      </section>

      <section className="card mt-5 overflow-hidden" aria-label="Result" aria-live="polite">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="section-title !text-base">Result</h2>
          {ok && <span className="rounded-md bg-green-100 px-2.5 py-1 text-sm font-semibold text-green-700">Correct</span>}
          {results && !ok && <span className="rounded-md bg-red-50 px-2.5 py-1 text-sm font-semibold text-red-700">{done} of {results.length} done</span>}
        </div>
        {!results && <p className="px-4 py-4 text-sm text-muted">Press <b className="text-ink">Check code</b> to see your page and the checklist here.</p>}
        {results && (
          <>
            <ul className="divide-y divide-line">
              {results.map((r, i) => (
                <li key={i} className="flex items-start gap-3 px-4 py-2.5 text-sm">
                  <span aria-hidden className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-bold ${r.pass ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-700'}`}>{r.pass ? '✓' : '✗'}</span>
                  <span className={r.pass ? 'text-slate-700' : 'text-ink'}>{r.msg}<span className="sr-only">{r.pass ? ' (done)' : ' (not done yet)'}</span></span>
                </li>
              ))}
            </ul>
            {ok && <p className="border-t border-line bg-green-50 px-4 py-3 text-sm text-green-700">Well done. Your page does everything the challenge asks for.</p>}
            <div className="border-t border-line">
              <div className="px-4 pt-3 text-xs font-semibold uppercase tracking-wider text-muted">Your page</div>
              <iframe title="Your page" sandbox="allow-scripts" srcDoc={srcDoc} className="m-4 mt-2 h-64 w-[calc(100%-2rem)] rounded-lg border border-line bg-white" />
            </div>
          </>
        )}
      </section>
    </div>
  )
}
