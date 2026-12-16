// Runs student JavaScript in a Web Worker (so an endless loop can be stopped) and captures what it prints.
const WORKER = `
const lines = []
const fmt = (v) => { if (typeof v === 'string') return v; try { if (typeof v === 'object' && v !== null) return JSON.stringify(v); } catch (e) {} return String(v) }
const log = (...a) => lines.push(a.map(fmt).join(' '))
self.console = { log, info: log, warn: log, error: log }
self.onmessage = async (e) => {
  try { await (0, eval)(e.data); setTimeout(() => postMessage({ lines }), 50) }
  catch (err) { postMessage({ lines, error: String(err && err.message || err) }) }
}`

export function runJs(code, ms = 2500) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }))
    const w = new Worker(url)
    const done = (r) => { clearTimeout(t); w.terminate(); URL.revokeObjectURL(url); resolve(r) }
    const t = setTimeout(() => done({ lines: [], error: 'Your code ran for too long. Is there a loop that never ends?' }), ms)
    w.onmessage = (e) => done(e.data)
    w.onerror = (e) => done({ lines: [], error: e.message || 'Something went wrong in your code.' })
    w.postMessage(code)
  })
}

/** Student output must match the solution's output line by line. Returns a message, or null when it matches. */
export function compareOut(got, want) {
  if (got.length !== want.length) return `Your code printed ${got.length} line${got.length === 1 ? '' : 's'}, but it should print ${want.length}.`
  const i = want.findIndex((l, k) => l.trim() !== got[k].trim())
  return i < 0 ? null : `Line ${i + 1} is different. It should be "${want[i]}" but yours is "${got[i]}".`
}
