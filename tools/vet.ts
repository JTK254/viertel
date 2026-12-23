// Reads a landmark program without running it and says what does not belong there. It looks at the syntax tree and not at the text,
// so nothing can hide behind comments, strings or escapes. This is the first gate; the second is the locked process in landmark.ts.

/** The only things from outside the program that it may name, besides what it imports from the kit. */
const FINE = new Set([
  'Math',
  'Number',
  'String',
  'Boolean',
  'Array',
  'Object',
  'Map',
  'Set',
  'JSON',
  'Error',
  'RangeError',
  'TypeError',
  'NaN',
  'Infinity',
  'undefined',
  'isNaN',
  'isFinite',
  'parseFloat',
  'parseInt',
  'Float32Array',
  'Float64Array',
  'Int8Array',
  'Int16Array',
  'Int32Array',
  'Uint8Array',
  'Uint16Array',
  'Uint32Array',
  'console',
])
const NEVER = new Set([
  'constructor',
  '__proto__',
  '__defineGetter__',
  '__defineSetter__',
  '__lookupGetter__',
  '__lookupSetter__',
  'prepareStackTrace',
  'captureStackTrace',
  'require',
  'module',
  'exports',
  'eval',
  'arguments',
])
const TYPES = /^TS(TypeAnnotation|TypeParameter|TypeAlias|Interface)/,
  SOURCE = /^\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/kit\/[a-z]+\.ts$|^\.\/[a-z0-9-]+\.ts$/
type Node = { type: string; start: number; [k: string]: any }

export async function vet(src: string): Promise<string[]> {
  const { parseSync } = await import('vite'),
    { program, errors } = parseSync('landmark.ts', src, { lang: 'ts', sourceType: 'module' } as object) as unknown as {
      program: Node
      errors: { message: string }[]
    }
  if (errors.length) return [`cannot be read: ${errors[0].message}`]
  const out = new Map<string, string>(),
    bad = (n: Node, what: string, why: string) => {
      if (!out.has(what)) out.set(what, `line ${src.slice(0, n.start).split('\n').length}: ${what}; ${why}`)
    }
  const only = 'only kit files and files next to it are allowed',
    geometry = "a landmark only builds geometry and gives the same result every time (random numbers: random('seed') from kit/shapes.ts)"
  const walk = (n: Node, parent?: Node, key?: string) => {
    if (TYPES.test(n.type)) return
    if (/^TS(Enum|Module|ImportEquals|ExportAssignment|ParameterProperty|NamespaceExport)/.test(n.type))
      bad(n, 'uses enum, namespace or another form that needs a compiler', 'Node runs this file directly and only drops the types')
    if (n.source && /^(Import|Export)/.test(n.type) && n.importKind !== 'type' && !SOURCE.test(String(n.source.value)))
      bad(n, `imports "${n.source.value}"`, only)
    if (n.type === 'ImportExpression' || (n.type === 'MetaProperty' && n.meta.name === 'import'))
      bad(n, 'uses "import" inside the program', only)
    if (
      n.type === 'MemberExpression' &&
      n.object.name === 'Math' &&
      (n.computed ? n.property.type !== 'Identifier' && n.property.value === 'random' : n.property.name === 'random')
    )
      bad(n, 'uses "Math.random"', geometry)
    const text =
      n.type === 'Identifier' || n.type === 'PrivateIdentifier'
        ? n.name
        : n.type === 'Literal'
          ? n.value
          : n.type === 'TemplateElement'
            ? n.value.cooked
            : undefined
    if (typeof text === 'string' && NEVER.has(text)) bad(n, `uses "${text}"`, geometry)
    // a name after a dot or before a colon is only a label; everywhere else it reaches for the thing itself
    const label =
      parent &&
      !parent.computed &&
      ((parent.type === 'MemberExpression' && key === 'property') ||
        (((parent.type === 'Property' && !parent.shorthand) || /^(Method|Property)Definition$/.test(parent.type)) && key === 'key'))
    if (n.type === 'Identifier' && !label && n.name in globalThis && !FINE.has(n.name)) bad(n, `uses "${n.name}"`, geometry)
    for (const k in n) {
      const v = n[k]
      if (Array.isArray(v)) {
        for (const q of v) if (q && typeof q.type === 'string') walk(q, n, k)
      } else if (v && typeof v === 'object' && typeof v.type === 'string') walk(v, n, k)
    }
  }
  walk(program)
  return [...out.values()]
}
