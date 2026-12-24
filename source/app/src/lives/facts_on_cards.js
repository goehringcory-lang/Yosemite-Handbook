// the facts on the cards, in the form of the facts folder: marked, so that the page does not list them a second time
export const factsOnCards = groups =>
  groups.flatMap(g => g.cards).filter(k => k.facts.length).map(k => [k.n, k.facts, true]);
