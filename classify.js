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
  let open = 0; // 펼쳐진 단계
  const el = (tag, cls, value) => {
    const e = document.createElement(tag);
    e.className = cls;
    if (value !== undefined) e.textContent = value;
    return e;
  };
  function draw() {
    let items = tree;
    box.replaceChildren(...levels.map((label, d) => {
      const step = el('div', 'classify-step');
      const last = d === 3;
      const shown = items && (last || open === d);
      const title = picked[d] ? `${label}: ${picked[d].c}  ${picked[d].n}` : items ? `${label} 선택 (${items.length}개)` : label;
      const head = el(last ? 'h4' : 'button', 'classify-head', last && items ? `${label} (${items.length}개)` : title);
      if (!last) {
        head.type = 'button';
        head.disabled = !items;
        head.setAttribute('aria-expanded', Boolean(shown));
        head.onclick = () => { open = open === d ? -1 : d; draw(); };
      }
      step.append(head);
      if (shown) {
        const list = el('div', 'classify-list');
        items.forEach(item => {
          const row = el(last ? 'div' : 'button', 'classify-item' + (picked[d] === item ? ' active' : ''), `${item.c}  ${item.n}`);
          if (!last) {
            row.type = 'button';
            row.onclick = () => { picked.length = d; picked[d] = item; open = d < 2 ? d + 1 : -1; draw(); };
          }
          list.append(row);
        });
        step.append(list);
      }
      items = picked[d]?.s;
      return step;
    }));
    path.textContent = picked.length ? picked.map(x => x.n).join(' › ') : '대분류를 선택하면 하위 분류가 나타납니다.';
  }
  draw();
})();
