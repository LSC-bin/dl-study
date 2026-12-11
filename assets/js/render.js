// 마크다운 + 수식(KaTeX) + 상자(:::) + 위젯을 HTML로 그린다.
//
// 글쓰기 규칙
//   $...$, $$...$$          수식
//   :::eq 수식 읽기          상자 시작 (종류: eq, terms, more, page, key, note)
//   :::                     상자 끝
//   [[widget:이름]]          인터랙티브 위젯 자리 (assets/js/widgets/*.js 에 등록된 이름)
(function () {
  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }
  function renderMath(tex, display) {
    try {
      return window.katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: "ignore", output: "html" });
    } catch (e) {
      return '<code>' + escapeHtml(tex) + "</code>";
    }
  }
  // 수식을 먼저 떼어 내고 자리표시로 바꾼 뒤 마크다운을 처리해야 _ 와 \ 가 망가지지 않는다.
  function protectMath(md, store) {
    md = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
      store.push(renderMath(tex.trim(), true));
      return "\n\nMATHBLOCK" + (store.length - 1) + "X\n\n";
    });
    md = md.replace(/(^|[^\\$])\$([^\n$]+?)\$/g, (_, pre, tex) => {
      store.push(renderMath(tex.trim(), false));
      return pre + "MATHINLINE" + (store.length - 1) + "X";
    });
    return md;
  }
  function restoreMath(html, store) {
    html = html.replace(/<p>MATHBLOCK(\d+)X<\/p>/g, (_, i) => store[+i]);
    html = html.replace(/MATHBLOCK(\d+)X/g, (_, i) => store[+i]);
    html = html.replace(/MATHINLINE(\d+)X/g, (_, i) => store[+i]);
    return html;
  }
  const BOX_DEFAULT = { eq: "수식 읽기", terms: "이 부분의 용어", more: "더 알아보기", page: "노트 위치", key: "핵심", note: "" };
  function renderBlocks(md) {
    const lines = md.split("\n");
    const out = [];
    const boxes = [];
    let i = 0;
    while (i < lines.length) {
      const m = lines[i].match(/^:::(\w+)\s*(.*)$/);
      if (m) {
        const kind = m[1];
        const title = m[2] || BOX_DEFAULT[kind] || "";
        const inner = [];
        let depth = 1;
        i++;
        while (i < lines.length) {
          if (/^:::\w+/.test(lines[i])) depth++;
          else if (/^:::\s*$/.test(lines[i])) { depth--; if (depth === 0) break; }
          inner.push(lines[i]);
          i++;
        }
        i++;
        const html = '<div class="box ' + kind + '">' + (title ? '<div class="box-title">' + escapeHtml(title) + "</div>" : "") + renderMarkdown(inner.join("\n")) + "</div>";
        boxes.push(html);
        out.push("", "BOXBLOCK" + (boxes.length - 1) + "X", "");
        continue;
      }
      out.push(lines[i]);
      i++;
    }
    return { md: out.join("\n"), boxes };
  }
  function renderMarkdown(md) {
    const { md: md2, boxes } = renderBlocks(md);
    const store = [];
    let text = protectMath(md2, store);
    text = text.replace(/\[\[widget:([\w-]+)\]\]/g, (_, name) => '\n\n<div class="widget" data-widget="' + name + '"></div>\n\n');
    let html = window.marked.parse(text, { mangle: false, headerIds: false });
    html = restoreMath(html, store);
    html = html.replace(/<p>BOXBLOCK(\d+)X<\/p>/g, (_, i) => boxes[+i]).replace(/BOXBLOCK(\d+)X/g, (_, i) => boxes[+i]);
    return html;
  }
  function mountWidgets(root) {
    root.querySelectorAll(".widget[data-widget]").forEach((el) => {
      const name = el.dataset.widget;
      const fn = window.DLW && window.DLW.registry[name];
      if (!fn) { el.innerHTML = '<div class="w-msg">위젯 "' + escapeHtml(name) + '"을(를) 찾지 못했습니다.</div>'; return; }
      try { fn(el); } catch (e) { console.error(e); el.innerHTML = '<div class="w-msg">위젯을 그리는 중 오류가 났습니다: ' + escapeHtml(String(e.message || e)) + "</div>"; }
    });
  }
  function render(md, container) {
    container.innerHTML = renderMarkdown(md);
    mountWidgets(container);
  }
  window.DLS_RENDER = { render, renderMarkdown, mountWidgets, escapeHtml };
})();
