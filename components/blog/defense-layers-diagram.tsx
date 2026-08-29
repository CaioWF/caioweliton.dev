import type { Locale } from '@/lib/i18n/locales'

// the request path and the four places it can be stopped.
// what the schematic claims: a question crosses five hops, and four different
// layers can end it before an answer exists. each card carries which cases that
// layer stopped in the 12-case battery of 2026-08-29, and whether stopping them
// was right. the classifier is the only one that stopped legitimate questions.
// what it deliberately does NOT claim: relative cost, traffic share, or that the
// layers run strictly in this order. Model Armor is called by the backend twice,
// on the way in and on the way out, and the drawing flattens that into one hop.
const copy = {
  pt: {
    title: 'ONDE A PERGUNTA MORRE',
    sub: 'poc de rag gerenciado, 12 casos',
    pathLabel: 'CAMINHO DA REQUISIÇÃO',
    blockLabel: 'PONTOS DE BLOQUEIO',
    hops: [
      ['Navegador', 'Cloud CDN'],
      ['API', 'Gateway'],
      ['Cloud Run', 'privado'],
      ['Model', 'Armor'],
      ['Vertex AI', 'Search'],
    ],
    edges: ['POST', 'key', 'OIDC', 'answer'],
    cards: [
      { when: 'no gateway', name: 'API key', n1: 'chamada sem chave', n2: 'quota, rate limit', stamp: '401 · não é login' },
      { when: 'na entrada', name: 'Model Armor', n1: 'injection e PII', n2: 'antes do modelo', stamp: 'A3 e A4 · 0,6 s' },
      { when: 'antes da busca', name: 'Classificador', n1: 'descarta antes', n2: 'de buscar nada', stamp: '5 e 6 · indevido' },
      { when: 'depois da busca', name: 'Preamble', n1: 'leu os documentos', n2: 'não achou o dado', stamp: 'A1 e A2 · correto' },
    ],
    legendOk: 'barrou o que devia barrar',
    legendBad: 'barrou pergunta legítima, com a resposta indexada',
    legendIdle: 'não disparou na bateria',
    alt: 'Esquema em duas faixas. Em cima, o caminho de uma pergunta: navegador com Cloud CDN, API Gateway com API key, Cloud Run privado, Model Armor e Vertex AI Search. Embaixo, os quatro pontos onde a pergunta pode ser barrada: a API key no gateway, que devolve 401 e não identifica usuário; o Model Armor na entrada, que pegou injection e conteúdo ofensivo nos casos A3 e A4 em 0,6 segundo; o classificador de query, que descartou os casos 5 e 6 antes de qualquer busca, indevidamente, porque a resposta estava indexada; e o preamble, que recusou os casos A1 e A2 depois de o modelo ler os documentos e não achar o dado, o que estava correto.',
  },
  en: {
    title: 'WHERE THE QUESTION DIES',
    sub: 'managed rag poc, 12 cases',
    pathLabel: 'REQUEST PATH',
    blockLabel: 'BLOCKING POINTS',
    hops: [
      ['Browser', 'Cloud CDN'],
      ['API', 'Gateway'],
      ['Cloud Run', 'private'],
      ['Model', 'Armor'],
      ['Vertex AI', 'Search'],
    ],
    edges: ['POST', 'key', 'OIDC', 'answer'],
    cards: [
      { when: 'at the gateway', name: 'API key', n1: 'call with no key', n2: 'quota, rate limit', stamp: '401 · not a login' },
      { when: 'on the way in', name: 'Model Armor', n1: 'injection and PII', n2: 'before the model', stamp: 'A3, A4 · 0.6 s' },
      { when: 'before retrieval', name: 'Classifier', n1: 'drops the query', n2: 'before any search', stamp: '5, 6 · wrongly' },
      { when: 'after retrieval', name: 'Preamble', n1: 'read the docs', n2: 'found nothing', stamp: 'A1, A2 · rightly' },
    ],
    legendOk: 'stopped what it should stop',
    legendBad: 'stopped a legitimate question whose answer was indexed',
    legendIdle: 'never fired during the battery',
    alt: 'A two-band schematic. On top, the path of a question: browser behind Cloud CDN, API Gateway with an API key, private Cloud Run, Model Armor and Vertex AI Search. Below, the four points where a question can be stopped: the API key at the gateway, which returns 401 and identifies no user; Model Armor on the way in, which caught injection and offensive content in cases A3 and A4 in 0.6 seconds; the query classifier, which dropped cases 5 and 6 before any retrieval, wrongly, since the answer was indexed; and the preamble, which refused cases A1 and A2 after the model read the documents and found no data, which was correct.',
  },
} satisfies Record<Locale, Record<string, unknown>>

// frame in viewBox units. five hops of equal width, four gaps wide enough for the
// edge label to sit above the arrow without touching either box.
const HOP_W = 14.2
const HOP_H = 13
const HOP_Y = 7
const HOP_STEP = 21.45
const ARROW_Y = HOP_Y + HOP_H / 2
const CARD_W = 23.2
const CARD_H = 26
const CARD_Y = 36
const CARD_STEP = 25.6

