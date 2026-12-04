// Tables on phones: <div data-ui-mobile="cards|scroll|columns"> around a .ui-table-wrap. ui.css does
// the layout; this fills in what it can't:
// - cards: each cell gets its column's name (data-label) unless it has one, and the table keeps its
//   table roles for screen readers (some browsers drop them when a table is laid out as cards).
// - scroll: marks the box once it's been scrolled sideways (data-ui-scrolled), for a line along the
//   column that stays put.
// - columns: cells get their column's data-priority; when some are folded away, the first cell gets a
//   button that shows them in a row underneath (ui.css 2.4 or later, feature number 5).
// Rows your own code adds later get the same.
export function uiTables(root) {
  const doc = root.ownerDocument || root;
  const win = doc.defaultView || window;
  const NS = "http://www.w3.org/2000/svg";
  const version = () => parseFloat(win.getComputedStyle(doc.documentElement).getPropertyValue("--ui-version")) || 0;

  // A column's name as people see it: the heading without visually hidden text ("Actions").
  const label = (th) => {
    if (!th) return "";
    const c = th.cloneNode(true);
    for (const h of c.querySelectorAll(".ui-sr-only, .visually-hidden, .sr-only, [hidden]")) h.remove();
    return c.textContent.replace(/\s+/g, " ").trim();
  };
  // The heading cell for each column (colspan counted), from the last header row.
  const headers = (table) => {
    const row = table.tHead && table.tHead.rows[table.tHead.rows.length - 1];
    const out = [];
    if (row) for (const th of row.cells) for (let i = 0; i < (th.colSpan || 1); i++) out.push(th);
    return out;
  };
  const bodyRows = (table) => [...table.tBodies].flatMap((b) => [...b.rows]).filter((tr) => !tr.classList.contains("ui-table-details"));
  const eachCell = (table, fn) => {
    for (const tr of bodyRows(table)) {
      let col = 0;
      for (const td of tr.cells) {
        fn(td, col, tr);
        col += td.colSpan || 1;
      }
    }
  };
  const chevron = () => {
    const s = doc.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    const p = doc.createElementNS(NS, "path");
    p.setAttribute("d", "m9 18 6-6-6-6");
    s.appendChild(p);
    return s;
  };

  function setup(box) {
    box.setAttribute("data-ui-ready", "");
    const mode = box.getAttribute("data-ui-mobile");
    const wrap = box.firstElementChild;
    const table = box.querySelector("table");
    if (!table) return;
    let observer = null;

    function cards() {
      const ths = headers(table);
      table.setAttribute("role", "table");
      for (const g of [table.tHead, ...table.tBodies, table.tFoot]) if (g) g.setAttribute("role", "rowgroup");
      for (const tr of table.rows) tr.setAttribute("role", "row");
      if (table.tHead) for (const tr of table.tHead.rows) for (const th of tr.cells) th.setAttribute("role", "columnheader");
      eachCell(table, (td, col) => {
        td.setAttribute("role", td.tagName === "TH" ? "rowheader" : "cell");
        if (!td.hasAttribute("data-label") && (td.colSpan || 1) === 1) {
          const name = label(ths[col]);
          if (name) td.setAttribute("data-label", name);
        }
      });
    }

    function fold() {
      const ths = headers(table);
      eachCell(table, (td, col) => {
        const p = ths[col] && ths[col].getAttribute("data-priority");
        if (p && !td.hasAttribute("data-priority")) td.setAttribute("data-priority", p);
      });
      // The button needs the CSS that folds the columns: an older ui.css gets nothing.
      if (version() < 5) return;
      for (const tr of bodyRows(table)) {
        const cells = [...tr.cells];
        if (!cells.length || (cells.length === 1 && cells[0].colSpan > 1)) continue;
        const hidden = [];
        let col = 0;
        for (const td of cells) {
          // Folded by the CSS, not hidden on purpose (the column picker sets hidden).
          if (!td.hidden && win.getComputedStyle(td).display === "none") hidden.push([ths[col], td]);
          col += td.colSpan || 1;
        }
        // The first real cell: not a row's tick box (data table).
        const anchor = cells.find((c) => !c.querySelector("[data-ui-select]")) || cells[0];
        let btn = anchor.querySelector(":scope > .ui-table-more");
        if (!btn && hidden.length) {
          btn = doc.createElement("button");
          btn.type = "button";
          btn.className = "ui-table-more";
          btn.setAttribute("aria-expanded", "false");
          btn.setAttribute("aria-label", `Show more: ${anchor.textContent.replace(/\s+/g, " ").trim()}`);
          btn.appendChild(chevron());
          btn.addEventListener("click", () => {
            btn.setAttribute("aria-expanded", String(btn.getAttribute("aria-expanded") !== "true"));
            update();
          });
          anchor.prepend(btn);
        }
        if (!btn) continue;
        btn.hidden = !hidden.length;
        const next = tr.nextElementSibling;
        const shown = next && next.classList.contains("ui-table-details") ? next : null;
        if (!hidden.length) btn.setAttribute("aria-expanded", "false");
        if (btn.getAttribute("aria-expanded") !== "true") {
          if (shown) shown.remove();
          continue;
        }
        const row = shown || doc.createElement("tr");
        row.className = "ui-table-details";
        if (!row.id) row.id = `ui-more-${Math.random().toString(36).slice(2, 9)}`;
        btn.setAttribute("aria-controls", row.id);
        const td = doc.createElement("td");
        td.colSpan = Math.max(ths.length, cells.length);
        const dl = doc.createElement("dl");
        for (const [th, cell] of hidden) {
          const dt = doc.createElement("dt");
          dt.textContent = label(th);
          const dd = doc.createElement("dd");
          for (const n of cell.childNodes) dd.appendChild(n.cloneNode(true));
          dl.append(dt, dd);
        }
        td.appendChild(dl);
        row.replaceChildren(td);
        if (!shown) tr.after(row);
      }
    }

    function update() {
      if (mode === "cards") cards();
      if (mode === "columns") fold();
      // Our own changes aren't news.
      if (observer) observer.takeRecords();
    }

    if (mode === "scroll" && wrap) {
      const mark = () => wrap.toggleAttribute("data-ui-scrolled", Math.abs(wrap.scrollLeft) > 1);
      wrap.addEventListener("scroll", mark, { passive: true });
      mark();
    }
    if (mode !== "cards" && mode !== "columns") return;
    update();
    if (win.MutationObserver) {
      observer = new win.MutationObserver(update);
      observer.observe(table, { childList: true, subtree: true });
    }
    if (mode === "columns") {
      let pending = 0;
      const later = () => {
        if (!pending) pending = win.requestAnimationFrame(() => ((pending = 0), update()));
      };
      if (win.ResizeObserver) new win.ResizeObserver(later).observe(box);
      else win.addEventListener("resize", later);
    }
  }

  const scope = root.querySelectorAll ? root : doc;
  for (const box of scope.querySelectorAll("[data-ui-mobile]:not([data-ui-ready])")) setup(box);
}
