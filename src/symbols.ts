// LaTeX-like command → Unicode symbol map.
// Names are the part after the leading backslash.

// Per-character superscript map. Covers what Unicode actually provides — gaps
// (e.g. there is no superscript 'q') are left out and fall back to the source
// character at conversion time.
export const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ',
  i: 'ⁱ', j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ',
  r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ',
  A: 'ᴬ', B: 'ᴮ', D: 'ᴰ', E: 'ᴱ', G: 'ᴳ', H: 'ᴴ', I: 'ᴵ', J: 'ᴶ',
  K: 'ᴷ', L: 'ᴸ', M: 'ᴹ', N: 'ᴺ', O: 'ᴼ', P: 'ᴾ', R: 'ᴿ', T: 'ᵀ',
  U: 'ᵁ', V: 'ⱽ', W: 'ᵂ',

  
};

// Per-character subscript map. Unicode subscripts are sparser than
// superscripts, especially for letters.
export const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ',
  n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ',
};

function mapString(input: string, table: Record<string, string>): string {
  let out = '';
  for (const ch of input) {
    out += table[ch] ?? ch;
  }
  return out;
}

export function toSuperscript(text: string): string {
  return mapString(text, SUPERSCRIPT_MAP);
}

export function toSubscript(text: string): string {
  return mapString(text, SUBSCRIPT_MAP);
}

export const SYMBOLS: Record<string, string> = {
  // Lowercase Greek
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ϵ',
  zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', omicron: 'ο', pi: 'π', varpi: 'ϖ',
  rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ',
  phi: 'φ', varphi: 'ϕ', chi: 'χ', psi: 'ψ', omega: 'ω',

  // Uppercase Greek
  Alpha: 'Α', Beta: 'Β', Gamma: 'Γ', Delta: 'Δ', Epsilon: 'Ε', Zeta: 'Ζ',
  Eta: 'Η', Theta: 'Θ', Iota: 'Ι', Kappa: 'Κ', Lambda: 'Λ', Mu: 'Μ', Nu: 'Ν',
  Xi: 'Ξ', Omicron: 'Ο', Pi: 'Π', Rho: 'Ρ', Sigma: 'Σ', Tau: 'Τ', Upsilon: 'Υ',
  Phi: 'Φ', Chi: 'Χ', Psi: 'Ψ', Omega: 'Ω',

  // Logic / quantifiers
  forall: '∀', exists: '∃', nexists: '∄', neg: '¬', lnot: '¬',
  land: '∧', wedge: '∧', lor: '∨', vee: '∨', oplus: '⊕', otimes: '⊗',
  top: '⊤', bot: '⊥', vdash: '⊢', dashv: '⊣', models: '⊨', vDash: '⊨',
  therefore: '∴', because: '∵', QED: '∎', qed: '∎',

  // Set theory
  emptyset: '∅', varnothing: '∅', in: '∈', notin: '∉', ni: '∋',
  subset: '⊂', supset: '⊃', subseteq: '⊆', supseteq: '⊇',
  nsubseteq: '⊈', nsupseteq: '⊉', cup: '∪', cap: '∩',
  setminus: '∖', complement: '∁', powerset: '℘',
  N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ', P: 'ℙ', H: 'ℍ',

  // Relations
  leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠',
  equiv: '≡', nequiv: '≢', approx: '≈', cong: '≅', sim: '∼', simeq: '≃',
  propto: '∝', ll: '≪', gg: '≫', prec: '≺', succ: '≻',
  preceq: '⪯', succeq: '⪰', doteq: '≐',

  // Arrows
  to: '→', rightarrow: '→', leftarrow: '←', gets: '←',
  leftrightarrow: '↔', mapsto: '↦', longmapsto: '⟼',
  Rightarrow: '⇒', implies: '⇒', Leftarrow: '⇐',
  Leftrightarrow: '⇔', iff: '⇔',
  uparrow: '↑', downarrow: '↓', updownarrow: '↕',
  Uparrow: '⇑', Downarrow: '⇓', Updownarrow: '⇕',
  hookrightarrow: '↪', hookleftarrow: '↩',
  rightharpoonup: '⇀', leftharpoonup: '↼',
  longrightarrow: '⟶', longleftarrow: '⟵', longleftrightarrow: '⟷',
  Longrightarrow: '⟹', Longleftarrow: '⟸', Longleftrightarrow: '⟺',

  // Operators
  pm: '±', mp: '∓', times: '×', div: '÷', cdot: '·', ast: '∗', star: '⋆',
  circ: '∘', bullet: '•', oslash: '⊘', odot: '⊙',
  sqrt: '√', cbrt: '∛', fourthroot: '∜',
  partial: '∂', nabla: '∇', infty: '∞', infinity: '∞',
  sum: '∑', prod: '∏', coprod: '∐', int: '∫', iint: '∬', iiint: '∭',
  oint: '∮', oiint: '∯', oiiint: '∰',
  bigcup: '⋃', bigcap: '⋂', bigvee: '⋁', bigwedge: '⋀',
  bigoplus: '⨁', bigotimes: '⨂', bigodot: '⨀',
  prime: '′', dprime: '″', tprime: '‴',
  hbar: 'ℏ', ell: 'ℓ', Re: 'ℜ', Im: 'ℑ', wp: '℘', aleph: 'ℵ', beth: 'ℶ',
  gimel: 'ℷ', daleth: 'ℸ',

  // Geometry
  angle: '∠', measuredangle: '∡', sphericalangle: '∢',
  perp: '⊥', parallel: '∥', nparallel: '∦',
  triangle: '△', square: '□', diamond: '◇',

  // Dots
  ldots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱',

  // Misc
  degree: '°', deg: '°', celsius: '℃', fahrenheit: '℉',
  dagger: '†', ddagger: '‡', S: '§',
  copyright: '©', registered: '®', trademark: '™',
  euro: '€', pound: '£', yen: '¥', cent: '¢',
  checkmark: '✓', cross: '✗',
  langle: '⟨', rangle: '⟩', lceil: '⌈', rceil: '⌉',
  lfloor: '⌊', rfloor: '⌋', llbracket: '⟦', rrbracket: '⟧',
};

// Derive single-character super/subscript shortcuts from the maps so the
// completion list stays in sync with the multi-char converter.
for (const [ch, sup] of Object.entries(SUPERSCRIPT_MAP)) {
  SYMBOLS[`^${ch}`] = sup;
}
for (const [ch, sub] of Object.entries(SUBSCRIPT_MAP)) {
  SYMBOLS[`_${ch}`] = sub;
}

// Single-char `\^x` / `\_x` form, used by the completion provider.
export const COMMAND_REGEX = /\\([_^]?[A-Za-z][A-Za-z0-9]*|[_^][0-9+\-=()])/;

// Conversion pass: handles three shapes
//   \^{abc}   — each char → superscript
//   \_{abc}   — each char → subscript
//   \name     — direct lookup in SYMBOLS
// The braced forms must come first in the alternation so they win over the
// generic name pattern when both could match.
export const CONVERT_REGEX = /\\\^\{([^}\n]*)\}|\\_\{([^}\n]*)\}|\\([_^]?[A-Za-z][A-Za-z0-9]*|[_^][0-9+\-=()])/g;
