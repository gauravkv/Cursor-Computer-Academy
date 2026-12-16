import { useEffect, useState } from 'react'
import CodeBlock from './CodeBlock.jsx'
import { runJs, compareOut } from '../jsEngine.js'

/** JavaScript challenge: the student's printed output must match the solution's, and optional rules must hold. */
export default function JsChallengePanel({ topicLabel, challenge }) {
  const [tab, setTab] = useState('code')
  const [code, setCode] = useState(challenge.starter || '')
  const [want, setWant] = useState(null)
  const [state, setState] = useState(null) // { busy } | { got, problem, notes }

  useEffect(() => { // the expected output comes from really running the solution
    let off = false
    runJs(challenge.solution).then((r) => { if (!off) setWant(r) })
    return () => { off = true }
  }, [challenge])

  const check = async () => {
    setState({ busy: true })
    const got = await runJs(code)
    const notes = (challenge.needs || []).map((n) => ({ msg: n.msg, pass: new RegExp(n.re).test(code) }))
    const problem = got.error ? got.error : want ? compareOut(got.lines, want.lines) : 'Still loading the checker, try again.'
    setState({ got, problem, notes })
  }
  const failedNote = state?.notes?.find((n) => !n.pass)
  const ok = state?.got && !state.problem && !failedNote
  const hint = want && !want.error ? `Your code should print ${want.lines.length} line${want.lines.length === 1 ? '' : 's'}.` : ''

  return (
    <div>
      <p className="eyebrow">Code challenge</p>
      <h1 className="page-title mt-2 !text-3xl">{topicLabel}</h1>
      <p className="page-lead">Write the JavaScript the instructions ask for. Press Check code to run it and compare what it prints.</p>

      <section className="card mt-6 p-5" aria-label="Instructions">
        <h2 className="section-title !text-base">Instructions</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-[15px] text-slate-700 [&_code]:rounded [&_code]:bg-brand-50 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] [&_code]:text-brand-700">
          {challenge.steps.map((s, i) => <li key={i} dangerouslySetInnerHTML={{ __html: s }} />)}
        </ol>
        {hint && <p className="mt-3 text-sm font-semibold text-ink">{hint}</p>}
        {challenge.expected && <p className="mt-1 text-sm text-slate-700">Expected output: <code className="rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[13px] text-brand-700">{challenge.expected}</code></p>}
      </section>

      <section className="mt-5 overflow-hidden rounded-xl border border-[#1b2a44] bg-[#0f1b2e]" aria-label="Editor">
        <div className="flex items-center gap-1 border-b border-white/10 px-3 py-2">
          {[['code', 'Code'], ['solution', 'Solution']].map(([k, l]) => (
            <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${tab === k ? 'bg-white/10 text-white' : 'text-[#9db0cc] hover:text-white'}`}>{l}</button>
          ))}
          {tab === 'code' && <button type="button" onClick={check} disabled={!code.trim() || state?.busy} className="btn btn-sm btn-primary ml-auto">{state?.busy ? 'Running…' : 'Check code'}</button>}
        </div>
        {tab === 'code' ? (
          <textarea value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={9} aria-label="JavaScript editor"
            onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); if (code.trim()) check() } }}
            className="block w-full resize-y bg-transparent px-4 py-3 font-mono text-[13px] leading-[1.75] text-[#e6edf8] outline-none sm:text-sm" />
        ) : (
          <div className="p-3"><CodeBlock code={challenge.solution} lang="JavaScript" /><p className="px-1 pb-1 text-xs text-[#9db0cc]">Other correct code is accepted too: we compare what it prints, not how you wrote it.</p></div>
        )}
      </section>

      <section className="card mt-5 overflow-hidden" aria-label="Result" aria-live="polite">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="section-title !text-base">Result</h2>
          {ok && <span className="rounded-md bg-green-100 px-2.5 py-1 text-sm font-semibold text-green-700">Correct</span>}
          {state?.got && !ok && <span className="rounded-md bg-red-50 px-2.5 py-1 text-sm font-semibold text-red-700">Not yet</span>}
        </div>
        {!state && <p className="px-4 py-4 text-sm text-muted">Press <b className="text-ink">Check code</b> to see what your code prints.</p>}
        {state?.busy && <p className="px-4 py-4 text-sm text-muted">Running your code…</p>}
        {state?.got && (
          <>
            {state.problem && <p className="border-b border-line bg-red-50 px-4 py-3 text-sm text-red-700">{state.problem} Try again, or open the Solution tab.</p>}
            {!state.problem && failedNote && <p className="border-b border-line bg-red-50 px-4 py-3 text-sm text-red-700">The output is right, but the challenge also asks you to: {failedNote.msg}</p>}
            {ok && <p className="border-b border-line bg-green-50 px-4 py-3 text-sm text-green-700">Well done. Your code prints exactly what the challenge asks for.</p>}
            <div className="px-4 pt-3 text-xs font-semibold uppercase tracking-wider text-muted">Your output</div>
            <pre className="m-4 mt-2 max-h-64 overflow-auto rounded-lg border border-line bg-slate-50 p-3 font-mono text-sm text-ink">{state.got.lines.length ? state.got.lines.join('\n') : '(nothing printed)'}</pre>
          </>
        )}
      </section>
    </div>
  )
}
