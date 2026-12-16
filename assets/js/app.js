(() => {
  'use strict';

  const DATA_URL = 'data/experimentos.json';

  const STATUS_META = {
    'Cumplió': { key: 'success', label: 'Cumplió', hex: '#81b29a' },
    'Cumplió parcial': { key: 'partial', label: 'Cumplió parcial', hex: '#f2cc8f' },
    'No cumplió': { key: 'fail', label: 'No cumplió', hex: '#e07a5f' },
  };

  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  const svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  const ICONS = {
    check: svg('<path d="m5 12.5 4.4 4.5L19 7"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    eye: svg('<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
    eyeOff: svg('<path d="m3 3 18 18"/><path d="M10.6 6.1A10.7 10.7 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3.2 3.9M6.5 7.3C4 9 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.4 0 2.7-.3 3.9-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    chevron: svg('<path d="m6 9 6 6 6-6"/>'),
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    image: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="m21 15-4.5-4.5L5 21"/>'),
    layers: svg('<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>'),
    alert: svg('<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>'),
    sparkles: svg('<path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z"/><path d="m19 15 .9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9L19 15Z"/>'),
    zoom: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2M11 8v6M8 11h6"/>'),
    route: svg('<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H14a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h5.5"/>'),
  };

  const state = {
    data: null,
    statusFilter: 'Todos',
    query: '',
    expanded: new Set(),
    lastFocused: null,
  };

  const $ = (selector, root = document) => root.querySelector(selector);

  const escapeHtml = (value = '') =>
    String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[char]));

  const getStatus = (status) =>
    STATUS_META[status] || { key: 'neutral', label: status || 'Sin dato', hex: '#f2cc8f' };

  const statusPill = (status, mini = false) => {
    const meta = getStatus(status);
    return `<span class="status-pill is-${meta.key}${mini ? ' status-pill--mini' : ''}">${escapeHtml(meta.label)}</span>`;
  };

  const parseFecha = (fecha) => {
    const match = /(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/.exec(fecha || '');
    if (!match) return { fecha: fecha || '—', hora: '—', iso: '' };
    const [, year, month, day, hour, minute, second] = match;
    return {
      fecha: `${Number(day)} ${MESES[Number(month) - 1] || month} ${year} · ${hour}:${minute}:${second}`,
      hora: `${hour}:${minute}:${second}`,
      iso: `${year}-${month}-${day}T${hour}:${minute}:${second}`,
    };
  };

  const getImage = (number) =>
    state.data?.meta?.imagenes?.find((image) => Number(image.numero) === Number(number)) || null;

  const computeStats = () => {
    const experiments = state.data?.experimentos || [];
    const total = experiments.length;
    const counts = { 'Cumplió': 0, 'Cumplió parcial': 0, 'No cumplió': 0 };
    experiments.forEach((experiment) => {
      counts[experiment.exito] = (counts[experiment.exito] || 0) + 1;
    });
    const pct = total ? Math.round((counts['Cumplió'] / total) * 100) : 0;
    const pctFail = total ? Math.round((counts['No cumplió'] / total) * 100) : 0;
    return { experiments, total, counts, pct, pctFail };
  };

  const resultFor = (experiment, imageNumber) =>
    (experiment.resultado || []).find((result) => Number(result.imagen) === Number(imageNumber));

  const matchesFilter = (experiment) =>
    state.statusFilter === 'Todos' || experiment.exito === state.statusFilter;

  const filteredExperiments = () => {
    const { experiments } = computeStats();
    const query = state.query.trim().toLowerCase();
    return experiments.filter((experiment) => {
      if (!matchesFilter(experiment)) return false;
      if (!query) return true;
      const haystack = [
        experiment.modelo?.nombre,
        experiment.modelo?.modelId,
        experiment.modelo?.proveedorLabel,
        experiment.modelo?.identidadOriginal,
        experiment.exito,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  };

  /* ---------- Hero ---------- */

  const renderHero = () => {
    const images = state.data.meta.imagenes || [];
    const { total, counts, pct } = computeStats();
    const formats = $('#hero-formats');
    if (formats) {
      formats.innerHTML = images
        .map((image) => `<span class="format-chip"><span class="format-chip__dot"></span>${escapeHtml(image.formato)}</span>`)
        .join('');
    }
    const mini = $('#hero-mini-stats');
    if (mini) {
      mini.innerHTML = `
        <div class="mini-stat">
          <span class="mini-stat__value">${total}</span>
          <span class="mini-stat__label">modelos probados</span>
        </div>
        <div class="mini-stat mini-stat--success">
          <span class="mini-stat__value">${counts['Cumplió']}</span>
          <span class="mini-stat__label">con visión · ${pct}%</span>
        </div>
        <div class="mini-stat mini-stat--fail">
          <span class="mini-stat__value">${counts['No cumplió']}</span>
          <span class="mini-stat__label">sin visión</span>
        </div>`;
    }
  };

  /* ---------- Stats ---------- */

  const renderStats = () => {
    const container = $('#stats-grid');
    if (!container) return;
    const { total, counts, pct, pctFail } = computeStats();
    const formats = (state.data.meta.imagenes || []).map((image) => image.formato).join(' · ');

    container.innerHTML = `
      <article class="stat-card stat-card--secondary">
        <span class="stat-card__icon">${ICONS.users}</span>
        <span class="stat-card__value">${total}</span>
        <span class="stat-card__label">Modelos probados</span>
        <span class="stat-card__note">${total} experimentos registrados en la bitácora.</span>
      </article>
      <article class="stat-card stat-card--success">
        <span class="stat-card__icon">${ICONS.eye}</span>
        <span class="stat-card__value">${pct}%</span>
        <span class="stat-card__label">Tasa de éxito</span>
        <span class="stat-card__note">${counts['Cumplió']} de ${total} modelos describieron las 4 imágenes.</span>
      </article>
      <article class="stat-card stat-card--danger">
        <span class="stat-card__icon">${ICONS.eyeOff}</span>
        <span class="stat-card__value">${counts['No cumplió']}</span>
        <span class="stat-card__label">Sin capacidad de visión</span>
        <span class="stat-card__note">${pctFail}% no pudo ver ninguna imagen y lo reportó.</span>
      </article>
      <article class="stat-card">
        <span class="stat-card__icon">${ICONS.image}</span>
        <span class="stat-card__value">${(state.data.meta.imagenes || []).length}</span>
        <span class="stat-card__label">Formatos de imagen</span>
        <span class="stat-card__note">${escapeHtml(formats)}.</span>
      </article>`;
  };

  /* ---------- Gráficos ---------- */

  const renderDonut = () => {
    const { total, counts, pct } = computeStats();
    const order = ['Cumplió', 'Cumplió parcial', 'No cumplió'];
    const radius = 68;
    const circumference = 2 * Math.PI * radius;
    const gap = total > 0 ? 4 : 0;
    let offset = 0;

    const segments = order
      .map((status) => {
        const meta = getStatus(status);
        const count = counts[status] || 0;
        const ratio = total ? count / total : 0;
        if (ratio <= 0) return '';
        const arc = ratio * circumference;
        const visibleArc = Math.max(arc - gap, 0);
        const dim = state.statusFilter !== 'Todos' && state.statusFilter !== status;
        const html = `<circle class="donut-segment${dim ? ' is-dim' : ''}" cx="90" cy="90" r="${radius}" fill="none" stroke="${meta.hex}" stroke-width="18" stroke-dasharray="${visibleArc.toFixed(2)} ${(circumference - visibleArc).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 90 90)" data-action="filter-status" data-status="${escapeHtml(status)}" role="button" tabindex="0" aria-label="${escapeHtml(status)}: ${count} modelos"></circle>`;
        offset += arc;
        return html;
      })
      .join('');

    const legend = order
      .map((status) => {
        const meta = getStatus(status);
        const count = counts[status] || 0;
        const countPct = total ? Math.round((count / total) * 100) : 0;
        const active = state.statusFilter === status;
        const dim = state.statusFilter !== 'Todos' && !active;
        return `<button type="button" class="legend-item${active ? ' is-active' : ''}${dim ? ' is-dim' : ''}" data-action="filter-status" data-status="${escapeHtml(status)}" aria-pressed="${active}">
          <span class="legend-item__swatch" style="--tone:${meta.hex}"></span>
          <span class="legend-item__label">${escapeHtml(status)}</span>
          <span class="legend-item__count">${count} · ${countPct}%</span>
        </button>`;
      })
      .join('');

    return `
      <div class="donut-layout">
        <div class="donut-wrap">
          <svg viewBox="0 0 180 180" role="img" aria-label="Distribución de resultados: ${counts['Cumplió']} cumplieron, ${counts['Cumplió parcial']} cumplieron parcialmente y ${counts['No cumplió']} no cumplieron">
            <circle cx="90" cy="90" r="${radius}" fill="none" stroke="rgba(244, 241, 222, 0.12)" stroke-width="18"></circle>
            ${segments}
          </svg>
          <div class="donut-center">
            <span class="donut-center__value">${pct}%</span>
            <span class="donut-center__label">Cumplió</span>
          </div>
        </div>
        <div class="donut-legend" role="group" aria-label="Leyenda de resultados">
          ${legend}
        </div>
      </div>`;
  };

  const renderBars = () => {
    const { experiments, total } = computeStats();
    const rows = experiments
      .map((experiment) => {
        const meta = getStatus(experiment.exito);
        const seen = Number(experiment.imagenesVistas) || 0;
        const totalImages = Number(experiment.totalImagenes) || (state.data.meta.imagenes || []).length || 4;
        const width = totalImages ? (seen / totalImages) * 100 : 0;
        const dim = state.statusFilter !== 'Todos' && experiment.exito !== state.statusFilter;
        const active = state.statusFilter !== 'Todos' && experiment.exito === state.statusFilter;
        return `<button type="button" class="bar-row${dim ? ' is-dim' : ''}${active ? ' is-active' : ''}" data-action="focus-model" data-model="${escapeHtml(experiment.id)}" title="Ver análisis de ${escapeHtml(experiment.modelo.nombre)}">
          <span class="bar-name">${escapeHtml(experiment.modelo.nombre)}</span>
          <span class="bar-track" aria-hidden="true"><span class="bar-fill bar-fill--${meta.key}" style="--bar:${width}%; --tone:${meta.hex}"></span></span>
          <span class="bar-value">${seen}/${totalImages}</span>
        </button>`;
      })
      .join('');

    if (!experiments.length) {
      return '<p class="empty-state">Todavía no hay experimentos registrados.</p>';
    }

    return `<div class="bar-list" role="list" aria-label="Imágenes analizadas por modelo en un total de ${total} modelos">${rows}</div>`;
  };

  const renderMatrix = () => {
    const { experiments } = computeStats();
    const images = state.data.meta.imagenes || [];

    if (!experiments.length) {
      return '<p class="empty-state">Todavía no hay experimentos registrados.</p>';
    }

    const cornerTop = '<span class="matrix-corner">Modelo</span>';
    const heads = images
      .map((image) => `<button type="button" class="matrix-head" data-action="open-image" data-image="${image.numero}" title="Ver imagen ${image.numero}">
        <img src="${escapeHtml(image.archivo)}" alt="" loading="lazy">
        <span class="matrix-head__name">Imagen ${image.numero}</span>
        <span class="matrix-head__format">${escapeHtml(image.formato)}</span>
      </button>`)
      .join('');
    const cornerTotal = '<span class="matrix-corner" style="text-align:center">Total</span>';

    const cells = experiments
      .map((experiment) => {
        const meta = getStatus(experiment.exito);
        const dim = state.statusFilter !== 'Todos' && experiment.exito !== state.statusFilter;
        const modelCell = `<button type="button" class="matrix-model${dim ? ' is-dim' : ''}" data-action="focus-model" data-model="${escapeHtml(experiment.id)}" style="--tone:${meta.hex}" title="Ver análisis de ${escapeHtml(experiment.modelo.nombre)}">
          <span class="matrix-model__dot"></span>
          <span class="matrix-model__name">${escapeHtml(experiment.modelo.nombre)}</span>
        </button>`;
        const imageCells = images
          .map((image) => {
            const result = resultFor(experiment, image.numero);
            const ok = Boolean(result && result.vista);
            return `<button type="button" class="matrix-cell matrix-cell--${ok ? 'ok' : 'fail'}${dim ? ' is-dim' : ''}" data-action="focus-model" data-model="${escapeHtml(experiment.id)}" aria-label="${escapeHtml(experiment.modelo.nombre)} en imagen ${image.numero}: ${ok ? 'pudo verla' : 'no pudo verla'}" title="${ok ? 'Pudo verla' : 'No pudo verla'}">
              ${ok ? ICONS.check : ICONS.x}
            </button>`;
          })
          .join('');
        return `${modelCell}${imageCells}<span class="matrix-score">${Number(experiment.imagenesVistas) || 0}/${Number(experiment.totalImagenes) || images.length}</span>`;
      })
      .join('');

    return `
      <div class="matrix-wrap">
        <div class="matrix" role="table" aria-label="Matriz de modelos por imagen">
          ${cornerTop}${heads}${cornerTotal}
          ${cells}
        </div>
      </div>
      <div class="matrix-key">
        <span>${ICONS.check} Pudo verla</span>
        <span>${ICONS.x} No pudo verla</span>
        <span>Haz clic en un encabezado para abrir la imagen</span>
      </div>`;
  };

  const renderTimeline = () => {
    const { experiments } = computeStats();
    if (!experiments.length) {
      return '<p class="empty-state">Todavía no hay experimentos registrados.</p>';
    }
    const items = experiments
      .map((experiment) => {
        const meta = getStatus(experiment.exito);
        const { hora, iso } = parseFecha(experiment.fechaInicio);
        const dim = state.statusFilter !== 'Todos' && experiment.exito !== state.statusFilter;
        return `<button type="button" class="timeline-item${dim ? ' is-dim' : ''}" data-action="focus-model" data-model="${escapeHtml(experiment.id)}">
          <time class="timeline-time" datetime="${escapeHtml(iso)}">${hora}</time>
          <span class="timeline-dot is-${meta.key}" aria-hidden="true"></span>
          <span class="timeline-model">${escapeHtml(experiment.modelo.nombre)}</span>
          <span class="timeline-badge">${statusPill(experiment.exito, true)}</span>
        </button>`;
      })
      .join('');
    return `<div class="timeline" aria-label="Cronología de experimentos">${items}</div>`;
  };

  const renderInsights = () => {
    const container = $('#insights-grid');
    if (!container) return;
    const { experiments, counts, total, pct } = computeStats();
    const images = state.data.meta.imagenes || [];

    const supportByImage = images.map((image) => ({
      formato: image.formato,
      numero: image.numero,
      count: experiments.filter((experiment) => resultFor(experiment, image.numero)?.vista).length,
    }));

    const allSame = supportByImage.length > 0 && supportByImage.every((item) => item.count === supportByImage[0].count);
    const formatText = allSame
      ? `Los ${supportByImage.length} formatos (${supportByImage.map((item) => item.formato).join(', ')}) se comportaron igual: ${supportByImage[0].count} de ${total} modelos pudieron verlos.`
      : supportByImage
          .map((item) => `Imagen ${item.numero} (${item.formato}): ${item.count}/${total}`)
          .join(' · ');

    const partialText = counts['Cumplió parcial'] === 0
      ? `Sin resultados parciales: los modelos que pudieron ver analizaron las 4 imágenes y los que no, fallaron en todas.`
      : `${counts['Cumplió parcial']} modelo(s) vieron solo una parte de las imágenes y no completaron las 4.`;

    const cards = [
      {
        tone: 'success',
        icon: ICONS.eye,
        title: 'Capacidad de visión',
        text: `${counts['Cumplió']} de ${total} modelos (${pct}%) describieron correctamente las 4 imágenes de la prueba.`,
      },
      {
        tone: 'secondary',
        icon: ICONS.image,
        title: 'Los formatos no fueron la barrera',
        text: formatText,
      },
      {
        tone: 'fail',
        icon: ICONS.eyeOff,
        title: 'Fallos explícitos',
        text: `${counts['No cumplió']} de ${total} modelos no tienen soporte de entrada de imágenes y reportaron "No pude ver…" en cada intento.`,
      },
      {
        tone: 'partial',
        icon: ICONS.sparkles,
        title: 'Todo o nada',
        text: partialText,
      },
    ];

    container.innerHTML = cards
      .map((card) => `<article class="insight-card is-${card.tone}">
        <h3 class="insight-card__title">${card.icon}${escapeHtml(card.title)}</h3>
        <p>${escapeHtml(card.text)}</p>
      </article>`)
      .join('');
  };

  const renderCharts = () => {
    const donut = $('#chart-donut');
    const bars = $('#chart-bars');
    const matrix = $('#chart-matrix');
    const timeline = $('#chart-timeline');
    if (donut) donut.innerHTML = renderDonut();
    if (bars) bars.innerHTML = renderBars();
    if (matrix) matrix.innerHTML = renderMatrix();
    if (timeline) timeline.innerHTML = renderTimeline();
    renderInsights();
  };

  /* ---------- Filtros y modelos ---------- */

  const renderFilters = () => {
    const container = $('#filter-chips');
    if (!container) return;
    const { total, counts } = computeStats();
    const options = [
      { status: 'Todos', count: total },
      { status: 'Cumplió', count: counts['Cumplió'] },
      { status: 'Cumplió parcial', count: counts['Cumplió parcial'] },
      { status: 'No cumplió', count: counts['No cumplió'] },
    ];
    container.innerHTML = options
      .map((option) => {
        const active = state.statusFilter === option.status;
        return `<button type="button" class="chip${active ? ' is-active' : ''}" data-action="filter-status" data-status="${escapeHtml(option.status)}" aria-pressed="${active}">
          ${escapeHtml(option.status)}
          <span class="chip__count">${option.count}</span>
        </button>`;
      })
      .join('');
  };

  const providerClass = (provider) => {
    if (provider === 'commandcode') return 'tag--commandcode';
    if (provider === 'opencode') return 'tag--opencode';
    return '';
  };

  const renderResultItem = (experiment, result) => {
    const image = getImage(result.imagen);
    const ok = Boolean(result.vista);
    const imageSrc = image?.archivo || '';
    const format = result.formato || image?.formato || '—';
    return `<div class="result-item${ok ? '' : ' result-item--fail'}">
      <button type="button" class="result-thumb" data-action="open-image" data-image="${result.imagen}" aria-label="Ampliar imagen ${result.imagen}">
        ${imageSrc ? `<img src="${escapeHtml(imageSrc)}" alt="Imagen ${result.imagen}" loading="lazy">` : ''}
      </button>
      <div>
        <div class="result-item__head">
          <span class="result-item__title">Imagen ${result.imagen}</span>
          <span class="result-item__format">${escapeHtml(format)}</span>
          <span class="result-item__state">${ok ? `${ICONS.check} Vista` : `${ICONS.x} No vista`}</span>
        </div>
        <p class="result-item__text">${escapeHtml(result.descripcion || 'Sin descripción registrada.')}</p>
      </div>
    </div>`;
  };

  const renderModels = () => {
    const grid = $('#models-grid');
    const empty = $('#models-empty');
    if (!grid) return;

    const list = filteredExperiments();
    if (!list.length) {
      grid.innerHTML = '';
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;

    grid.innerHTML = list
      .map((experiment) => {
        const model = experiment.modelo || {};
        const meta = getStatus(experiment.exito);
        const isOpen = state.expanded.has(experiment.id);
        const seen = Number(experiment.imagenesVistas) || 0;
        const totalImages = Number(experiment.totalImagenes) || (state.data.meta.imagenes || []).length || 4;
        const width = totalImages ? (seen / totalImages) * 100 : 0;
        const parsed = parseFecha(experiment.fechaInicio);
        const avatarIcon = meta.key === 'success' ? ICONS.eye : meta.key === 'fail' ? ICONS.eyeOff : ICONS.layers;
        const providerBadgeClass = providerClass(model.proveedor);
        const versionTag = model.version === 'No disponible'
          ? '<span class="tag">versión no disponible</span>'
          : model.version
            ? `<span class="tag">${escapeHtml(model.version)}</span>`
            : '';
        const resultsHtml = (experiment.resultado || [])
          .slice()
          .sort((a, b) => Number(a.imagen) - Number(b.imagen))
          .map((result) => renderResultItem(experiment, result))
          .join('');

        return `<article class="model-card is-${meta.key}" data-model-id="${escapeHtml(experiment.id)}" data-status="${escapeHtml(experiment.exito)}">
          <div class="model-card__head">
            <div class="model-card__identity">
              <span class="model-avatar" aria-hidden="true">${avatarIcon}</span>
              <div>
                <h3 class="model-name">${escapeHtml(model.nombre || 'Modelo sin nombre')}</h3>
                <div class="model-tags">
                  <span class="tag ${providerBadgeClass}" title="${model.proveedor === 'commandcode' ? 'Conectado desde Command Code vía API a OpenCode' : 'Ejecutado en OpenCode'}">${escapeHtml(model.proveedorLabel || 'Proveedor no indicado')}</span>
                  <span class="tag tag--mono">${escapeHtml(model.modelId || 'ID no indicado')}</span>
                  ${versionTag}
                </div>
              </div>
            </div>
            ${statusPill(experiment.exito)}
          </div>

          <p class="model-date">${ICONS.clock}<time datetime="${escapeHtml(parsed.iso)}" title="${escapeHtml(experiment.fechaInicio)}">${escapeHtml(parsed.fecha)}</time><span>· CDMX</span></p>

          <div class="model-progress" aria-label="${seen} de ${totalImages} imágenes analizadas">
            <span class="model-progress__track"><span class="model-progress__fill" style="--bar:${width}%"></span></span>
            <span class="model-progress__value">${seen}/${totalImages} imágenes</span>
          </div>

          <button type="button" class="details-toggle" data-action="toggle-model" data-model="${escapeHtml(experiment.id)}" aria-expanded="${isOpen}" aria-controls="details-${escapeHtml(experiment.id)}">
            <span class="details-toggle__label">${isOpen ? 'Ocultar análisis' : 'Ver análisis por imagen'}</span>
            ${ICONS.chevron}
          </button>

          <div class="model-details" id="details-${escapeHtml(experiment.id)}"${isOpen ? '' : ' hidden'}>
            ${resultsHtml}
            <p class="model-raw-id">Identidad registrada: ${escapeHtml(model.identidadOriginal || '—')}</p>
          </div>
        </article>`;
      })
      .join('');
  };

  /* ---------- Imágenes ---------- */

  const renderImages = () => {
    const container = $('#images-grid');
    if (!container) return;
    const images = state.data.meta.imagenes || [];
    const { experiments, total } = computeStats();

    container.innerHTML = images
      .map((image) => {
        const support = experiments.filter((experiment) => resultFor(experiment, image.numero)?.vista).length;
        const pct = total ? Math.round((support / total) * 100) : 0;
        const tone = support > 0 ? 'var(--success)' : 'var(--dim)';
        return `<article class="image-card">
          <button type="button" class="image-card__media" data-action="open-image" data-image="${image.numero}" aria-label="Abrir imagen ${image.numero}, formato ${escapeHtml(image.formato)}">
            <img src="${escapeHtml(image.archivo)}" alt="Imagen ${image.numero} de prueba en formato ${escapeHtml(image.formato)}" loading="lazy">
            <span class="image-card__overlay" aria-hidden="true"></span>
            <span class="image-card__number">Imagen ${image.numero}</span>
            <span class="image-card__format">${escapeHtml(image.formato)}</span>
            <span class="image-card__zoom">${ICONS.zoom} Comparar miradas</span>
          </button>
          <div class="image-card__body">
            <h3 class="image-card__title">${escapeHtml(image.nombre || `Imagen ${image.numero}`)}</h3>
            <p class="image-card__meta">
              <span>${escapeHtml(image.dimensiones || '—')} px</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(image.mime || '')}</span>
            </p>
            <div class="image-support">
              <div class="image-support__label">
                <span>Analizada por</span>
                <strong>${support} de ${total} modelos</strong>
              </div>
              <div class="image-support__track" aria-hidden="true">
                <span class="image-support__fill" style="--bar:${pct}%; --tone:${tone}"></span>
              </div>
            </div>
          </div>
        </article>`;
      })
      .join('');
  };

  /* ---------- Lightbox ---------- */

  const observationsGroup = (title, experiments, imageNumber, ok) => {
    if (!experiments.length) return '';
    const items = experiments
      .map((experiment) => {
        const result = resultFor(experiment, imageNumber);
        const meta = getStatus(experiment.exito);
        return `<article class="obs-item ${ok ? 'obs-item--ok' : 'obs-item--fail'}">
          <div class="obs-item__head">
            <h4 class="obs-item__name">${escapeHtml(experiment.modelo.nombre)}</h4>
            <span class="obs-item__provider">${escapeHtml(experiment.modelo.modelId || '')}</span>
            <span class="status-pill status-pill--mini is-${meta.key}">${escapeHtml(experiment.exito)}</span>
          </div>
          <p class="obs-item__text">${escapeHtml(result?.descripcion || 'Sin descripción registrada.')}</p>
        </article>`;
      })
      .join('');
    return `<h3 class="obs-group-title">${escapeHtml(title)} <span>${experiments.length}</span></h3>${items}`;
  };

  const buildLightbox = (imageNumber) => {
    const image = getImage(imageNumber);
    if (!image) return '';
    const { experiments, total } = computeStats();
    const withResult = experiments.filter((experiment) => resultFor(experiment, image.numero));
    const okExperiments = withResult.filter((experiment) => resultFor(experiment, image.numero)?.vista);
    const failExperiments = withResult.filter((experiment) => !resultFor(experiment, image.numero)?.vista);
    const imageCount = (state.data.meta.imagenes || []).length;

    return `<div class="lightbox-layout">
      <div class="lightbox-media">
        <img src="${escapeHtml(image.archivo)}" alt="Imagen ${image.numero} de prueba en formato ${escapeHtml(image.formato)}">
        <div class="lightbox-media__meta">
          <span class="tag tag--mono">${escapeHtml(image.nombre)}</span>
          <span class="tag tag--mono">${escapeHtml(image.formato)}</span>
          <span class="tag tag--mono">${escapeHtml(image.dimensiones)} px</span>
          <span class="tag tag--mono">${escapeHtml(image.mime || '')}</span>
        </div>
      </div>
      <div class="lightbox-info">
        <p class="lightbox-eyebrow">Imagen ${image.numero} de ${imageCount}</p>
        <h2 class="lightbox-title" id="lightbox-title">${escapeHtml(image.formato)} · ${escapeHtml(image.nombre || `Imagen ${image.numero}`)}</h2>
        <p class="lightbox-summary">${okExperiments.length} de ${total} modelos pudieron verla y describirla.${failExperiments.length ? ` ${failExperiments.length} no pudieron abrirla.` : ''}</p>
        ${observationsGroup('Lo que vieron', okExperiments, image.numero, true)}
        ${observationsGroup('No pudieron verla', failExperiments, image.numero, false)}
      </div>
    </div>`;
  };

  const openLightbox = (imageNumber) => {
    const modal = $('#lightbox');
    const content = $('#lightbox-content');
    if (!modal || !content) return;
    const image = getImage(imageNumber);
    if (!image) return;
    content.innerHTML = buildLightbox(Number(imageNumber));
    state.lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    const closeButton = $('.modal-close', modal);
    if (closeButton) {
      requestAnimationFrame(() => closeButton.focus());
    }
  };

  const closeLightbox = () => {
    const modal = $('#lightbox');
    const content = $('#lightbox-content');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (content) content.innerHTML = '';
    if (state.lastFocused instanceof HTMLElement && document.contains(state.lastFocused)) {
      state.lastFocused.focus({ preventScroll: true });
    }
    state.lastFocused = null;
  };

  /* ---------- Acciones e interacción ---------- */

  const setStatusFilter = (status) => {
    if (status !== 'Todos' && state.statusFilter === status) {
      state.statusFilter = 'Todos';
    } else {
      state.statusFilter = status || 'Todos';
    }
    renderFilters();
    renderCharts();
    renderModels();
  };

  const focusModel = (modelId) => {
    if (!modelId) return;
    state.statusFilter = 'Todos';
    state.query = '';
    const search = $('#model-search');
    if (search) search.value = '';
    state.expanded.add(modelId);
    renderFilters();
    renderCharts();
    renderModels();

    requestAnimationFrame(() => {
      const card = Array.from(document.querySelectorAll('.model-card')).find(
        (element) => element.dataset.modelId === modelId
      );
      if (!card) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      card.classList.remove('is-highlighted');
      void card.offsetWidth;
      card.classList.add('is-highlighted');
      window.setTimeout(() => card.classList.remove('is-highlighted'), 1500);
    });
  };

  const toggleModelDetails = (button) => {
    const card = button.closest('.model-card');
    const details = card ? $('.model-details', card) : null;
    if (!details) return;
    const modelId = button.dataset.model;
    const opening = details.hasAttribute('hidden');
    if (opening) {
      details.removeAttribute('hidden');
      state.expanded.add(modelId);
    } else {
      details.setAttribute('hidden', '');
      state.expanded.delete(modelId);
    }
    button.setAttribute('aria-expanded', String(opening));
    const label = $('.details-toggle__label', button);
    if (label) label.textContent = opening ? 'Ocultar análisis' : 'Ver análisis por imagen';
  };

  const renderAll = () => {
    renderHero();
    renderStats();
    renderCharts();
    renderFilters();
    renderModels();
    renderImages();
  };

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-action]') : null;
    if (!target) return;
    const { action } = target.dataset;
    if (action === 'filter-status') {
      setStatusFilter(target.dataset.status);
    } else if (action === 'focus-model') {
      event.preventDefault();
      focusModel(target.dataset.model);
    } else if (action === 'open-image') {
      openLightbox(Number(target.dataset.image));
    } else if (action === 'close-lightbox') {
      closeLightbox();
    } else if (action === 'toggle-model') {
      toggleModelDetails(target);
    }
  });

  document.addEventListener('keydown', (event) => {
    const modal = $('#lightbox');
    if (modal && !modal.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = Array.from(
          modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter((element) => !element.hasAttribute('hidden') && element.getClientRects().length > 0);
        if (focusable.length) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    }

    if (event.key === 'Enter' || event.key === ' ') {
      const active = document.activeElement;
      if (active instanceof Element && !active.matches('button, a, input, select, textarea')) {
        const actionTarget = active.closest('[data-action]');
        if (actionTarget) {
          event.preventDefault();
          actionTarget.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
      }
    }
  });

  const searchInput = $('#model-search');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      state.query = event.target.value || '';
      renderModels();
    });
  }

  /* ---------- Inicio ---------- */

  const showLoadError = (error) => {
    const status = $('#app-status');
    if (!status) return;
    status.hidden = false;
    status.classList.add('is-error');
    status.innerHTML = `
      <strong>No se pudieron cargar los resultados.</strong>
      Verifica que el sitio se sirva por HTTP (por ejemplo con <code>python3 -m http.server</code>)
      o que <code>data/experimentos.json</code> exista. Detalle: ${escapeHtml(error?.message || 'error desconocido')}`;
  };

  const init = async () => {
    try {
      const response = await fetch(DATA_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status} al leer ${DATA_URL}`);
      const data = await response.json();
      if (!data || !Array.isArray(data.experimentos)) {
        throw new Error('El JSON no tiene el formato esperado.');
      }
      state.data = data;
      renderAll();
      const status = $('#app-status');
      if (status) status.hidden = true;
    } catch (error) {
      showLoadError(error);
    }
  };

  init();
})();
