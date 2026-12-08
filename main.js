// Theme toggle: follows the system until clicked, then remembers the choice.
(() => {
  const btn = document.getElementById("theme");
  const root = document.documentElement;
  const media = matchMedia("(prefers-color-scheme: dark)");
  const current = () => root.dataset.theme || (media.matches ? "dark" : "light");
  const label = () => {
    const next = current() === "dark" ? "light" : "dark";
    btn.setAttribute("aria-label", `Switch to ${next} theme`);
    btn.title = `Switch to ${next} theme`;
  };
  btn.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    // Picking the same side as the system clears the override, so system changes apply again.
    if (next === (media.matches ? "dark" : "light")) {
      delete root.dataset.theme;
      try { localStorage.removeItem("theme"); } catch (e) {}
    } else {
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
    }
    label();
  });
  media.addEventListener("change", label);
  label();
})();

// Email link, assembled here so the plain address isn't in the HTML for scrapers.
document.querySelectorAll("a.mail").forEach(a => {
  const addr = `${a.dataset.user}@${a.dataset.domain}`;
  a.href = `mailto:${addr}`;
  a.textContent = addr;
});

// Shelf: tabs with D-pad style arrow navigation and a sliding focus frame.
(() => {
  const shelf = document.getElementById("shelf");
  const panel = document.getElementById("panel");
  const frame = shelf.querySelector(".frame");
  const tiles = [...shelf.querySelectorAll(".tile")];
  const details = document.getElementById("details");

  function columns() {
    return getComputedStyle(shelf).gridTemplateColumns.split(" ").length;
  }

  function placeFrame(tile) {
    const inset = 6;
    frame.style.width = tile.offsetWidth + inset * 2 + "px";
    frame.style.height = tile.offsetHeight + inset * 2 + "px";
    frame.style.transform = `translate(${tile.offsetLeft - inset}px, ${tile.offsetTop - inset}px)`;
  }

  function render(tile) {
    const src = details.querySelector(`[data-for="${tile.dataset.key}"]`);
    const img = tile.querySelector("img");
    const art = tile.querySelector(".t-art");
    const shot = img
      ? `<div class="shot"><img src="${img.getAttribute("src")}" alt="Screenshot of ${tile.querySelector(".t-name").textContent}"></div>`
      : `<div class="shot type" aria-hidden="true"><span>${art.innerHTML}</span></div>`;
    panel.innerHTML = shot + `<div class="body">${src.innerHTML}</div>`;
    panel.setAttribute("aria-labelledby", tile.id);
  }

  function select(tile, focus = true) {
    tiles.forEach(t => {
      const on = t === tile;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
    });
    render(tile);
    placeFrame(tile);
    if (focus) {
      tile.focus({ preventScroll: true });
      tile.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }

  shelf.addEventListener("click", e => {
    const tile = e.target.closest(".tile");
    if (tile) select(tile);
  });

  shelf.addEventListener("keydown", e => {
    const i = tiles.indexOf(document.activeElement);
    if (i < 0) return;
    const cols = columns();
    const moves = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      ArrowDown: i + cols,
      ArrowUp: i - cols,
      Home: 0,
      End: tiles.length - 1,
    };
    if (!(e.key in moves)) return;
    const next = moves[e.key];
    e.preventDefault();
    if (next >= 0 && next < tiles.length) select(tiles[next]);
  });

  // Enter on a tile jumps to the panel's first link, like opening an app.
  shelf.addEventListener("keyup", e => {
    if (e.key === "Enter" && e.target.closest(".tile")) panel.querySelector("a")?.focus();
  });

  new ResizeObserver(() => placeFrame(tiles.find(t => t.tabIndex === 0))).observe(shelf);
  select(tiles[0], false);
})();
