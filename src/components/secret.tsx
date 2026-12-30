// A password with digits and symbols in their own colours, so 0 and O or 1 and l are told apart
// (docs/V1/UI_DESIGN.md 2.6). Runs of one kind share a span; the text itself is unchanged.
const RUNS = /[0-9]+|\p{L}+|[^0-9\p{L}]+/gu;

export function Secret({ value }: { value: string }) {
  return (value.match(RUNS) ?? []).map((run, i) => (
    <span key={i} className={/^[0-9]/.test(run) ? "text-digit" : /^\p{L}/u.test(run) ? undefined : "text-symbol"}>
      {run}
    </span>
  ));
}