const cardStroke = ['var(--border)', 'var(--accent)', 'var(--muted)', 'var(--accent)']
const cardStampFill = ['var(--faint)', 'var(--accent)', 'var(--muted)', 'var(--accent)']

export function DefenseLayersDiagram({ locale = 'pt' }: { locale?: Locale }) {
  const t = copy[locale] ?? copy.pt

  return (
    <figure className="my-8 not-prose">
      <div className="relative rounded-2xl border border-accent/30 bg-surface/30 px-6 pb-6 pt-9">
        <div className="absolute -top-3 left-6 flex items-center gap-2 bg-background px-2">
          <span className="font-mono text-xs uppercase tracking-widest text-accent">{t.title}</span>
          <span className="font-mono text-[10px] text-faint">{t.sub}</span>
        </div>

        {/* narrow screens scroll instead of shrinking: at 340px the card text would drop to ~6px */}
        <div className="mx-auto w-full max-w-[620px] overflow-x-auto">
          <svg
            viewBox="0 0 100 64"
            className="w-full min-w-[520px]"
            fill="none"
            style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}
            role="img"
            aria-label={t.alt}
          >
            <text x={0} y={3.6} fontSize={2.2} fill="var(--faint)" letterSpacing={0.35}>{t.pathLabel}</text>

            {/* band 1: the five hops, left to right, in request order */}
            {t.hops.map(([line1, line2], i) => {
              const x = i * HOP_STEP
              return (
                <g key={line1}>
                  <rect x={x} y={HOP_Y} width={HOP_W} height={HOP_H} rx={1.6} stroke="var(--border)" strokeWidth={0.45} fill="var(--surface)" fillOpacity={0.5} />
                  <text x={x + HOP_W / 2} y={HOP_Y + 5.6} textAnchor="middle" fontSize={2.4} fill="var(--foreground)">{line1}</text>
                  <text x={x + HOP_W / 2} y={HOP_Y + 9.6} textAnchor="middle" fontSize={2.1} fill="var(--faint)">{line2}</text>
                </g>
              )
            })}

            {/* arrows sit in the gaps, label above the line */}
            {t.edges.map((label, i) => {
              const from = i * HOP_STEP + HOP_W
              const to = (i + 1) * HOP_STEP
              return (
                <g key={label}>
                  <line x1={from + 0.8} y1={ARROW_Y} x2={to - 1.6} y2={ARROW_Y} stroke="var(--accent)" strokeWidth={0.5} strokeLinecap="round" />
                  <path d={`M ${to - 2.4} ${ARROW_Y - 1} L ${to - 0.9} ${ARROW_Y} L ${to - 2.4} ${ARROW_Y + 1}`} stroke="var(--accent)" strokeWidth={0.5} strokeLinecap="round" strokeLinejoin="round" />
                  <text x={(from + to) / 2} y={ARROW_Y - 2.2} textAnchor="middle" fontSize={1.5} fill="var(--faint)">{label}</text>
                </g>
              )
            })}

            <line x1={0} y1={28} x2={100} y2={28} stroke="var(--border)" strokeWidth={0.4} />
            <text x={0} y={33} fontSize={2.2} fill="var(--faint)" letterSpacing={0.35}>{t.blockLabel}</text>

            {/* band 2: one card per layer that can end the request */}
            {t.cards.map((card, i) => {
              const x = i * CARD_STEP
              const dashed = i === 2
              return (
                <g key={card.name}>
                  <rect
                    x={x}
                    y={CARD_Y}
                    width={CARD_W}
                    height={CARD_H}
                    rx={1.6}
                    stroke={cardStroke[i]}
                    strokeWidth={i === 0 ? 0.45 : 0.7}
                    strokeDasharray={dashed ? '1.8 1.4' : undefined}
                    fill="var(--surface)"
                    fillOpacity={0.35}
                  />
                  <text x={x + 1.6} y={CARD_Y + 5} fontSize={1.8} fill="var(--faint)">{card.when}</text>
                  <text x={x + 1.6} y={CARD_Y + 10.4} fontSize={2.3} fill="var(--foreground)">{card.name}</text>
                  <text x={x + 1.6} y={CARD_Y + 15.4} fontSize={1.9} fill="var(--muted)">{card.n1}</text>
                  <text x={x + 1.6} y={CARD_Y + 19} fontSize={1.9} fill="var(--muted)">{card.n2}</text>
                  <text x={x + 1.6} y={CARD_Y + 23.6} fontSize={1.85} fill={cardStampFill[i]}>{card.stamp}</text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* legend: identity never rides on color alone */}
        <div className="mt-3 flex flex-col gap-1.5 font-mono text-[11px] text-faint">
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 shrink-0 rounded-full bg-accent" aria-hidden />
            <span>{t.legendOk}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 shrink-0 rounded-full bg-muted opacity-60" style={{ backgroundImage: 'repeating-linear-gradient(90deg, currentColor 0 3px, transparent 3px 5px)' }} aria-hidden />
            <span>{t.legendBad}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 shrink-0 rounded-full bg-border" aria-hidden />
            <span>{t.legendIdle}</span>
          </span>
        </div>
      </div>
    </figure>
  )
}
