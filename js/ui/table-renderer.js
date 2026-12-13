// Coordonnées (left%, top%) pour 9 sièges autour d'une table ovale
const SEAT_COORDS = [
  { left: 18, top: 15 }, // UTG
  { left: 50, top: 6  }, // UTG+1
  { left: 82, top: 15 }, // MP
  { left: 95, top: 42 }, // LJ
  { left: 88, top: 72 }, // HJ
  { left: 68, top: 90 }, // CO
  { left: 32, top: 90 }, // BTN
  { left: 12, top: 72 }, // SB
  { left: 5,  top: 42 }  // BB
];

export function renderTable(container, scenario) {
  let html = `<div class="table-center-info"><span class="pot-label">POT : ${scenario.potBB} BB</span></div>`;

  scenario.seats.forEach((seat, idx) => {
    const coord = SEAT_COORDS[idx];
    const classes = ['seat'];
    if (seat.status === 'folded') classes.push('folded');
    if (seat.status === 'limper') classes.push('limper');
    if (seat.status === 'hero') classes.push('hero');

    let cardsHtml = '';
    if (seat.status === 'hero') {
      cardsHtml = `<div class="hero-cards">` +
        scenario.heroCards.map(c =>
          `<div class="playing-card ${c.suit.color}"><span>${c.rank}</span><span>${c.suit.symbol}</span></div>`
        ).join('') + `</div>`;
    }

    const tagHtml = seat.actionTag ? `<span class="seat-action-tag">${seat.actionTag}</span>` : '';

    html += `
      <div class="${classes.join(' ')}" style="left:${coord.left}%; top:${coord.top}%;">
        ${tagHtml}
        ${cardsHtml}
        <span class="seat-pos">${seat.pos}</span>
        <span class="seat-stack">${seat.stack} BB</span>
      </div>`;
  });

  container.innerHTML = html;
}
