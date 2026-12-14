(async () => {
  const box = document.getElementById('classify-grid');
  const path = document.getElementById('classify-path');
  const levels = ['대분류', '중분류', '소분류', '일반분류'];
  let tree;
  try {
    const res = await fetch('./data/hierarchy.json');
    if (!res.ok) throw Error(res.status);
    tree = await res.json();
  } catch (e) {
    path.textContent = '분류표를 불러오지 못했습니다. 페이지를 새로고침해 주세요.';
    return;
  }
  const picked = [];
  const el = (tag, cls, value) => {
    const e = document.createElement(tag);
    e.className = cls;
    if (value !== undefined) e.textContent = value;
    return e;
  };
  function draw() {
    const scroll = [...box.querySelectorAll('.classify-list')].map(l => l.scrollTop);
    let items = tree;
    box.replaceChildren(...levels.map((label, d) => {
      const col = el('div', 'classify-col');
      const list = el('div', 'classify-list');
      col.append(el('h4', '', items ? `${label} (${items.length})` : label), list);
      if (!items) list.append(el('p', 'muted', `${levels[d - 1]}를 선택하세요.`));
      (items || []).forEach(item => {
        const b = el('button', 'classify-item' + (picked[d] === item ? ' active' : ''), `${item.c}  ${item.n}`);
        b.type = 'button';
        b.setAttribute('aria-pressed', picked[d] === item);
        b.onclick = () => { picked.length = d; picked[d] = item; draw(); };
        list.append(b);
      });
      items = picked[d]?.s;
      return col;
    }));
    box.querySelectorAll('.classify-list').forEach((l, i) => l.scrollTop = scroll[i] || 0);
    path.textContent = picked.length ? picked.map(x => x.n).join(' › ') : '대분류를 선택하면 하위 분류가 나타납니다.';
  }
  draw();
})();
