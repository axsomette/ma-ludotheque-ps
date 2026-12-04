import { euros, type MarketResult, type Offer } from "../lib/market";

const totalOf = (o: Offer) => o.price + (o.shipping ?? 0);

function Seller({ o }: { o: Offer }) {
  return (
    <span className="offer-seller small">
      {o.top_rated ? <span className="badge-top">Vendeur recommandé eBay</span> : <span className="badge-ok">Vendeur fiable</span>}{" "}
      <span className="muted">
        {o.seller ?? "vendeur"}
        {o.feedback != null ? ` · ${o.feedback.toLocaleString("fr-FR")} % d'avis positifs` : ""}
      </span>
    </span>
  );
}

function Card({ kind, o }: { kind: string; o: Offer }) {
  return (
    <a href={o.url} target="_blank" rel="noopener noreferrer" className="pick">
      <span className="pick-kind">{kind}</span>
      <span className="pick-price mono">{euros(totalOf(o), 2)}</span>
      <span className="pick-ship muted small">
        {o.shipping == null ? `${euros(o.price, 2)} + port à voir` : o.shipping === 0 ? "port offert" : `dont ${euros(o.shipping, 2)} de port`}
      </span>
      <span className="pick-cond">{o.condition ?? "Occasion"}</span>
      <span className="pick-title small">{o.title}</span>
      <Seller o={o} />
    </a>
  );
}

/**
 * Meilleures offres eBay pour la version choisie : la moins chère, la mieux conservée et la moins chère en neuf,
 * toutes de vendeurs recommandés (« Top Fiabilité » ou ≥ 98 % d'avis positifs), puis les autres offres.
 */
export function BestOffers({ picks }: { picks: NonNullable<MarketResult["picks"]> }) {
  const cards: Array<[string, Offer]> = [];
  const seen = new Set<string>();
  for (const [kind, o] of [
    ["Le moins cher", picks.cheapest],
    ["Meilleur état", picks.best_condition],
    ["Neuf le moins cher", picks.best_new],
  ] as Array<[string, Offer | null]>) {
    if (!o) continue;
    if (seen.has(o.url)) {
      // Même annonce : on fusionne l'étiquette (« Le moins cher · Meilleur état »).
      const i = cards.findIndex(([, x]) => x.url === o.url);
      cards[i] = [`${cards[i][0]} · ${kind.replace(" le moins cher", "")}`, o];
      continue;
    }
    seen.add(o.url);
    cards.push([kind, o]);
  }
  if (!cards.length) return <p className="muted small">Aucune offre de vendeur recommandé sur eBay France pour cette version en ce moment.</p>;
  return (
    <>
      <div className="picks">
        {cards.map(([kind, o]) => (
          <Card key={o.url} kind={kind} o={o} />
        ))}
      </div>
      {picks.others.length > 0 && (
        <details className="other-offers">
          <summary className="small">Autres offres ({picks.others.length})</summary>
          <ul className="offers">
            {picks.others.map((o) => (
              <li key={o.url}>
                <a href={o.url} target="_blank" rel="noopener noreferrer" className="offer">
                  <span className="offer-price mono">{euros(totalOf(o), 2)}</span>
                  <span className="offer-ship muted small">{o.condition ?? "Occasion"}</span>
                  <span className="offer-title small">{o.title}</span>
                  <Seller o={o} />
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
