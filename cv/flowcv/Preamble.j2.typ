// FlowCV-like theme, self-contained (does not use the @preview/rendercv package).
#import "@preview/fontawesome:0.6.0": fa-icon

#let c-body = rgb("#1f2933")
#let c-band = rgb("#e6e8eb")
#let c-bar = rgb("#e6e8eb")
#let c-accent = rgb("#3b4a5a")
#let c-muted = rgb("#5f6b76")
#let f-text = "{{ design.typography.font_family.body }}"
#let f-head = "{{ design.typography.font_family.name }}"

#set document(author: "{{ cv._plain_name }}", title: "{{ settings.pdf_title }}")
#set page(
  paper: "a4",
  margin: (top: 1.3cm, bottom: 1.3cm, left: 1.6cm, right: 1.6cm),
  footer: context {
    set text(7.5pt, fill: c-muted)
    align(center)[{{ cv._plain_name }} · #here().page() / #counter(page).final().first()]
  },
)
#set text(font: f-text, size: 9.3pt, fill: c-body, lang: "{{ locale.language_iso_639_1 }}", hyphenate: false)
#set par(justify: false, leading: 0.52em, spacing: 0.8em)
#set list(indent: 0.1cm, body-indent: 0.2cm, spacing: 0.38em, marker: [•])
#let link(dest, body, icon: false, if-underline: false, if-color: false) = std.link(dest, body)
#show strong: set text(weight: "bold")

#let connection-with-icon(icon, body) = box[#fa-icon(icon, size: 0.85em, fill: c-accent) #h(0.12cm) #body]

// Section title: centred, bold, light grey rounded bar (FlowCV style).
#show heading.where(level: 2): it => block(
  width: 100%, above: 0.55cm, below: 0.3cm, breakable: false,
  fill: c-bar, radius: 3pt, inset: (y: 0.16cm, x: 0.3cm),
  align(center, text(font: f-head, weight: "bold", size: 10.5pt, it.body)),
)

// Header: full-bleed grey band (bleeds through the page margins).
#let header-band(name, headline, rows) = {
  place(top, dx: -1.6cm, dy: -1.3cm, rect(width: 21cm, height: 4.0cm, fill: c-band))
  block(width: 100%, below: 0.2cm, {
    text(font: f-head, weight: "bold", size: 20pt)[#name]
    v(-0.05cm)
    text(font: f-head, size: 11pt, fill: c-accent)[#headline]
    v(0.2cm)
    for row in rows {
      text(size: 8.8pt)[#row.join(h(0.45cm))]
      linebreak()
    }
  })
  v(0.2cm)
}

#let regular-entry(main, date, main-column-second-row: none) = block(above: 0.42cm, below: 0.1cm, grid(
  columns: (3.0cm, 1fr), column-gutter: 0.3cm, row-gutter: 0.12cm,
  align(left, text(size: 8.6pt, fill: c-muted, date)),
  {
    // sticky: never leave the employer/title line alone at the bottom of a page
    block(sticky: true, main)
    if main-column-second-row != none { main-column-second-row }
  },
))
#let summary(body) = block(above: 0.15cm, below: 0.1cm, text(style: "italic", fill: c-muted, body))
#let education-entry(main, date, degree-column: none, main-column-second-row: none) = regular-entry(main, date, main-column-second-row: main-column-second-row)
