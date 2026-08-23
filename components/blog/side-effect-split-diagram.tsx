import type { Locale } from '@/lib/i18n/locales'

// two operations, run once and run twice, side by side.
// what the schematic claims: writing a final value lands on the same result no
// matter how many times it runs, while an outbound side effect accumulates one
// per run. that is the structural difference the post argues for.
// what it deliberately does NOT claim: any redelivery rate, any volume, any state
// of a particular codebase. the counts shown are what the two operations do by
// construction, not a measurement.
//
// earlier version of this figure routed both operations through a shared handler
// with converging arrows and was unreadable. a plain two-row comparison carries
// the same claim with no crossing lines.
const copy = {
  pt: {
    title: 'RODANDO DUAS VEZES',
    sub: 'a mesma operação, o dobro das execuções',
    colOnce: 'rodou 1x',
    colTwice: 'rodou 2x',
    rowStateLabel: 'gravar o valor final',
    rowStateOp: "status = 'APPROVED'",
    rowStateOnce: 'APPROVED',
    rowStateTwice: 'APPROVED',
    rowStateNote: 'não mudou',
    rowEffectLabel: 'mandar o e-mail',
    rowEffectOp: 'enviarConfirmacao()',
    rowEffectOnce: '1 e-mail',
    rowEffectTwice: '2 e-mails',
    rowEffectNote: 'dobrou',
    legendState: 'o update converge: a segunda execução escreve o mesmo valor por cima',
    legendEffect: 'o efeito acumula: cada execução produz um e-mail novo, e o segundo chega no usuário',
    alt: 'Comparação em duas linhas. Na primeira, gravar o valor final com status igual a APPROVED: rodando uma vez o estado fica APPROVED, rodando duas vezes o estado continua APPROVED, mesmo resultado. Na segunda, mandar o e-mail de confirmação: rodando uma vez sai um e-mail, rodando duas vezes saem dois e-mails, o resultado dobra.',
  },
  en: {
    title: 'RUNNING IT TWICE',
    sub: 'same operation, double the runs',
    colOnce: 'ran once',
    colTwice: 'ran twice',
    rowStateLabel: 'write the final value',
    rowStateOp: "status = 'APPROVED'",
    rowStateOnce: 'APPROVED',
    rowStateTwice: 'APPROVED',
    rowStateNote: 'unchanged',
    rowEffectLabel: 'send the email',
    rowEffectOp: 'sendConfirmation()',
    rowEffectOnce: '1 email',
    rowEffectTwice: '2 emails',
    rowEffectNote: 'doubled',
    legendState: 'the update converges: the second run writes the same value over the first',
    legendEffect: 'the effect accumulates: every run produces a new email, and the second one reaches the user',
    alt: 'A two-row comparison. In the first row, writing the final value with status equal to APPROVED: running once leaves the state APPROVED, running twice leaves it APPROVED as well, the same result. In the second row, sending the confirmation email: running once produces one email, running twice produces two emails, the result doubles.',
  },
} satisfies Record<Locale, Record<string, string>>

// frame in viewBox units. a plain grid: two rows, two result columns.
const LABEL_X = 3
const ONCE_X = 42
const TWICE_X = 63
const CELL_W = 19
const HEAD_Y = 7
const ROW1_Y = 11
const ROW2_Y = 31
const ROW_H = 15
const NOTE_X = 84

export function SideEffectSplitDiagram({ locale = 'pt' }: { locale?: Locale }) {
  const t = copy[locale] ?? copy.pt

  const rows = [
    {
      y: ROW1_Y,
      label: t.rowStateLabel,
      op: t.rowStateOp,
      once: t.rowStateOnce,
      twice: t.rowStateTwice,
      note: t.rowStateNote,
      // the state row is the subject: accent, solid, filled
      tone: 'var(--accent)',
      dashed: false,
    },
    {
      y: ROW2_Y,
      label: t.rowEffectLabel,
      op: t.rowEffectOp,
      once: t.rowEffectOnce,
      twice: t.rowEffectTwice,
      note: t.rowEffectNote,
      tone: 'var(--muted)',
      dashed: true,
    },
  ]

  return (
    <figure className="my-8 not-prose">
      <div className="relative rounded-2xl border border-accent/30 bg-surface/30 px-6 pb-6 pt-9">
        <div className="absolute -top-3 left-6 flex items-center gap-2 bg-background px-2">
          <span className="font-mono text-xs uppercase tracking-widest text-accent">{t.title}</span>
          <span className="font-mono text-[10px] text-faint">{t.sub}</span>
        </div>

        <div className="mx-auto w-full max-w-[520px]">
          <svg
            viewBox="0 0 100 52"
            className="w-full text-accent"
            fill="none"
            style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}
            role="img"
            aria-label={t.alt}
          >
            {/* column headers */}
            <text x={ONCE_X + CELL_W / 2} y={HEAD_Y} textAnchor="middle" fontSize={2.4} fill="var(--faint)" letterSpacing={0.3}>{t.colOnce}</text>
            <text x={TWICE_X + CELL_W / 2} y={HEAD_Y} textAnchor="middle" fontSize={2.4} fill="var(--accent)" letterSpacing={0.3}>{t.colTwice}</text>

            {rows.map((r) => (
              <g key={r.label}>
                {/* what the operation is */}
                <text x={LABEL_X} y={r.y + 6} fontSize={2.8} fill="var(--foreground)">{r.label}</text>
                <text x={LABEL_X} y={r.y + 10.6} fontSize={2.4} fill="var(--faint)">{r.op}</text>

                {/* result after one run, and after two */}
                <rect x={ONCE_X} y={r.y} width={CELL_W} height={ROW_H} rx={1.6} stroke="var(--border)" strokeWidth={0.45} fill="var(--surface)" fillOpacity={0.4} />
                <text x={ONCE_X + CELL_W / 2} y={r.y + ROW_H / 2 + 1.1} textAnchor="middle" fontSize={2.7} fill="var(--foreground)">{r.once}</text>

                <rect
                  x={TWICE_X}
                  y={r.y}
                  width={CELL_W}
                  height={ROW_H}
                  rx={1.6}
                  stroke={r.tone}
                  strokeWidth={0.6}
                  strokeDasharray={r.dashed ? '2 1.4' : undefined}
                  fill={r.dashed ? 'none' : 'var(--accent)'}
                  fillOpacity={r.dashed ? undefined : 0.1}
                />
                <text x={TWICE_X + CELL_W / 2} y={r.y + ROW_H / 2 + 1.1} textAnchor="middle" fontSize={2.7} fill="var(--foreground)">{r.twice}</text>

                {/* the verdict for the row */}
                <text x={NOTE_X} y={r.y + ROW_H / 2 + 1} textAnchor="start" fontSize={2.4} fill={r.tone}>{r.note}</text>
              </g>
            ))}
          </svg>
        </div>

        {/* legend: identity never rides on color alone */}
        <div className="mt-3 flex flex-col gap-1.5 font-mono text-[11px] text-faint">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-3.5 shrink-0 rounded-[2px] border border-accent/40 bg-accent/10" aria-hidden />
            <span>{t.legendState}</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-3.5 shrink-0 rounded-[2px] border border-dashed border-muted" aria-hidden />
            <span>{t.legendEffect}</span>
          </span>
        </div>
      </div>
    </figure>
  )
}
