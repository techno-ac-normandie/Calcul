const RANKS = ['A','K','Q','J','T','9','8','7','6','5','4','3','2'];

export function renderMatrix(container, activeSet, heroHandCode) {
  let html = '<div class="matrix-grid">';
  for (let r = 0; r < 13; r++) {
    for (let c = 0; c < 13; c++) {
      let code = '';
      if (r === c) code = RANKS[r] + RANKS[c];
      else if (r < c) code = RANKS[r] + RANKS[c] + 's';
      else code = RANKS[c] + RANKS[r] + 'o';

      const classes = ['matrix-cell'];
      if (activeSet.has(code)) classes.push('in-range');
      if (code === heroHandCode) classes.push('hero-hand');

      html += `<div class="${classes.join(' ')}">${code}</div>`;
    }
  }
  html += '</div>';
  container.innerHTML = html;
}
