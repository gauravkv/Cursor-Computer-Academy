// Checks a student's CSS by really rendering the page and reading the browser's computed styles.
// Rule: { msg, sel, prop, value }  ->  every element matching sel must have the computed value of prop equal to value.
// An optional `exists: true` rule only needs a matching element. `any: [v1, v2]` accepts several values.
export function checkCss(code, rules) {
  return new Promise((resolve) => {
    const f = document.createElement('iframe')
    f.setAttribute('sandbox', 'allow-same-origin') // no scripts run, only styles are applied
    f.style.cssText = 'position:fixed;left:-9999px;top:0;width:800px;height:600px;border:0;visibility:hidden'
    f.srcdoc = code
    f.onload = () => {
      try { run() } catch { f.remove(); resolve(rules.map((r) => ({ msg: r.msg, pass: false }))) }
    }
    const run = () => {
      const doc = f.contentDocument
      const win = f.contentWindow
      // Work out what the wanted value means for this element (em, %, named colours...) with a throw-away sibling.
      const want = (el, r) => (r.any || [r.value]).map((v) => {
        const probe = doc.createElement('div')
        ;(el.parentNode.nodeType === 1 ? el.parentNode : doc.body).appendChild(probe)
        if (r.prop !== 'fontSize') probe.style.fontSize = win.getComputedStyle(el).fontSize
        probe.style.borderStyle = 'solid'; probe.style.outlineStyle = 'solid' // widths read as 0 without a style
        if (/Style$/.test(r.prop)) { probe.style.borderStyle = ''; probe.style.outlineStyle = '' }
        probe.style[r.prop] = v
        const out = win.getComputedStyle(probe)[r.prop]
        probe.remove()
        return out
      })
      const out = rules.map((r) => {
        const els = [...doc.querySelectorAll(r.sel)]
        if (!els.length) return { msg: r.msg, pass: false }
        if (r.exists) return { msg: r.msg, pass: true }
        return { msg: r.msg, pass: els.every((e) => want(e, r).includes(win.getComputedStyle(e)[r.prop])) }
      })
      f.remove()
      resolve(out)
    }
    document.body.appendChild(f)
  })
}
