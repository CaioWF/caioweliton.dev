import type { Locale } from '@/lib/i18n/locales'

// two doors into the same payment record.
// what the schematic claims: a payment can be acted on twice through two very
// different routes, and both land on the same row, so duplicate protection has
// to cover both. the webhook door is the one that repeats without anyone asking.
// what it deliberately does NOT claim: how often each door is used, and the state
// of any particular codebase's guards. "rare" and "common" are ordinal labels from
// the argument, not a measured distribution. no counts, no rates.
const copy = {
  pt: {
    title: 'DUAS PORTAS',
    sub: 'o mesmo pagamento, dois caminhos',
    originTop: 'usuário clica de novo',
    originBottom: 'gateway reentrega sozinho',
    rareTop: 'raro',
    rareBottom: 'comum',
    routeTop: 'POST /payments/checkout',
    routeBottom: 'POST /webhooks/gateway',
    guard: 'as duas portas',
    guardSub: 'pedem proteção',
    target: 'pagamento',
    legendGuard: 'caminho que você imagina ao escrever a guarda',
    legendOpen: 'caminho por onde a repetição chega de verdade',
    alt: 'Esquema com dois caminhos chegando no mesmo registro de pagamento. Em cima, o usuário clicando de novo entra por POST /payments/checkout, um caminho raro e esperado. Embaixo, o gateway reentregando o webhook entra por POST /webhooks/gateway, um caminho comum e fora do seu controle. Os dois convergem no mesmo pagamento, e por isso os dois pedem proteção contra duplicidade.',
  },
  en: {
    title: 'TWO DOORS',
    sub: 'one payment, two routes',
    originTop: 'user clicks again',
    originBottom: 'gateway redelivers on its own',
    rareTop: 'rare',
    rareBottom: 'common',
    routeTop: 'POST /payments/checkout',
    routeBottom: 'POST /webhooks/gateway',
    guard: 'both doors',
    guardSub: 'need protection',
    target: 'payment',
    legendGuard: 'the route you picture while writing the guard',
    legendOpen: 'the route repetition actually comes through',
    alt: 'A schematic with two paths reaching the same payment record. On top, a user clicking again enters through POST /payments/checkout, a rare and expected route. Below, the gateway redelivering the webhook enters through POST /webhooks/gateway, a common route outside your control. Both converge on the same payment, which is why both need duplicate protection.',
  },
} satisfies Record<Locale, Record<string, string>>

// frame in viewBox units. the origin label lives inside its route box: putting it
// to the left collided with the box at narrow widths.
const BOX_X = 4
const BOX_W = 56
const BOX_H = 15
const BOX_TOP_Y = 7
const BOX_BOTTOM_Y = 37
const Y_TOP = BOX_TOP_Y + BOX_H / 2 // where the top route leaves its box
const Y_BOTTOM = BOX_BOTTOM_Y + BOX_H / 2
const GUARD_X = 64
const JOIN_X = 71 // both routes turn here, but at different heights, so they never overlap
const TARGET_X = 76
const TARGET_Y = 21
const TARGET_H = 17
const ENTER_TOP = TARGET_Y + 5 // top route enters the target above center
const ENTER_BOTTOM = TARGET_Y + TARGET_H - 5 // bottom route enters below it

