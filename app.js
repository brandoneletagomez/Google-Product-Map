(function () {
  const DATA = window.GOOGLE_MAP_DATA;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const state = {
    layout: "orbits",    // "orbits" (Órbita + Función) | "categories" (Clúster Funcional)
    statusFilter: "all", // "all" | "included" | "native" | "official" | "partial" | "not_included"
    categoryFilter: "all",
    search: "",
    selectedId: null,
    detailOpen: false,
    hoveredId: null,
    transform: { x: 0, y: 0, scale: 0.74 },
    isDragging: false,
    dragMoved: false,
    dragStart: { x: 0, y: 0 }
  };

  // DOM Elements
  const mainStage = document.getElementById("mainStage");
  const detailPanel = document.getElementById("detailPanel");
  const mapSvg = document.getElementById("mapSvg");
  const mapCanvasWrap = document.getElementById("mapCanvasWrap");
  const mapTooltip = document.getElementById("mapTooltip");
  const mapQuickCard = document.getElementById("mapQuickCard");
  const quickCardBadge = document.getElementById("quickCardBadge");
  const quickCardCat = document.getElementById("quickCardCat");
  const quickCardName = document.getElementById("quickCardName");
  const quickCardDesc = document.getElementById("quickCardDesc");
  const filterInfoTooltip = document.getElementById("filterInfoTooltip");
  const searchInput = document.getElementById("searchInput");
  const searchMatchBadge = document.getElementById("searchMatchBadge");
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

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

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
      const tokens = normalizeText(state.search.trim()).split(/\s+/).filter(Boolean);
      const haystack = normalizeText(
        [
          product.name,
          product.tagline,
          product.description,
          product.antigravityRole,
          product.pluginId || "",
          categoryById[product.category].name,
          categoryById[product.category].shortName,
          ...(product.capabilities || []),
          ...(product.hiddenTags || [])
        ].join(" ")
      );
      if (!tokens.every((token) => haystack.includes(token))) return false;
    }

    return true;
  }

  function updateKPIs() {
    const all = DATA.products;
    const total = all.length;
    const includedCount = all.filter((p) => p.status === "native" || p.status === "official").length;
    const pct = Math.round((includedCount / total) * 100);

    document.getElementById("kpiTotal").textContent = total;
    document.getElementById("kpiIncludedPct").textContent = `${pct}%`;
    document.getElementById("kpiIncludedSub").textContent = `${includedCount} de ${total}`;
    document.getElementById("kpiBar").style.width = `${pct}%`;
  }

  function updateSearchBadge(matchCount) {
    if (!state.search.trim()) {
      searchMatchBadge.classList.add("hidden");
      searchMatchBadge.textContent = "";
      return;
    }
    searchMatchBadge.classList.remove("hidden");
    if (matchCount === 0) {
      searchMatchBadge.textContent = "Sin coincidencias";
    } else if (matchCount === 1) {
      searchMatchBadge.textContent = "1 herramienta";
    } else {
      searchMatchBadge.textContent = `${matchCount} herramientas`;
    }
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
  // Orden sectorial y sub-funcional para que herramientas con funciones afines queden juntas
  const SECTOR_ORDER = ["ai", "dev", "search", "consumer", "hardware", "business", "workspace"];

  const FUNCTIONAL_ORDER = {
    ai: ["antigravity", "gemini", "gemini-api", "deepmind-media", "vertex-ai", "ai-studio", "notebooklm", "colab", "kaggle", "alphagenome", "science-suite"],
    dev: ["gcp", "gke", "bigquery-data", "looker", "firebase", "flutter", "android-cli", "play-console", "chrome-devtools", "angular", "golang", "maps-platform", "home-dev", "dev-knowledge"],
    search: ["google-search", "chrome", "scholar", "news", "finance", "translate", "flights", "google-maps-app", "waze", "earth"],
    consumer: ["youtube", "youtube-music", "google-tv", "photos", "play-store", "wallet"],
    hardware: ["android-os", "pixel", "wear-fitbit", "chromeos", "nest", "android-auto"],
    business: ["analytics", "search-console", "google-ads", "adsense", "business-profile", "merchant-center"],
    workspace: ["gdocs", "gsheets", "gslides", "gdrive", "gmail", "gchat", "gmeet", "gcalendar", "gtasks", "gkeep", "gcontacts", "gforms", "gsites", "gclassroom"]
  };

  function sortByFunctionalProximity(catId, items) {
    const orderList = FUNCTIONAL_ORDER[catId] || [];
    return [...items].sort((a, b) => {
      const ia = orderList.indexOf(a.id);
      const ib = orderList.indexOf(b.id);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
  }

  function computeOrbitPositions() {
    const positions = {};
    const sectors = [];

    // Pesos proporcionales para que sectores con más productos tengan más espacio angular
    const sectorWeights = SECTOR_ORDER.map((catId) => {
      const count = DATA.products.filter((p) => p.category === catId).length;
      const extra = catId === "dev" ? 2.5 : 0;
      return { catId, weight: Math.max(count + extra, 6.5) };
    });
    const totalWeight = sectorWeights.reduce((sum, s) => sum + s.weight, 0);

    // Empezamos en -PI/2 (12 en punto) y dejamos margen a cada lado de la frontera
    let currentAngle = -Math.PI / 2;
    const TWO_PI = Math.PI * 2;

    const ringSpecs = {
      native: { radii: [148], nodeRadius: 19 },
      official: { radii: [255, 345], radiiLarge: [232, 314, 396], nodeRadius: 15 },
      partial: { radii: [474], nodeRadius: 13.5 },
      not_included: { radii: [568, 656], nodeRadius: 12.5 }
    };

    sectorWeights.forEach(({ catId, weight }) => {
      const cat = categoryById[catId];
      const span = (weight / totalWeight) * TWO_PI;
      const startAngle = currentAngle;
      const endAngle = currentAngle + span;
      const midAngle = (startAngle + endAngle) / 2;
      currentAngle = endAngle;

      const catProducts = DATA.products.filter((p) => p.category === catId);
      const includedCount = catProducts.filter((p) => p.status === "native" || p.status === "official").length;

      sectors.push({
        id: cat.id,
        name: cat.shortName,
        icon: cat.icon,
        color: cat.color,
        startAngle,
        endAngle,
        midAngle,
        total: catProducts.length,
        included: includedCount
      });

      // Dentro de cada sector funcional, ubicamos cada esfera en su órbita de integración
      const pad = Math.min(0.11, span * 0.16);
      const usableStart = startAngle + pad;
      const usableEnd = endAngle - pad;
      const usableSpan = Math.max(0.08, usableEnd - usableStart);

      ["native", "official", "partial", "not_included"].forEach((status) => {
        const bucket = sortByFunctionalProximity(
          catId,
          catProducts.filter((p) => p.status === status)
        );
        if (!bucket.length) return;

        const spec = ringSpecs[status];
        let subArcs;
        if (status === "official" && bucket.length >= 9) {
          // 3 sub-arcos para sectores muy poblados (ej. Cloud & Dev con 11 oficiales)
          const rList = spec.radiiLarge;
          const a = Math.ceil(bucket.length / 3);
          const b = Math.ceil((bucket.length - a) / 2);
          subArcs = [
            { r: rList[0], items: bucket.slice(0, a) },
            { r: rList[1], items: bucket.slice(a, a + b) },
            { r: rList[2], items: bucket.slice(a + b) }
          ];
        } else if (spec.radii.length === 2 && bucket.length >= 4) {
          const split = Math.floor(bucket.length / 2);
          subArcs = [
            { r: spec.radii[0], items: bucket.slice(0, split) },
            { r: spec.radii[1], items: bucket.slice(split) }
          ];
        } else {
          const singleR =
            spec.radii.length === 2
              ? (spec.radii[0] + spec.radii[1]) / 2
              : spec.radii[0];
          subArcs = [{ r: singleR, items: bucket }];
        }

        subArcs.forEach((arc, arcIdx) => {
          const n = arc.items.length;
          if (!n) return;
          arc.items.forEach((p, i) => {
            // Distribuir uniformemente dentro del sector funcional
            const t = n === 1 ? 0.5 : (i + 0.5) / n;
            // Pequeño desplazamiento angular entre sub-arcos para que las etiquetas no se alineen encima
            const stagger = subArcs.length > 1 && n > 1 ? (arcIdx % 2 === 0 ? -0.015 : 0.015) : 0;
            const angle = usableStart + Math.max(0.05, Math.min(0.95, t + stagger)) * usableSpan;
            positions[p.id] = {
              x: Math.cos(angle) * arc.r,
              y: Math.sin(angle) * arc.r,
              anchorX: 0,
              anchorY: 0,
              radius: spec.nodeRadius
            };
          });
        });
      });
    });

    return { positions, hubs: [], sectors };
  }

  function computeCategoryPositions() {
    const positions = {};
    const hubs = [];
    const orderedCats = SECTOR_ORDER.map((id) => categoryById[id]);
    const hubRadius = 355;

    orderedCats.forEach((cat, idx) => {
      const baseAngle = -Math.PI / 2 + (idx / orderedCats.length) * Math.PI * 2;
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

      // Sort by integration closeness first, then functional proximity
      const order = { native: 0, official: 1, partial: 2, not_included: 3 };
      const funcOrder = FUNCTIONAL_ORDER[cat.id] || [];
      const sorted = [...items].sort(
        (a, b) =>
          order[a.status] - order[b.status] ||
          (funcOrder.indexOf(a.id) - funcOrder.indexOf(b.id))
      );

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

    return { positions, hubs, sectors: [] };
  }

  function describeSectorWedge(innerR, outerR, startAngle, endAngle) {
    const x1 = Math.cos(startAngle) * outerR;
    const y1 = Math.sin(startAngle) * outerR;
    const x2 = Math.cos(endAngle) * outerR;
    const y2 = Math.sin(endAngle) * outerR;
    const x3 = Math.cos(endAngle) * innerR;
    const y3 = Math.sin(endAngle) * innerR;
    const x4 = Math.cos(startAngle) * innerR;
    const y4 = Math.sin(startAngle) * innerR;
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return [
      `M ${x1} ${y1}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4} ${y4}`,
      "Z"
    ].join(" ");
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
    const { positions, hubs, sectors } = layoutData;

    // Background rings / functional sectors
    const bgLayer = el("g", {}, rootG);
    if (state.layout === "orbits") {
      // Soft colored wedges & divider rays for functional sectors
      sectors.forEach((sec) => {
        const isActiveCat = state.categoryFilter === "all" || state.categoryFilter === sec.id;
        el("path", {
          d: describeSectorWedge(72, 705, sec.startAngle, sec.endAngle),
          fill: sec.color,
          "fill-opacity": state.categoryFilter === sec.id ? "0.10" : isActiveCat ? "0.045" : "0.015",
          class: "sector-wedge"
        }, bgLayer);

        el("line", {
          x1: Math.cos(sec.startAngle) * 72,
          y1: Math.sin(sec.startAngle) * 72,
          x2: Math.cos(sec.startAngle) * 712,
          y2: Math.sin(sec.startAngle) * 712,
          class: "sector-ray"
        }, bgLayer);

        // Outer clickable functional sector label
        const lx = Math.cos(sec.midAngle) * 745;
        const ly = Math.sin(sec.midAngle) * 745;
        const secG = el("g", {
          transform: `translate(${lx}, ${ly})`,
          style: `opacity: ${isActiveCat ? 0.95 : 0.35};`
        }, bgLayer);

        const secTitle = el("text", {
          y: 0,
          class: "sector-label",
          style: `fill: ${sec.color};`
        }, secG);
        secTitle.textContent = `${sec.icon} ${sec.name}`;

        const secSub = el("text", {
          y: 15,
          class: "sector-label-sub"
        }, secG);
        secSub.textContent = `${sec.included}/${sec.total} integrados`;

        secG.addEventListener("click", (ev) => {
          ev.stopPropagation();
          state.categoryFilter = state.categoryFilter === sec.id ? "all" : sec.id;
          syncFilterUI();
          renderAll();
        });
      });

      const rings = [
        { r: 148, label: "ÓRBITA 1 · NATIVO", color: "#4285F4", dashed: false },
        { r: 315, label: "ÓRBITA 2 · OFICIAL", color: "#34A853", dashed: false },
        { r: 468, label: "ÓRBITA 3 · PARCIAL", color: "#FBBC05", dashed: true },
        { r: 615, label: "ÓRBITA 4 · NO INCLUIDO", color: "#94A3B8", dashed: true }
      ];
      rings.forEach((ring) => {
        el("circle", {
          cx: 0,
          cy: 0,
          r: ring.r,
          class: `orbit-ring ${ring.dashed ? "orbit-ring-dashed" : ""}`,
          style: `stroke: ${ring.color}; stroke-opacity: 0.24;`
        }, bgLayer);

        // Etiqueta en el corredor superior (12 en punto) entre Workspace e IA & Ciencia
        const lbl = el("text", {
          x: 0,
          y: -ring.r - 6,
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
    const hasActiveSearch = Boolean(state.search.trim());
    DATA.products.forEach((p) => {
      const pos = positions[p.id];
      const st = DATA.statuses[p.status];
      const cat = categoryById[p.category];
      const isMatch = matchingSet.has(p.id);
      const isSearchHit = hasActiveSearch && isMatch;
      const isSelected = state.selectedId === p.id;

      const g = el("g", {
        class: `node-group ${isMatch ? "" : "dimmed"} ${isSelected ? "selected" : ""} ${isSearchHit ? "search-hit" : ""}`,
        transform: `translate(${pos.x}, ${pos.y})`,
        "data-id": p.id
      }, nodesLayer);

      // Search hit highlight ring so matching tools stand out clearly on the map
      if (isSearchHit) {
        el("circle", {
          r: pos.radius + 11,
          class: "search-hit-ring"
        }, g);
      }

      // Outer halo for included products
      if (p.status === "native" || p.status === "official" || isSelected || isSearchHit) {
        el("circle", {
          r: pos.radius + (isSelected || isSearchHit ? 8 : 5),
          fill: st.glow,
          opacity: isSelected || isSearchHit ? 0.9 : 0.45
        }, g);
      }

      el("circle", {
        r: pos.radius,
        fill: st.color,
        stroke: isSelected || isSearchHit ? "#ffffff" : "rgba(255,255,255,0.65)",
        "stroke-width": isSelected ? 3 : isSearchHit ? 2.5 : 1.5,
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
        handleMapNodeClick(p.id);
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
    const span = state.layout === "orbits" ? 1680 : 1240;
    const minDim = Math.min(width || 900, height || 620);
    const scale = Math.max(0.30, Math.min(1.0, (minDim - 54) / span));
    state.transform = { x: 0, y: -6, scale };
    refreshTransform();
  }

  // ==================== TOOLTIP & QUICK MAP CARD ====================
  function showTooltip(ev, product) {
    const st = DATA.statuses[product.status];
    const cat = categoryById[product.category];
    mapTooltip.innerHTML = `
      <strong>${product.name}</strong>
      <div class="tt-status" style="color:${st.color}">
        <span class="swatch" style="background:${st.color}"></span>
        ${st.shortLabel} · ${cat.shortName}
      </div>
      <p>${product.tagline}</p>
    `;
    mapTooltip.classList.remove("hidden");
    moveTooltip(ev);
  }

  function showQuickCard(product) {
    const st = DATA.statuses[product.status];
    const cat = categoryById[product.category];
    quickCardBadge.className = `status-pill pill-${product.status}`;
    quickCardBadge.textContent = st.shortLabel;
    quickCardCat.innerHTML = `<span style="color:${cat.color}">${cat.icon}</span> ${cat.shortName}`;
    quickCardName.textContent = product.name;
    quickCardDesc.textContent = `${product.tagline}. ${product.description}`;
    mapQuickCard.classList.remove("hidden");
  }

  function hideQuickCard() {
    mapQuickCard.classList.add("hidden");
  }

  function handleMapNodeClick(id) {
    const product = DATA.products.find((p) => p.id === id);
    if (!product) return;
    state.selectedId = id;
    if (state.detailOpen) {
      populateDetailPanel(product);
      hideQuickCard();
    } else {
      showQuickCard(product);
    }
    renderAll();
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

  // ==================== VISIBLE COUNTS ====================
  function updateVisibleCounts() {
    const visibleCount = DATA.products.filter(matchesFilters).length;
    updateSearchBadge(visibleCount);
    document.getElementById("visibleCountFooter").textContent = `${visibleCount} de ${DATA.products.length} productos visibles`;
  }

  // ==================== DETAIL INSPECTOR ====================
  function populateDetailPanel(product) {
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
  }

  function closeDetailPanel() {
    state.detailOpen = false;
    state.selectedId = null;
    detailPanel.classList.add("hidden");
    mainStage.classList.add("detail-closed");
    detailEmpty.classList.remove("hidden");
    detailContent.classList.add("hidden");
    hideQuickCard();
    renderAll();
    setTimeout(refreshTransform, 20);
  }

  function selectProduct(id) {
    if (!id) {
      closeDetailPanel();
      return;
    }
    const product = DATA.products.find((p) => p.id === id);
    if (!product) {
      closeDetailPanel();
      return;
    }
    state.selectedId = id;
    state.detailOpen = true;
    hideQuickCard();
    detailPanel.classList.remove("hidden");
    mainStage.classList.remove("detail-closed");
    populateDetailPanel(product);
    renderAll();
    setTimeout(refreshTransform, 20);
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
    updateVisibleCounts();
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

  // ==================== 4-SECOND FILTER HOVER TOOLTIP ====================
  let filterHoverTimer = null;
  let activeHoverChip = null;

  function hideFilterInfoTooltip() {
    if (filterHoverTimer) {
      clearTimeout(filterHoverTimer);
      filterHoverTimer = null;
    }
    if (activeHoverChip) {
      activeHoverChip.classList.remove("hover-holding");
      activeHoverChip = null;
    }
    filterInfoTooltip.classList.add("hidden");
  }

  function showFilterInfoTooltip(chipEl, info, kindLabel) {
    filterInfoTooltip.innerHTML = `
      <div class="fit-header">
        <span>${info.title}</span>
        <span class="fit-badge">${kindLabel}</span>
      </div>
      <p>${info.text}</p>
    `;
    filterInfoTooltip.classList.remove("hidden");

    const rect = chipEl.getBoundingClientRect();
    const ttRect = filterInfoTooltip.getBoundingClientRect();
    const margin = 10;

    let left = rect.left + rect.width / 2 - ttRect.width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - ttRect.width - margin));

    let top = rect.bottom + 8;
    if (top + ttRect.height > window.innerHeight - margin) {
      top = Math.max(margin, rect.top - ttRect.height - 8);
    }

    filterInfoTooltip.style.left = `${left}px`;
    filterInfoTooltip.style.top = `${top}px`;
  }

  function bindFilterHoverHelp(container, kind) {
    const helpMap = (DATA.filterHelp && DATA.filterHelp[kind]) || {};
    const kindLabel = kind === "category" ? "Categoría" : "Filtro";

    container.addEventListener("pointerover", (ev) => {
      const chip = ev.target.closest(".chip");
      if (!chip || chip === activeHoverChip) return;

      hideFilterInfoTooltip();

      const key = kind === "category" ? chip.dataset.category : chip.dataset.status;
      const info = helpMap[key];
      if (!info) return;

      activeHoverChip = chip;
      // Trigger CSS 4-second subtle progress bar
      void chip.offsetWidth;
      chip.classList.add("hover-holding");

      filterHoverTimer = setTimeout(() => {
        if (activeHoverChip === chip) {
          showFilterInfoTooltip(chip, info, kindLabel);
        }
      }, 4000);
    });

    container.addEventListener("pointerout", (ev) => {
      const chip = ev.target.closest(".chip");
      if (!chip || chip !== activeHoverChip) return;
      if (ev.relatedTarget && chip.contains(ev.relatedTarget)) return;
      hideFilterInfoTooltip();
    });

    container.addEventListener("click", () => {
      hideFilterInfoTooltip();
    });
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    bindFilterHoverHelp(statusFilters, "status");
    bindFilterHoverHelp(categoryFilters, "category");
    window.addEventListener("scroll", hideFilterInfoTooltip, { passive: true });

    // Quick map card actions
    document.getElementById("closeQuickCardBtn").addEventListener("click", () => {
      state.selectedId = null;
      hideQuickCard();
      renderAll();
    });
    document.getElementById("openFullDetailBtn").addEventListener("click", () => {
      if (state.selectedId) {
        selectProduct(state.selectedId);
      }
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
      if (ev.target.closest(".node-group") || ev.target.closest(".map-quick-card")) return;
      state.isDragging = true;
      state.dragMoved = false;
      mapCanvasWrap.classList.add("dragging");
      state.dragStart = {
        x: ev.clientX - state.transform.x,
        y: ev.clientY - state.transform.y
      };
    });

    window.addEventListener("mousemove", (ev) => {
      if (!state.isDragging) return;
      const nextX = ev.clientX - state.dragStart.x;
      const nextY = ev.clientY - state.dragStart.y;
      if (Math.abs(nextX - state.transform.x) > 3 || Math.abs(nextY - state.transform.y) > 3) {
        state.dragMoved = true;
      }
      state.transform.x = nextX;
      state.transform.y = nextY;
      refreshTransform();
    });

    window.addEventListener("mouseup", () => {
      state.isDragging = false;
      mapCanvasWrap.classList.remove("dragging");
    });

    mapCanvasWrap.addEventListener("click", (ev) => {
      if (state.dragMoved) return;
      if (ev.target.closest(".node-group") || ev.target.closest(".map-quick-card")) return;
      if (!state.detailOpen && state.selectedId) {
        state.selectedId = null;
        hideQuickCard();
        renderAll();
      }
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
      refreshTransform();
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
