import { formatKodoTokens, type KodoLoopSummary } from "./loopCard.logic";
import { T, Var, useGT } from "gt-react";

const pct = (value: number) => `${Math.round(value)}%`;

/**
 * The detail behind the savings headline: what it was computed from, what could not be priced, the
 * share of tokens by model, and the limit readings seen around each stage, folded into one disclosure.
 */
export function KodoLoopSavingsPanel(props: { readonly summary: KodoLoopSummary }) {
  const gt = useGT();
  const { savings, byModel, limitChanges } = props.summary;
  if (savings.kind === "none" && byModel.length === 0 && limitChanges.length === 0) return null;
  return (
    <div data-kodo-loop-savings={savings.kind} className="grid gap-1 text-muted-foreground">
      {savings.kind === "estimate" ? (
        <div className="grid gap-0.5">
          <p>
            <T>
              Ran for $<Var>{savings.actualUsd.toFixed(2)}</Var>; the same tokens on{" "}
              <Var>{savings.referenceModel}</Var> would cost $
              <Var>{savings.referenceUsd.toFixed(2)}</Var>.
            </T>
          </p>
          {savings.unpricedStages.length > 0 ? (
            <p>
              <T>
                Not priced, so left out: <Var>{savings.unpricedStages.join(", ")}</Var>.
              </T>
            </p>
          ) : null}
          <p className="text-xs">
            <T>An estimate: a stronger model would use different token counts.</T>
          </p>
        </div>
      ) : null}
      {savings.kind === "unpriced" ? (
        <p>
          <T>
            Pricing is unavailable for <Var>{savings.unpricedStages.join(", ")}</Var>, so no savings
            estimate is shown. Token share is below.
          </T>
        </p>
      ) : null}
      {savings.kind === "no-reference" ? (
        <p>
          <T>Set a Judge or Review model in Settings to compare against; no estimate is shown.</T>
        </p>
      ) : null}
      {byModel.length > 0 ? (
        <ul role="list" aria-label={gt`Tokens by model`} className="grid gap-0.5">
          {byModel.map((entry) => (
            <li key={entry.model} className="wrap-anywhere">
              <T>
                <Var>{entry.model}</Var>: <Var>{formatKodoTokens(entry.tokens)}</Var> tokens (
                <Var>{pct(entry.sharePct)}</Var>)
              </T>
            </li>
          ))}
        </ul>
      ) : null}
      {limitChanges.length > 0 ? (
        <details className="group">
          <summary className="cursor-pointer">
            <T>Limit readings around each stage</T>
          </summary>
          <p className="mt-0.5 text-xs">
            <T>Other work on the account moves them too.</T>
          </p>
          <ul role="list" className="mt-0.5 grid gap-0.5">
            {limitChanges.map((change) => (
              <li key={change.stage}>
                {change.stage}:{" "}
                {change.windows
                  .map((window) => `${window.window} ${pct(window.before)} to ${pct(window.after)}`)
                  .join(", ")}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
