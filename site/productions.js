for (const button of document.querySelectorAll('[data-filter]')) {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    for (const choice of document.querySelectorAll('[data-filter]')) choice.setAttribute('aria-pressed', String(choice === button));
    for (const group of document.querySelectorAll('.group')) {
      for (const row of group.querySelectorAll('[data-state]')) row.hidden = filter !== 'All' && row.dataset.state !== filter;
      group.hidden = !group.querySelector('[data-state]:not([hidden])');
    }
  });
}