export function TwoDoorsDiagram({ locale = 'pt' }: { locale?: Locale }) {
  const t = copy[locale] ?? copy.pt

  return (
    <figure className="my-8 not-prose">
      <div className="relative rounded-2xl border border-accent/30 bg-surface/30 px-6 pb-6 pt-9">
        <div className="absolute -top-3 left-6 flex items-center gap-2 bg-background px-2">
          <span className="font-mono text-xs uppercase tracking-widest text-accent">{t.title}</span>
          <span className="font-mono text-[10px] text-faint">{t.sub}</span>
        </div>

        <div className="mx-auto w-full max-w-[520px]">
          <svg
            viewBox="0 0 100 60"
            className="w-full text-accent"
            fill="none"
            style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}
            role="img"
            aria-label={t.alt}
          >
            {/* route boxes. each carries its own origin on a second line */}
            <rect x={BOX_X} y={BOX_TOP_Y} width={BOX_W} height={BOX_H} rx={1.6} stroke="var(--border)" strokeWidth={0.45} fill="var(--surface)" fillOpacity={0.5} />
            <text x={BOX_X + BOX_W / 2} y={BOX_TOP_Y + 6.4} textAnchor="middle" fontSize={2.9} fill="var(--foreground)">{t.routeTop}</text>
            <text x={BOX_X + BOX_W / 2} y={BOX_TOP_Y + 11.4} textAnchor="middle" fontSize={2.3} fill="var(--faint)">{`${t.originTop} · ${t.rareTop}`}</text>

            <rect x={BOX_X} y={BOX_BOTTOM_Y} width={BOX_W} height={BOX_H} rx={1.6} stroke="var(--border)" strokeWidth={0.45} fill="var(--surface)" fillOpacity={0.5} />
            <text x={BOX_X + BOX_W / 2} y={BOX_BOTTOM_Y + 6.4} textAnchor="middle" fontSize={2.9} fill="var(--foreground)">{t.routeBottom}</text>
            <text x={BOX_X + BOX_W / 2} y={BOX_BOTTOM_Y + 11.4} textAnchor="middle" fontSize={2.3} fill="var(--faint)">{`${t.originBottom} · ${t.rareBottom}`}</text>

            {/* top route: box -> guard -> join -> target, entering above center */}
            <path d={`M ${BOX_X + BOX_W} ${Y_TOP} H ${JOIN_X} V ${ENTER_TOP} H ${TARGET_X - 1}`} stroke="var(--accent)" strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />
            {/* bottom route: mirrored, entering below center, so the elbows never share a segment */}
            <path d={`M ${BOX_X + BOX_W} ${Y_BOTTOM} H ${JOIN_X} V ${ENTER_BOTTOM} H ${TARGET_X - 1}`} stroke="var(--muted)" strokeWidth={0.6} strokeLinecap="round" strokeLinejoin="round" />

            {/* one identical bar on each route: the point is that both need one,
                not that either codebase has or lacks it */}
            <line x1={GUARD_X} y1={Y_TOP - 4} x2={GUARD_X} y2={Y_TOP + 4} stroke="var(--accent)" strokeWidth={1.1} strokeLinecap="round" />
            <line x1={GUARD_X} y1={Y_BOTTOM - 4} x2={GUARD_X} y2={Y_BOTTOM + 4} stroke="var(--accent)" strokeWidth={1.1} strokeLinecap="round" />
            {/* anchored right of the bar: centered, it overlapped the route box corner */}
            <text x={GUARD_X + 1.5} y={Y_TOP - 5.6} textAnchor="start" fontSize={2.4} fill="var(--accent)">{t.guard}</text>
            <text x={GUARD_X + 1.5} y={Y_BOTTOM + 8.4} textAnchor="start" fontSize={2.4} fill="var(--accent)">{t.guardSub}</text>

            {/* the shared target */}
            <rect x={TARGET_X} y={TARGET_Y} width={21} height={TARGET_H} rx={1.6} stroke="var(--accent)" strokeWidth={0.55} fill="var(--accent)" fillOpacity={0.08} />
            <text x={TARGET_X + 10.5} y={TARGET_Y + TARGET_H / 2 + 1.1} textAnchor="middle" fontSize={2.9} fill="var(--foreground)">{t.target}</text>
          </svg>
        </div>

        {/* legend: identity never rides on color alone */}
        <div className="mt-3 flex flex-col gap-1.5 font-mono text-[11px] text-faint">
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 shrink-0 rounded-full bg-accent" aria-hidden />
            <span>{t.legendGuard}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-4 shrink-0 rounded-full bg-muted" aria-hidden />
            <span>{t.legendOpen}</span>
          </span>
        </div>
      </div>
    </figure>
  )
}
