(() => {
  const root = document.getElementById('recent-articles');
  const filters = root.querySelector('.article-filters');
  const list = root.querySelector('.recent-list');
  const more = root.querySelector('.all-articles');
  const buttons = filters.querySelectorAll('button');

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const { section, count, url } = button.dataset;
      for (const option of buttons) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      let remaining = Number(list.dataset.limit);
      for (const article of list.children) {
        article.hidden = remaining === 0 || (section && article.dataset.section !== section);
        if (!article.hidden) remaining--;
      }
      more.href = url;
      more.textContent = `전체 ${count}편 →`;
    });
  }
  filters.hidden = false;
})();
