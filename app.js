(function () {
  const DATA = window.GOOGLE_MAP_DATA;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const state = {
    view: "map",         // "map" | "grid"
    layout: "orbits",    // "orbits" | "categories"
    statusFilter: "all", // "all" | "included" | "native" | "official" | "partial" | "not_included"
    categoryFilter: "all",
    search: "",
    selectedId: null,
    hoveredId: null,
    transform: { x: 0, y: 0, scale: 0.74 },
    isDragging: false,
    dragStart: { x: 0, y: 0 }
  };

  // DOM Elements
  const mapSvg = document.getElementById("mapSvg");
  const mapCanvasWrap = document.getElementById("mapCanvasWrap");
  const mapTooltip = document.getElementById("mapTooltip");
  const cardsContainer = document.getElementById("cardsContainer");
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const statusFilters = document.getElementById("statusFilters");
  const categoryFilters = document.getElementById("categoryFilters");
  const zoomLabel = document.getElementById("zoomLabel");

  // Detail Panel Elements
  const detailEmpty = document.getElementById("detailEmpty");
  const detailContent = document.getElementById("detailContent");
  const detailBadge = document.getElementById("detailBadge");
  const detailCategory = document.getElementById("detailCategory");
  const detailName = document.getElementById("detailName");
  const detailTagline = document.getElementById("detailTagline");
  const detailDescription = document.getElementById("detailDescription");
  const detailAntigravityRole = document.getElementById("detailAntigravityRole");
  const detailPluginRow = document.getElementById("detailPluginRow");
  const detailPluginId = document.getElementById("detailPluginId");
  const detailCapabilities = document.getElementById("detailCapabilities");
  const detailRelated = document.getElementById("detailRelated");
  const quickPickButtons = document.getElementById("quickPickButtons");

  const categoryById = Object.fromEntries(DATA.categories.map((c) => [c.id, c]));

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function matchesFilters(product) {
    if (state.statusFilter === "included") {
      if (product.status !== "native" && product.status !== "official") return false;
    } else if (state.statusFilter !== "all" && product.status !== state.statusFilter) {
      return false;
    }

    if (state.categoryFilter !== "all" && product.category !== state.categoryFilter) {
      return false;
    }

    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      const haystack = [
        product.name,
        product.tagline,
        product.description,
        product.antigravityRole,
        product.pluginId || "",
        categoryById[product.category].name,
        ...(product.capabilities || [])
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  }

  function updateKPIs() {
    const all = DATA.products;
    const total = all.length;
    const nativeCount = all.filter((p) => p.status === "native").length;
    const officialCount = all.filter((p) => p.status === "official").length;
    const includedCount = nativeCount + officialCount;
    const partialCount = all.filter((p) => p.status === "partial").length;
    const notCount = all.filter((p) => p.status === "not_included").length;
    const pct = Math.round((includedCount / total) * 100);

    document.getElementById("kpiTotal").textContent = total;
    document.getElementById("kpiIncluded").textContent = `${includedCount} (${pct}%)`;
    document.getElementById("kpiIncludedSub").textContent = `${nativeCount} nativos · ${officialCount} plugins oficiales`;
    document.getElementById("kpiPartial").textContent = partialCount;
    document.getElementById("kpiNotIncluded").textContent = notCount;
    document.getElementById("kpiBar").style.width = `${pct}%`;
  }

  function renderCategoryFilters() {
    categoryFilters.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.className = "chip active";
    allBtn.dataset.category = "all";
    allBtn.textContent = "Todas las categorías";
    categoryFilters.appendChild(allBtn);

    DATA.categories.forEach((cat) => {
      const count = DATA.products.filter((p) => p.category === cat.id).length;
      const inc = DATA.products.filter(
        (p) => p.category === cat.id && (p.status === "native" || p.status === "official")
      ).length;
      const btn = document.createElement("button");
      btn.className = "chip";
      btn.dataset.category = cat.id;
      btn.innerHTML = `<span style="color:${cat.color}">${cat.icon}</span> ${cat.shortName} <span style="opacity:0.65">(${inc}/${count})</span>`;
      categoryFilters.appendChild(btn);
    });
  }

  function renderQuickPicks() {
    const picks = ["antigravity", "gemini-api", "gmail", "gcp", "firebase", "flutter", "looker", "alphagenome"];
    quickPickButtons.innerHTML = "";
    picks.forEach((id) => {
      const prod = DATA.products.find((p) => p.id === id);
      if (!prod) return;
      const btn = document.createElement("button");
      btn.className = "quick-btn";
      btn.textContent = prod.name;
      btn.addEventListener("click", () => selectProduct(prod.id));
      quickPickButtons.appendChild(btn);
    });
  }

  // ==================== LAYOUT CALCULATIONS ====================
  function computeOrbitPositions() {
    const positions = {};
    const groups = {
      native: DATA.products.filter((p) => p.status === "native"),
      official: DATA.products.filter((p) => p.status === "official"),
      partial: DATA.products.filter((p) => p.status === "partial"),
      not_included: DATA.products.filter((p) => p.status === "not_included")
    };

    const placeOnRing = (items, radius, angleOffset = -Math.PI / 2) => {
      const n = items.length;
      items.forEach((p, i) => {
        const angle = angleOffset + (i / n) * Math.PI * 2;
        positions[p.id] = {
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          anchorX: 0,
          anchorY: 0,
          radius: p.status === "native" ? 19 : p.status === "official" ? 15 : 13
        };
      });
    };

    // Ring 1: Native (4 items)
    placeOnRing(groups.native, 140, -Math.PI / 4);

    // Ring 2: Official (split into 2 clean sub-orbits so labels never collide)
    const offInner = groups.official.slice(0, 9);
    const offOuter = groups.official.slice(9);
    placeOnRing(offInner, 260, -Math.PI / 2);
    placeOnRing(offOuter, 355, -Math.PI / 2 + Math.PI / offOuter.length);

    // Ring 3: Partial (7 items)
    placeOnRing(groups.partial, 455, -Math.PI / 2 + 0.22);

    // Ring 4: Not included (split into 2 outer sub-orbits)
    const notInner = groups.not_included.slice(0, 15);
    const notOuter = groups.not_included.slice(15);
    placeOnRing(notInner, 555, -Math.PI / 2);
    placeOnRing(notOuter, 650, -Math.PI / 2 + Math.PI / Math.max(notOuter.length, 1));

    return { positions, hubs: [] };
  }

  function computeCategoryPositions() {
    const positions = {};
    const hubs = [];
    const cats = DATA.categories;
    const hubRadius = 350;

    cats.forEach((cat, idx) => {
      const baseAngle = -Math.PI / 2 + (idx / cats.length) * Math.PI * 2;
      const hx = Math.cos(baseAngle) * hubRadius;
      const hy = Math.sin(baseAngle) * hubRadius;
      const items = DATA.products.filter((p) => p.category === cat.id);
      const includedCount = items.filter((p) => p.status === "native" || p.status === "official").length;

      hubs.push({
        id: cat.id,
        name: cat.shortName,
        icon: cat.icon,
        color: cat.color,
        x: hx,
        y: hy,
        total: items.length,
        included: includedCount
      });

      // Sort so native & official appear closest / first
      const order = { native: 0, official: 1, partial: 2, not_included: 3 };
      const sorted = [...items].sort((a, b) => order[a.status] - order[b.status]);

      const localInner = sorted.slice(0, Math.min(7, sorted.length));
      const localOuter = sorted.slice(7);

      const placeCluster = (arr, r, offset) => {
        arr.forEach((p, i) => {
          const a = baseAngle - Math.PI * 0.65 + offset + (i / Math.max(arr.length, 1)) * Math.PI * 2;
          positions[p.id] = {
            x: hx + Math.cos(a) * r,
            y: hy + Math.sin(a) * r,
            anchorX: hx,
            anchorY: hy,
            radius: p.status === "native" ? 16 : p.status === "official" ? 14 : 12
          };
        });
      };

      placeCluster(localInner, 108, 0);
      if (localOuter.length) {
        placeCluster(localOuter, 178, 0.32);
      }
    });

    return { positions, hubs };
  }

  // ==================== RENDER MAP SVG ====================
  function renderMap() {
    mapSvg.innerHTML = "";
    const { width, height } = mapCanvasWrap.getBoundingClientRect();
    const cx = width / 2 || 480;
    const cy = height / 2 || 320;

    // Defs for glow filters
    const defs = el("defs", {}, mapSvg);
    const glow = el("filter", { id: "nodeGlow", x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs);
    el("feGaussianBlur", { stdDeviation: "4", result: "coloredBlur" }, glow);
    const merge = el("feMerge", {}, glow);
    el("feMergeNode", { in: "coloredBlur" }, merge);
    el("feMergeNode", { in: "SourceGraphic" }, merge);

    const rootG = el("g", { id: "mapViewport" }, mapSvg);
    applyTransform(rootG, cx, cy);

    const layoutData = state.layout === "orbits" ? computeOrbitPositions() : computeCategoryPositions();
    const { positions, hubs } = layoutData;

    // Background rings / guides
    const bgLayer = el("g", {}, rootG);
    if (state.layout === "orbits") {
      const rings = [
        { r: 140, label: "ÓRBITA 1 · NATIVO EN ANTIGRAVITY", color: "#4285F4", dashed: false },
        { r: 308, label: "ÓRBITA 2 · PLUGINS OFICIALES DE GOOGLE", color: "#34A853", dashed: false },
        { r: 455, label: "ÓRBITA 3 · INTEGRACIÓN PARCIAL / PARTNERS", color: "#FBBC05", dashed: true },
        { r: 602, label: "ÓRBITA 4 · NO INCLUIDOS EN ANTIGRAVITY AÚN", color: "#94A3B8", dashed: true }
      ];
      rings.forEach((ring) => {
        el("circle", {
          cx: 0,
          cy: 0,
          r: ring.r,
          class: `orbit-ring ${ring.dashed ? "orbit-ring-dashed" : ""}`,
          style: `stroke: ${ring.color}; stroke-opacity: 0.24;`
        }, bgLayer);

        const lbl = el("text", {
          x: 0,
          y: -ring.r - 8,
          class: "orbit-title",
          "text-anchor": "middle",
          style: `fill: ${ring.color};`
        }, bgLayer);
        lbl.textContent = ring.label;
      });
    } else {
      el("circle", { cx: 0, cy: 0, r: 350, class: "orbit-ring orbit-ring-dashed" }, bgLayer);
      hubs.forEach((h) => {
        el("line", {
          x1: 0,
          y1: 0,
          x2: h.x,
          y2: h.y,
          class: "edge-line",
          style: `stroke: ${h.color}; stroke-opacity: 0.25; stroke-width: 1.8;`
        }, bgLayer);
      });
    }

    // Edges layer
    const edgesLayer = el("g", {}, rootG);
    const matchingSet = new Set(DATA.products.filter(matchesFilters).map((p) => p.id));

    DATA.products.forEach((p) => {
      const pos = positions[p.id];
      const st = DATA.statuses[p.status];
      const isMatch = matchingSet.has(p.id);
      const isFocus = state.selectedId === p.id || state.hoveredId === p.id;
      const line = el("line", {
        x1: pos.anchorX,
        y1: pos.anchorY,
        x2: pos.x,
        y2: pos.y,
        class: `edge-line ${isFocus ? "highlighted" : ""}`,
        "data-edge-id": p.id,
        style: `stroke: ${st.color}; opacity: ${isFocus ? 0.95 : isMatch ? 0.22 : 0.04};`
      }, edgesLayer);
      line.dataset.baseOpacity = isMatch ? "0.22" : "0.04";
    });

    // Center Core
    const coreG = el("g", {}, rootG);
    el("circle", {
      cx: 0,
      cy: 0,
      r: 56,
      fill: "rgba(66, 133, 244, 0.14)",
      stroke: "#4285F4",
      "stroke-width": 1.6,
      "stroke-dasharray": "4 4"
    }, coreG);
    el("circle", {
      cx: 0,
      cy: 0,
      r: 42,
      fill: "#0f172a",
      stroke: "#4285F4",
      "stroke-width": 2.4,
      filter: "url(#nodeGlow)"
    }, coreG);
    const coreTitle = el("text", {
      x: 0,
      y: -4,
      "text-anchor": "middle",
      fill: "#ffffff",
      "font-size": "12",
      "font-weight": "800"
    }, coreG);
    coreTitle.textContent = "GOOGLE";
    const coreSub = el("text", {
      x: 0,
      y: 12,
      "text-anchor": "middle",
      fill: "#60a5fa",
      "font-size": "9.5",
      "font-weight": "700"
    }, coreG);
    coreSub.textContent = "× ANTIGRAVITY";

    // Category Hubs (only in categories layout)
    if (state.layout === "categories") {
      const hubsLayer = el("g", {}, rootG);
      hubs.forEach((h) => {
        const g = el("g", { transform: `translate(${h.x}, ${h.y})`, style: "cursor:pointer" }, hubsLayer);
        el("circle", {
          r: 36,
          fill: "var(--bg-elev)",
          stroke: h.color,
          "stroke-width": 2.2
        }, g);
        const t1 = el("text", { y: -4, class: "cat-hub-label" }, g);
        t1.textContent = h.name;
        const t2 = el("text", { y: 12, class: "cat-hub-sub" }, g);
        t2.textContent = `${h.included}/${h.total} incluidos`;
        g.addEventListener("click", (ev) => {
          ev.stopPropagation();
          state.categoryFilter = state.categoryFilter === h.id ? "all" : h.id;
          syncFilterUI();
          renderAll();
        });
      });
    }

    // Product Nodes
    const nodesLayer = el("g", {}, rootG);
    DATA.products.forEach((p) => {
      const pos = positions[p.id];
      const st = DATA.statuses[p.status];
      const cat = categoryById[p.category];
      const isMatch = matchingSet.has(p.id);
      const isSelected = state.selectedId === p.id;

      const g = el("g", {
        class: `node-group ${isMatch ? "" : "dimmed"} ${isSelected ? "selected" : ""}`,
        transform: `translate(${pos.x}, ${pos.y})`,
        "data-id": p.id
      }, nodesLayer);

      // Outer halo for included products
      if (p.status === "native" || p.status === "official" || isSelected) {
        el("circle", {
          r: pos.radius + (isSelected ? 8 : 5),
          fill: st.glow,
          opacity: isSelected ? 0.9 : 0.45
        }, g);
      }

      el("circle", {
        r: pos.radius,
        fill: st.color,
        stroke: isSelected ? "#ffffff" : "rgba(255,255,255,0.65)",
        "stroke-width": isSelected ? 3 : 1.5,
        class: "node-circle"
      }, g);

      const icon = el("text", { class: "node-icon", y: 0.5 }, g);
      icon.textContent = cat.icon;

      const label = el("text", {
        class: "node-label",
        y: pos.radius + 14
      }, g);
      label.textContent = p.name;

      g.addEventListener("mouseenter", (ev) => {
        state.hoveredId = p.id;
        highlightEdge(p.id, true);
        showTooltip(ev, p);
      });
      g.addEventListener("mousemove", (ev) => moveTooltip(ev));
      g.addEventListener("mouseleave", () => {
        state.hoveredId = null;
        highlightEdge(p.id, false);
        hideTooltip();
      });
      g.addEventListener("click", (ev) => {
        ev.stopPropagation();
        selectProduct(p.id);
      });
    });
  }

  function highlightEdge(productId, active) {
    const edge = mapSvg.querySelector(`[data-edge-id="${productId}"]`);
    if (!edge) return;
    if (active || state.selectedId === productId) {
      edge.classList.add("highlighted");
      edge.style.opacity = "0.95";
    } else {
      edge.classList.remove("highlighted");
      edge.style.opacity = edge.dataset.baseOpacity || "0.22";
    }
  }

  function applyTransform(viewportEl, cx, cy) {
    const vp = viewportEl || document.getElementById("mapViewport");
    if (!vp) return;
    const tx = cx + state.transform.x;
    const ty = cy + state.transform.y;
    vp.setAttribute("transform", `translate(${tx}, ${ty}) scale(${state.transform.scale})`);
    zoomLabel.textContent = `${Math.round(state.transform.scale * 100)}%`;
  }

  function refreshTransform() {
    const { width, height } = mapCanvasWrap.getBoundingClientRect();
    applyTransform(null, width / 2 || 480, height / 2 || 320);
  }

  function fitMapToView() {
    const { width, height } = mapCanvasWrap.getBoundingClientRect();
    const span = state.layout === "orbits" ? 1420 : 1220;
    const minDim = Math.min(width || 900, height || 620);
    const scale = Math.max(0.38, Math.min(1.0, (minDim - 44) / span));
    state.transform = { x: 0, y: 0, scale };
    refreshTransform();
  }

  // ==================== TOOLTIP ====================
  function showTooltip(ev, product) {
    const st = DATA.statuses[product.status];
    const cat = categoryById[product.category];
    mapTooltip.innerHTML = `
      <strong>${product.name}</strong>
      <div class="tt-status" style="color:${st.color}">
        <span class="swatch" style="background:${st.color}"></span>
        ${st.label} · ${cat.shortName}
      </div>
      <p>${product.antigravityRole}</p>
    `;
    mapTooltip.classList.remove("hidden");
    moveTooltip(ev);
  }

  function moveTooltip(ev) {
    const rect = mapCanvasWrap.getBoundingClientRect();
    let x = ev.clientX - rect.left + 16;
    let y = ev.clientY - rect.top + 16;
    const tw = mapTooltip.offsetWidth || 240;
    const th = mapTooltip.offsetHeight || 100;
    if (x + tw > rect.width - 12) x = ev.clientX - rect.left - tw - 16;
    if (y + th > rect.height - 12) y = ev.clientY - rect.top - th - 16;
    mapTooltip.style.left = `${Math.max(8, x)}px`;
    mapTooltip.style.top = `${Math.max(8, y)}px`;
  }

  function hideTooltip() {
    mapTooltip.classList.add("hidden");
  }

  // ==================== RENDER GRID VIEW ====================
  function renderGrid() {
    const list = DATA.products.filter(matchesFilters);
    document.getElementById("gridCount").textContent = `Mostrando ${list.length} de ${DATA.products.length} productos`;
    document.getElementById("visibleCountFooter").textContent = `${list.length} de ${DATA.products.length} productos visibles`;

    cardsContainer.innerHTML = "";
    if (!list.length) {
      cardsContainer.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:42px;color:var(--text-muted)">No hay productos que coincidan con estos filtros. Prueba limpiar la búsqueda o cambiar la categoría.</div>`;
      return;
    }

    const order = { native: 0, official: 1, partial: 2, not_included: 3 };
    list.sort((a, b) => order[a.status] - order[b.status] || a.name.localeCompare(b.name, "es"));

    list.forEach((p) => {
      const st = DATA.statuses[p.status];
      const cat = categoryById[p.category];
      const card = document.createElement("article");
      card.className = `product-card ${state.selectedId === p.id ? "selected" : ""}`;
      card.innerHTML = `
        <div class="card-top">
          <span class="card-cat"><span style="color:${cat.color}">${cat.icon}</span> ${cat.shortName}</span>
          <span class="status-pill pill-${p.status}">${st.shortLabel}</span>
        </div>
        <h3>${p.name}</h3>
        <p>${p.tagline}</p>
        <div class="card-caps">
          ${(p.capabilities || []).slice(0, 3).map((c) => `<span class="card-cap">${c}</span>`).join("")}
        </div>
      `;
      card.addEventListener("click", () => selectProduct(p.id));
      cardsContainer.appendChild(card);
    });
  }

  // ==================== DETAIL INSPECTOR ====================
  function selectProduct(id) {
    state.selectedId = id;
    const product = DATA.products.find((p) => p.id === id);
    if (!product) {
      detailEmpty.classList.remove("hidden");
      detailContent.classList.add("hidden");
      renderAll();
      return;
    }

    const st = DATA.statuses[product.status];
    const cat = categoryById[product.category];

    detailEmpty.classList.add("hidden");
    detailContent.classList.remove("hidden");

    detailBadge.className = `status-badge pill-${product.status}`;
    detailBadge.textContent = st.label;
    detailCategory.innerHTML = `<span style="color:${cat.color}">${cat.icon}</span> ${cat.name}`;
    detailName.textContent = product.name;
    detailTagline.textContent = product.tagline;
    detailDescription.textContent = product.description;
    detailAntigravityRole.textContent = product.antigravityRole;

    if (product.pluginId) {
      detailPluginRow.classList.remove("hidden");
      detailPluginId.textContent = product.pluginId;
    } else {
      detailPluginRow.classList.add("hidden");
    }

    detailCapabilities.innerHTML = (product.capabilities || [])
      .map((c) => `<span class="cap-chip">${c}</span>`)
      .join("");

    const related = DATA.products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 6);

    detailRelated.innerHTML = "";
    related.forEach((rel) => {
      const rst = DATA.statuses[rel.status];
      const btn = document.createElement("button");
      btn.className = "related-btn";
      btn.innerHTML = `<span class="swatch" style="background:${rst.color}"></span>${rel.name}`;
      btn.addEventListener("click", () => selectProduct(rel.id));
      detailRelated.appendChild(btn);
    });

    renderAll();
  }

  function syncFilterUI() {
    statusFilters.querySelectorAll(".chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.status === state.statusFilter);
    });
    categoryFilters.querySelectorAll(".chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.category === state.categoryFilter);
    });
  }

  function renderAll() {
    renderMap();
    renderGrid();
  }

  // ==================== EXPORT CSV ====================
  function exportCSV() {
    const rows = [
      ["Producto", "Categoría", "Estado en Antigravity", "ID Plugin", "Descripción", "Rol en Antigravity"]
    ];
    DATA.products.filter(matchesFilters).forEach((p) => {
      rows.push([
        p.name,
        categoryById[p.category].name,
        DATA.statuses[p.status].label,
        p.pluginId || "N/A",
        p.description,
        p.antigravityRole
      ]);
    });

    const csv = "\uFEFF" + rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mapa-google-antigravity.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    // View switcher
    document.querySelectorAll(".view-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.view;
        document.querySelectorAll(".view-btn").forEach((b) => {
          const active = b.dataset.view === state.view;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        document.getElementById("mapView").classList.toggle("active", state.view === "map");
        document.getElementById("gridView").classList.toggle("active", state.view === "grid");
        if (state.view === "map") {
          setTimeout(() => {
            renderMap();
            fitMapToView();
          }, 20);
        }
      });
    });

    // Layout switcher
    document.querySelectorAll("[data-layout]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.layout = btn.dataset.layout;
        document.querySelectorAll("[data-layout]").forEach((b) =>
          b.classList.toggle("active", b.dataset.layout === state.layout)
        );
        renderMap();
        fitMapToView();
      });
    });

    // Status filters
    statusFilters.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".chip");
      if (!btn) return;
      state.statusFilter = btn.dataset.status;
      syncFilterUI();
      renderAll();
    });

    // Category filters
    categoryFilters.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".chip");
      if (!btn) return;
      state.categoryFilter = btn.dataset.category;
      syncFilterUI();
      renderAll();
    });

    // Search
    searchInput.addEventListener("input", () => {
      state.search = searchInput.value;
      clearSearch.classList.toggle("hidden", !state.search);
      renderAll();
    });
    clearSearch.addEventListener("click", () => {
      searchInput.value = "";
      state.search = "";
      clearSearch.classList.add("hidden");
      renderAll();
      searchInput.focus();
    });

    // Close detail
    document.getElementById("closeDetailBtn").addEventListener("click", () => {
      selectProduct(null);
    });

    // Copy plugin ID
    document.getElementById("copyPluginBtn").addEventListener("click", async () => {
      const text = detailPluginId.textContent;
      try {
        await navigator.clipboard.writeText(text);
        const btn = document.getElementById("copyPluginBtn");
        btn.textContent = "¡Copiado!";
        setTimeout(() => (btn.textContent = "Copiar"), 1400);
      } catch {
        // Fallback ignore
      }
    });

    // Export CSV
    document.getElementById("exportBtn").addEventListener("click", exportCSV);

    // Theme toggle
    document.getElementById("themeToggle").addEventListener("click", () => {
      const root = document.documentElement;
      const isDark = root.getAttribute("data-theme") === "dark";
      root.setAttribute("data-theme", isDark ? "light" : "dark");
      document.getElementById("themeIconSun").classList.toggle("hidden", isDark);
      document.getElementById("themeIconMoon").classList.toggle("hidden", !isDark);
    });

    // Zoom controls
    document.getElementById("zoomInBtn").addEventListener("click", () => {
      state.transform.scale = Math.min(2.2, state.transform.scale * 1.18);
      refreshTransform();
    });
    document.getElementById("zoomOutBtn").addEventListener("click", () => {
      state.transform.scale = Math.max(0.32, state.transform.scale / 1.18);
      refreshTransform();
    });
    document.getElementById("resetViewBtn").addEventListener("click", fitMapToView);

    // Mouse Pan & Wheel Zoom
    mapCanvasWrap.addEventListener("mousedown", (ev) => {
      if (ev.target.closest(".node-group")) return;
      state.isDragging = true;
      mapCanvasWrap.classList.add("dragging");
      state.dragStart = {
        x: ev.clientX - state.transform.x,
        y: ev.clientY - state.transform.y
      };
    });

    window.addEventListener("mousemove", (ev) => {
      if (!state.isDragging) return;
      state.transform.x = ev.clientX - state.dragStart.x;
      state.transform.y = ev.clientY - state.dragStart.y;
      refreshTransform();
    });

    window.addEventListener("mouseup", () => {
      state.isDragging = false;
      mapCanvasWrap.classList.remove("dragging");
    });

    mapCanvasWrap.addEventListener(
      "wheel",
      (ev) => {
        ev.preventDefault();
        const factor = ev.deltaY < 0 ? 1.1 : 0.9;
        state.transform.scale = Math.max(0.32, Math.min(2.4, state.transform.scale * factor));
        refreshTransform();
      },
      { passive: false }
    );

    window.addEventListener("resize", () => {
      if (state.view === "map") {
        refreshTransform();
      }
    });
  }

  // ==================== INIT ====================
  updateKPIs();
  renderCategoryFilters();
  renderQuickPicks();
  bindEvents();
  renderAll();
  fitMapToView();
})();
