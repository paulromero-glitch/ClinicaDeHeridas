// ==========================================
// DASHBOARD PE-ID-01 - CLÍNICA DE HERIDAS
// AUTOCONTROL - PERSONAL DEL MISMO SERVICIO
// ==========================================

const $ = id => document.getElementById(id);

const esc = v => String(v ?? '').replace(
    /[&<>"']/g,
    c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c])
);

function normalizarTexto(valor) {
    return String(valor ?? '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ');
}

// ==========================================
// 01. SERVICIOS AUTORIZADOS
// ==========================================

const services = [
    'Salas de Cirugía',
    'UCI',
    'Hospitalización'
];

function normalizarServicio(valor) {
    const mapa = {
        'uci': 'UCI',
        'cuidado critico': 'UCI',
        '4': 'UCI',
        'hospitalizacion': 'Hospitalización',
        '5': 'Hospitalización',
        'salas de cirugia': 'Salas de Cirugía',
        '6': 'Salas de Cirugía'
    };

    return mapa[normalizarTexto(valor)] || '';
}

// ==========================================
// 02. EVALUADORES DEL MISMO SERVICIO
// ==========================================

const evaluadoresPorServicio = {
    'UCI': [
        'autocontrol cuidado critico',
        '1'
    ],
    'Hospitalización': [
        'autocontrol hospitalizacion',
        '2'
    ],
    'Salas de Cirugía': [
        'autocontrol salas de cirugia',
        '3'
    ]
};

const nombresEvaluadores = {
    'UCI': 'Autocontrol Cuidado Crítico',
    'Hospitalización': 'Autocontrol Hospitalización',
    'Salas de Cirugía': 'Autocontrol Salas de Cirugía'
};

// ==========================================
// 03. FILTRADO INICIAL DE REGISTROS
// ==========================================

const datosOriginales = Array.isArray(window.PE1167_DATA)
    ? window.PE1167_DATA
    : [];

const registrosAutocontrol = datosOriginales.filter(r =>
    [
        'autocontrol',
        'auto control',
        'auto-control',
        '1'
    ].includes(normalizarTexto(r.Tipo_Control))
);

const registrosPersonalServicio =
    registrosAutocontrol.filter(r =>
        [
            'personal del servicio',
            'personal del mismo servicio',
            '1'
        ].includes(normalizarTexto(r.Personal_Diligencia))
    );

const registrosServicios =
    registrosPersonalServicio.map(r => ({
        ...r,
        Servicio: normalizarServicio(r.Servicio)
    })).filter(r =>
        services.includes(r.Servicio)
    );

const all = registrosServicios.filter(r => {
    const evaluador = normalizarTexto(
        r.Evaluador_Autocontrol
    );

    return (
        evaluadoresPorServicio[r.Servicio] || []
    ).includes(evaluador);

}).map(r => ({
    ...r,
    Tipo_Control: 'Autocontrol',
    Personal_Diligencia: 'Personal del Servicio',
    Evaluador_Autocontrol: nombresEvaluadores[r.Servicio]
}));

// ==========================================
// 04. DIAGNÓSTICO DE REGISTROS
// ==========================================

console.log(
    '[PE1167] Registros originales:',
    datosOriginales.length
);

console.log(
    '[PE1167] Registros de autocontrol:',
    registrosAutocontrol.length
);

console.log(
    '[PE1167] Personal del servicio:',
    registrosPersonalServicio.length
);

console.log(
    '[PE1167] Servicios autorizados:',
    registrosServicios.length
);

console.log(
    '[PE1167] Evaluador del mismo servicio:',
    all.length
);

if (!all.length) {
    console.warn(
        '[PE1167] Ningún registro cumple todas las condiciones.'
    );
}

// ==========================================
// 05. ETIQUETAS
// ==========================================

const bradenLabels = {
    Percepcion_Sensorial: 'Percepción sensorial',
    Humedad: 'Humedad',
    Actividad_Fisica: 'Actividad física',
    Movilidad: 'Movilidad',
    Nutricion: 'Nutrición',
    Friccion: 'Fricción y deslizamiento',
    Total_Braden: 'Total riesgo LPP - Escala Braden'
};

const labels = {
    ...(window.PE1167_LABELS || {}),
    ...bradenLabels
};

// ==========================================
// 06. CRITERIOS DE ADHERENCIA PE-ID-01
// ==========================================

const criteriosAdherencia = [
    'Criterio_N',
    'Criterio_O',
    'Criterio_P',
    'Criterio_Q',
    'Criterio_R',
    'Criterio_Z',
    'Criterio_AD',
    'Criterio_AE',
    'Criterio_AF'
];

const positivos = new Set([
    'yes',
    'checked',
    'check',
    'si'
]);

const negativos = new Set([
    'no',
    'unchecked'
]);

// ==========================================
// 07. FÓRMULA DE ADHERENCIA
// ==========================================

function calcularAdherencia(
    registros,
    criterios = criteriosAdherencia
) {
    let numerador = 0;
    let denominador = 0;
    let excluidos = 0;

    for (const r of registros) {
        for (const k of criterios) {
            const v = normalizarTexto(r[k]);

            if (positivos.has(v)) {
                numerador++;
                denominador++;

            } else if (negativos.has(v)) {
                denominador++;

            } else {
                excluidos++;
            }
        }
    }

    return {
        numerador,
        denominador,
        excluidos,
        incumplimientos: denominador - numerador,
        porcentaje: denominador
            ? 100 * numerador / denominador
            : null
    };
}

// ==========================================
// 08. FORMATO DE ADHERENCIA
// ==========================================

function formatoAdherencia(a) {
    return a.porcentaje === null
        ? 'Sin evaluaciones'
        : a.porcentaje.toLocaleString('es-CO', {
            maximumFractionDigits: 2
        }) + '%';
}

// ==========================================
// 09. GRÁFICAS DE ADHERENCIA
// ==========================================

// Clasificación del total Braden (puntajes enteros de 6 a 23).
function clasificarBraden(valor) {
    const v = String(valor ?? '').trim();
    if (!v) return 'vacio';
    if (!/^\d+(?:[.,]0+)?$/.test(v)) return 'invalido';
    const n = Number(v.replace(',', '.'));
    if (!Number.isInteger(n) || n < 6 || n > 23) return 'invalido';
    return n <= 12 ? 'alto' : n <= 14 ? 'moderado' : n <= 18 ? 'bajo' : 'sin';
}

// Paleta del mapa de calor HUN; verde añadido para distinguir «Sin riesgo».
const nivelesBraden = [
    { id: 'alto', nombre: 'Riesgo alto', rango: '6–12', color: '#EF7D30' },
    { id: 'moderado', nombre: 'Riesgo moderado', rango: '13–14', color: '#A6A6A6' },
    { id: 'bajo', nombre: 'Riesgo bajo', rango: '15–18', color: '#FFC000' },
    { id: 'sin', nombre: 'Sin riesgo', rango: '19–23', color: '#70AD47' }
];

const criteriosIdentificacion = [
    'Criterio_N', 'Criterio_O', 'Criterio_P', 'Criterio_Q'
];

const criteriosBarreras = [
    'Criterio_R', 'Criterio_Z', 'Criterio_AD',
    'Criterio_AE', 'Criterio_AF'
];

// Etiquetas breves para lectura individual en gráficos compactos.
const nombresCriterios = {
    Criterio_N: 'Marcación en tablero',
    Criterio_O: 'Identificación en manilla',
    Criterio_P: 'Formato de recibo y entrega de turno',
    Criterio_Q: 'Tarjeta de administración de medicamentos',
    Criterio_R: 'Cambios posturales',
    Criterio_Z: 'Ropa limpia, seca y sin arrugas',
    Criterio_AD: 'Apósitos multicapa',
    Criterio_AE: 'Aditamentos liberadores de presión',
    Criterio_AF: 'Educación al paciente o familiar'
};

const nombreCriterio = k => nombresCriterios[k] || labels[k] || k;
const entero = n => n.toLocaleString('es-CO');
const porcentajeTexto = p => p === null ? '—' :
    p.toLocaleString('es-CO', { maximumFractionDigits: 2 }) + '%';

function resumenBraden(registros) {
    const grupos = { alto: [], moderado: [], bajo: [], sin: [] };
    let vacios = 0, invalidos = 0;
    for (const r of registros) {
        const nivel = clasificarBraden(r.Total_Braden);
        if (nivel === 'vacio') vacios++;
        else if (nivel === 'invalido') invalidos++;
        else grupos[nivel].push(r);
    }
    return {
        grupos,
        vacios,
        invalidos,
        total: registros.length - vacios - invalidos
    };
}

function nombreBraden(valor) {
    const nivel = clasificarBraden(valor);
    return nivelesBraden.find(n => n.id === nivel)?.nombre ||
        (nivel === 'vacio' ? 'Sin puntaje' : 'Puntaje inválido');
}

function miniDona(pct, color, texto, resto = '#e2e8f0') {
    const fondo = pct === null ? '#e2e8f0' :
        `conic-gradient(${color} 0% ${pct}%, ${resto} ${pct}% 100%)`;
    return `<div class="mini-donut" style="background:${fondo}" role="img" aria-label="${esc(texto)}">
        <div class="mini-donut-center"><strong>${esc(porcentajeTexto(pct))}</strong></div>
    </div>`;
}

function tarjetasBraden(resumen) {
    return `<div class="risk-card-grid">${nivelesBraden.map(nivel => {
        const n = resumen.grupos[nivel.id].length;
        const pct = resumen.total ? 100 * n / resumen.total : null;
        const detalle = `${nivel.nombre}: ${entero(n)} de ${entero(resumen.total)} registros válidos`;
        return `<article class="risk-card" style="--risk-color:${nivel.color}" aria-label="${esc(detalle)}">
            <h4><i class="risk-swatch"></i>${nivel.nombre}</h4>
            <small>${nivel.rango} puntos</small>
            ${miniDona(pct, nivel.color, detalle)}
            <strong class="risk-count">${entero(n)}</strong>
            <small>de ${entero(resumen.total)} válidos</small>
        </article>`;
    }).join('')}</div>`;
}

function notaBraden(resumen) {
    return `<p class="braden-excluded">Puntajes válidos: <strong>${entero(resumen.total)}</strong> · Sin puntaje: ${entero(resumen.vacios)} · Inválidos: ${entero(resumen.invalidos)}</p>`;
}

const aclaracionBraden =
    'Clasificación de Braden propuesta, pendiente de validación institucional. Los registros sin puntaje o con puntaje inválido no se clasifican como «Sin riesgo».';

function renderBraden(d) {
    const resumen = resumenBraden(d);
    $('visual').innerHTML = tarjetasBraden(resumen) + notaBraden(resumen);
    return 'Distribución sobre registros con puntaje válido, no pacientes únicos. ' + aclaracionBraden;
}

function celdaAdherenciaRiesgo(nivel, a, criterio) {
    const detalle = `${nombreCriterio(criterio)} · ${nivel.nombre}: ${entero(a.numerador)} de ${entero(a.denominador)} evaluaciones positivas; ${entero(a.excluidos)} excluidas`;
    return `<div class="risk-matrix-cell" style="--risk-color:${nivel.color}" tabindex="0" title="${esc(detalle)}">
        <div class="risk-cell-name"><i class="risk-swatch"></i>${nivel.nombre}</div>
        ${miniDona(a.porcentaje, '#1683ad', detalle, '#dc7777')}
        <strong class="risk-cell-count">${entero(a.numerador)} / ${entero(a.denominador)}</strong>
        <small>${a.porcentaje === null ? 'Sin evaluaciones' : 'Cumple / evaluados'}</small>
        <small class="risk-cell-excluded">${entero(a.excluidos)} sin respuesta válida</small>
    </div>`;
}

function renderAdherenciaPorRiesgo(d, criterios = criteriosAdherencia) {
    const resumen = resumenBraden(d);
    $('visual').innerHTML = `
        <div class="donut-legend">
            <span><i class="donut-good"></i> Cumple</span>
            <span><i class="donut-bad"></i> No cumple</span>
            <span><i class="donut-empty"></i> Sin evaluaciones</span>
        </div>
        <div class="risk-matrix">${criterios.map(k => `
            <section class="risk-matrix-row">
                <h4 title="${esc(labels[k] || nombreCriterio(k))}">${esc(nombreCriterio(k))}</h4>
                <div class="risk-matrix-cells">
                    ${nivelesBraden.map(nivel => {
                        const rr = resumen.grupos[nivel.id];
                        return celdaAdherenciaRiesgo(nivel, calcularAdherencia(rr, [k]), k);
                    }).join('')}
                </div>
            </section>`).join('')}
        </div>${notaBraden(resumen)}`;
    return 'Los encabezados identifican el riesgo con la paleta del mapa HUN. Las donas conservan azul para cumplimiento y rojo para incumplimiento. Numerador: respuestas positivas; denominador: respuestas positivas y negativas válidas de ese criterio y grupo. ' + aclaracionBraden;
}

function renderRiesgoPorServicio(d) {
    $('visual').innerHTML = services.map(servicio => {
        const resumen = resumenBraden(d.filter(r => r.Servicio === servicio));
        return `<section class="risk-service-group">
            <h4>${esc(servicio)}</h4>
            ${tarjetasBraden(resumen)}
            ${notaBraden(resumen)}
        </section>`;
    }).join('');
    return 'Cada servicio tiene su propio denominador: registros con puntaje Braden válido. ' + aclaracionBraden;
}

function tendenciaRiesgo(d) {
    const meses = new Map();
    for (const r of d) {
        const fecha = fechaValida(r.Fecha_Auditoria);
        if (!fecha) continue;
        const mes = fecha.slice(0, 7);
        if (!meses.has(mes)) meses.set(mes, []);
        meses.get(mes).push(r);
    }
    const resumenes = [...meses].sort(([a], [b]) => a.localeCompare(b))
        .map(([mes, registros]) => [mes, resumenBraden(registros)]);
    renderTendencia(nivelesBraden.map(nivel => ({
        nombre: nivel.nombre,
        color: nivel.color,
        items: resumenes.map(([mes, resumen]) => [
            mes, resumen.total ? 100 * resumen.grupos[nivel.id].length / resumen.total : null
        ])
    })));
    const resumen = resumenBraden(d.filter(r => fechaValida(r.Fecha_Auditoria)));
    return `Distribución mensual de Braden entre registros con fecha y puntaje válidos. Sin puntaje: ${entero(resumen.vacios)}; puntajes inválidos: ${entero(resumen.invalidos)}; sin fecha válida: ${entero(d.length - [...meses.values()].reduce((n, rr) => n + rr.length, 0))}. Los meses sin puntajes válidos no equivalen a 0%. ` + aclaracionBraden;
}

function renderAdherencia(items) {
    $('visual').innerHTML = items.map(([nombre, a]) => `
        <div class="service-row">

            <div class="service-line">
                <span>${esc(nombre)}</span>

                <strong>
                    ${formatoAdherencia(a)}
                </strong>
            </div>

            <div class="service-track">
                <div
                    class="service-fill"
                    style="width:${a.porcentaje ?? 0}%">
                </div>
            </div>

            <small>
                ${a.numerador} /
                ${a.denominador} criterios evaluados
                · ${a.excluidos} excluidos
            </small>

        </div>
    `).join('') ||
    '<div class="empty-state">Sin evaluaciones disponibles.</div>';
}

// ==========================================
// 10. ADHERENCIA MENSUAL
// ==========================================

// Gráficas de dona exclusivamente para adherencia por criterio.
function renderAdherenciaDonas(items) {
    const fmt = n => n.toLocaleString('es-CO');
    $('visual').innerHTML = `
        <div class="donut-legend">
            <span><i class="donut-good"></i> Cumple</span>
            <span><i class="donut-bad"></i> No cumple</span>
            <span><i class="donut-empty"></i> Sin evaluaciones</span>
        </div>
        <div class="donut-grid">
            ${items.map(([nombre, a]) => {
                const pct = a.porcentaje;
                const resultado = pct === null ? '—' : formatoAdherencia(a);
                const fondo = pct === null ? '#e2e8f0' :
                    `conic-gradient(#1683ad 0% ${pct}%, #dc7777 ${pct}% 100%)`;
                const detalle = `${nombre}: ${fmt(a.numerador)} cumplen, ${fmt(a.incumplimientos)} no cumplen, ${fmt(a.denominador)} evaluados, ${fmt(a.excluidos)} excluidos`;
                return `
                    <article class="donut-card" tabindex="0" aria-label="${esc(detalle)}">
                        <h4>${esc(nombre)}</h4>
                        <div class="donut-chart" style="background:${fondo}" role="img" aria-label="${esc(formatoAdherencia(a))}">
                            <div class="donut-center"><strong>${esc(resultado)}</strong><small>${pct === null ? 'Sin evaluaciones' : 'Adherencia'}</small></div>
                        </div>
                        <div class="donut-counts">
                            <span><i class="donut-good"></i> Cumple <b>${fmt(a.numerador)}</b></span>
                            <span><i class="donut-bad"></i> No cumple <b>${fmt(a.incumplimientos)}</b></span>
                        </div>
                        <small class="donut-note">${fmt(a.denominador)} evaluados · ${fmt(a.excluidos)} excluidos</small>
                        <div class="donut-tip" aria-hidden="true">${fmt(a.numerador)} cumplimientos / ${fmt(a.denominador)} evaluados<br>${fmt(a.incumplimientos)} incumplimientos</div>
                    </article>`;
            }).join('')}
        </div>`;
}

function adherenciaMensual(d) {
    const meses = new Map();

    for (const r of d) {
        const fecha = String(
            r.Fecha_Auditoria ?? ''
        ).slice(0, 10);

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
            continue;
        }

        const f = new Date(fecha + 'T00:00:00Z');

        if (
            !Number.isFinite(f.getTime()) ||
            f.toISOString().slice(0, 10) !== fecha
        ) {
            continue;
        }

        const mes = fecha.slice(0, 7);

        if (!meses.has(mes)) {
            meses.set(mes, []);
        }

        meses.get(mes).push(r);
    }

    return [...meses]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([mes, rr]) => [
            mes,
            calcularAdherencia(rr)
        ]);
}

// ==========================================
// 11. GRÁFICAS DE TENDENCIA SVG
// ==========================================

function renderTendencia(series, porcentaje = true) {

    const claves = [
        ...new Set(
            series.flatMap(
                s => s.items.map(([m]) => m)
            )
        )
    ].filter(m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m)).sort();

    if (
        !claves.length ||
        !series.some(
            s => s.items.some(
                ([, v]) => Number.isFinite(v)
            )
        )
    ) {
        $('visual').innerHTML = `
            <div class="empty-state">
                Sin evaluaciones disponibles
                para esta selección.
            </div>
        `;
        return;
    }

    // Completar meses intermedios.
    // Los meses sin información no equivalen a cero.

    const meses = [];

    let [anio, mes] = claves[0]
        .split('-')
        .map(Number);

    while (true) {
        const k = `${String(anio).padStart(4, '0')}-${String(mes).padStart(2, '0')}`;

        meses.push(k);

        if (k >= claves.at(-1)) break;

        if (++mes > 12) {
            mes = 1;
            anio++;
        }
    }

    const W = Math.max(
        760,
        meses.length * 78 + 100
    );

    const H = 350;

    const L = 65;
    const R = 35;
    const T = 30;
    const B = 60;

    const max = porcentaje
        ? 100
        : Math.max(
            4,
            Math.ceil(
                Math.max(
                    ...series.flatMap(
                        s => s.items.map(
                            ([, v]) => v ?? 0
                        )
                    )
                ) / 4
            ) * 4
        );

    const x = i => meses.length === 1
        ? (L + W - R) / 2
        : L + i * (W - L - R) / (meses.length - 1);

    const y = v =>
        H - B - v / max * (H - B - T);

    const fmt = v =>
        v.toLocaleString('es-CO', {
            maximumFractionDigits: 2
        }) + (porcentaje ? '%' : '');

    // Líneas horizontales y eje vertical.

    const grid = Array.from(
        { length: 5 },
        (_, i) => {
            const v = max * i / 4;

            return `
                <line
                    x1="${L}"
                    x2="${W - R}"
                    y1="${y(v)}"
                    y2="${y(v)}"
                    stroke="#dce5ed"
                    stroke-dasharray="4 4"
                />

                <text
                    x="${L - 10}"
                    y="${y(v) + 4}"
                    text-anchor="end"
                    fill="#52677c"
                    font-size="12">
                    ${fmt(v)}
                </text>
            `;
        }
    ).join('');

    // Etiquetas de los meses.

    const ticks = meses.map((m, i) => `
        <text
            x="${x(i)}"
            y="${H - B + 24}"
            text-anchor="middle"
            font-size="11"
            fill="#52677c">
            ${esc(m)}
        </text>
    `).join('');

    // Construcción de líneas independientes.

    const lines = series.map(s => {

        const map = new Map(s.items);

        let path = '';
        let started = false;
        let dots = '';

        meses.forEach((m, i) => {

            const v = map.get(m);

            if (!Number.isFinite(v)) {
                started = false;
                return;
            }

            path += `${started ? ' L' : ' M'} ${x(i)} ${y(v)}`;

            started = true;

            dots += `
                <circle class="trend-dot"
                    cx="${x(i)}" cy="${y(v)}" r="5"
                    fill="${s.color}" stroke="white" stroke-width="2"
                    tabindex="0" data-x="${x(i)}" data-y="${y(v)}"
                    data-name="${esc(s.nombre)}" data-month="${esc(m)}"
                    data-value="${esc(fmt(v))}"
                    aria-label="${esc(s.nombre)} · ${esc(m)}: ${esc(fmt(v))}" />
            `;
        });

        return `
            <path
                d="${path}"
                fill="none"
                stroke="${s.color}"
                stroke-width="3"
                stroke-linejoin="round"
                stroke-linecap="round"
            />

            ${dots}
        `;

    }).join('');

    // Leyenda de las gráficas.

    const leyenda = series.map(s => `
        <span style="
            display:inline-flex;
            align-items:center;
            gap:7px;
        ">
            <span style="
                width:22px;
                height:4px;
                background:${s.color};
                border-radius:3px;
            "></span>

            ${esc(s.nombre)}
        </span>
    `).join('');

    $('visual').innerHTML = `
        <div style="
            width:100%;
            overflow-x:auto;
        ">
            <svg
                role="img"
                aria-label="Evolución mensual"
                viewBox="0 0 ${W} ${H}"
                style="
                    display:block;
                    width:100%;
                    min-width:${W}px;
                    height:auto;
                ">

                ${grid}
                ${ticks}
                ${lines}
                <g class="trend-tooltip" visibility="hidden" pointer-events="none">
                    <rect width="140" height="62" rx="7" fill="#102b48" />
                    <text class="trend-name" x="70" y="14" text-anchor="middle" fill="#c3d3e4" font-size="10" />
                    <text class="trend-value" x="70" y="36" text-anchor="middle" fill="white" font-size="19" font-weight="800" />
                    <text class="trend-month" x="70" y="53" text-anchor="middle" fill="#c3d3e4" font-size="10" />
                </g>

            </svg>
        </div>

        <div style="
            display:flex;
            flex-wrap:wrap;
            justify-content:center;
            gap:18px;
            padding:12px;
        ">
            ${leyenda}
        </div>
    `;
    const svg = $('visual').querySelector('svg');
    const tooltip = svg.querySelector('.trend-tooltip');
    function mostrar(p) {
        const px = Number(p.dataset.x), py = Number(p.dataset.y);
        const tx = Math.max(4, Math.min(W - 144, px - 70));
        const ty = py >= 76 ? py - 72 : py + 10;
        tooltip.setAttribute('transform', `translate(${tx}, ${ty})`);
        tooltip.querySelector('.trend-name').textContent = p.dataset.name;
        tooltip.querySelector('.trend-value').textContent = p.dataset.value;
        tooltip.querySelector('.trend-month').textContent = p.dataset.month;
        tooltip.style.visibility = 'visible';
        tooltip.style.opacity = '1';
        p.style.r = '7px';
    }
    function ocultar(p) {
        tooltip.style.visibility = 'hidden';
        tooltip.style.opacity = '0';
        p.style.r = '5px';
    }
    svg.querySelectorAll('.trend-dot').forEach(p => {
        p.addEventListener('pointerenter', () => mostrar(p));
        p.addEventListener('pointerleave', () => ocultar(p));
        p.addEventListener('focus', () => mostrar(p));
        p.addEventListener('blur', () => ocultar(p));
        p.addEventListener('click', () => mostrar(p));
    });

}

// ==========================================
// 12. TENDENCIA DE ADHERENCIA POR SERVICIO
// ==========================================

function tendenciaAdherencia(d, comparar = false) {

    const colores = {
        'UCI': '#2563eb',
        'Hospitalización': '#15803d',
        'Salas de Cirugía': '#ea580c'
    };

    const serie = (nombre, registros, color) => ({
        nombre,
        color,
        items: adherenciaMensual(registros)
            .map(([m, a]) => [
                m,
                a.porcentaje
            ])
    });

    renderTendencia(
        comparar
            ? services.filter(
                s => d.some(r => r.Servicio === s)
            ).map(s =>
                serie(
                    s,
                    d.filter(r => r.Servicio === s),
                    colores[s]
                )
            )
            : [
                serie(
                    'Adherencia general',
                    d,
                    '#1683ad'
                )
            ]
    );
}

// ==========================================
// 13. GRUPOS DE VARIABLES
// ==========================================

const groups = {

    general: [
        ['__compare_count', 'Listas aplicadas por servicio'],
        ['__barriers', 'Barreras de prevención'],
        ['__identification', 'Identificación del riesgo'],
        ['Total_Braden', 'Escala de Braden'],
        ['__adherence', 'Adherencia general PE-ID-01'],
        ['__criteria_adherence', 'Adherencia por criterio'],
        ['__criteria_risk', 'Adherencia por criterio según categoría del riesgo']
    ],

    mensual: [
        [
            '__monthly_adherence',
            'Evolución mensual de adherencia PE-ID-01'
        ],
        [
            '__monthly_apps',
            'Listas aplicadas por mes'
        ],
        ['__monthly_risk', 'Evolución mensual del riesgo Braden'],
        ['__month', 'Pacientes por mes (requiere fecha y paciente)']
    ],

    comparativo: [
        [
            '__compare_monthly',
            'Evolución mensual de adherencia por servicio'
        ],
        [
            '__compare_count',
            'Aplicaciones por servicio'
        ],
        [
            '__compare_missing',
            'Campos vacíos por servicio'
        ],
        [
            '__compare_variable',
            'Comparación de respuestas por servicio'
        ],
        [
            '__compare_adherence',
            'Adherencia PE-ID-01 por servicio'
        ],
        ['__compare_risk', 'Distribución del riesgo Braden por servicio']
    ],

    riesgo: [
        [
            'Percepcion_Sensorial',
            'Percepción sensorial'
        ],
        [
            'Humedad',
            'Humedad'
        ],
        [
            'Actividad_Fisica',
            'Actividad física'
        ],
        [
            'Movilidad',
            'Movilidad'
        ],
        [
            'Nutricion',
            'Nutrición'
        ],
        [
            'Friccion',
            'Fricción y deslizamiento'
        ],
        [
            'Total_Braden',
            'Total riesgo LPP - Escala Braden'
        ]
    ],

    prevencion: [
        ['__barriers', 'Barreras de prevención'],
        ['__identification', 'Identificación del riesgo'],
        ['__barriers_risk', 'Barreras de prevención según riesgo Braden'],
        ...['N', 'O', 'P', 'Q'].map(k => [
            'Criterio_' + k,
            labels['Criterio_' + k] || nombreCriterio('Criterio_' + k)
        ]),
        ['Criterio_R', 'Cambios posturales · cumplimiento'],
        ['__postural_risk', 'Cambios posturales según riesgo Braden'],
        ...[
            ['S', 'Sedente en silla'],
            ['T', 'Cambia de posición de manera independiente'],
            ['U', 'No adherencia al paquete instruccional'],
            ['V', 'Deterioro hemodinámico'],
            ['W', 'Indicación médica'],
            ['X', 'Indicación quirúrgica'],
            ['Y', 'Otro motivo']
        ].map(([k, motivo]) => [
            'Criterio_' + k,
            'Motivo de no cumplimiento postural: ' + motivo
        ]),
        ...['Z', 'AA', 'AB', 'AC', 'AD', 'AE', 'AF'].map(k => [
            'Criterio_' + k,
            labels['Criterio_' + k] || nombreCriterio('Criterio_' + k)
        ])
    ],

    calidad: [
        [
            '__missing',
            'Datos vacíos por variable'
        ],
        [
            '__missingservice',
            'Datos vacíos por servicio'
        ],
        [
            '__missingrows',
            'Registros con campos vacíos'
        ],
        ['__braden_quality', 'Completitud de la escala Braden'],
        ['Tipo_Control', 'Tipo de control'],
        ['Evaluador_Autocontrol', 'Evaluador autocontrol'],
        ['Personal_Diligencia', 'Personal del mismo servicio'],
        ['Valoracion_Riesgos', 'Paquete instruccional a verificar (Valoración de Riesgos)']
    ]
};

let tab = 'general';

const dataKeys = Object.keys(
    all[0] || datosOriginales[0] || {}
).filter(
    k => k.startsWith('Criterio_') ||
    [
        'Tipo_Control',
        'Evaluador_Autocontrol',
        'Personal_Diligencia',
        'Valoracion_Riesgos'
    ].includes(k)
);

// ==========================================
// 14. OPCIONES DE FILTROS
// ==========================================

function options(id, key, registros = all) {

    const values = [
        ...new Set(
            registros.map(r => r[key]).filter(Boolean)
        )
    ].sort();

    const anterior = $(id).value;

    $(id).innerHTML =
        '<option value="">Todos</option>' +
        values.map(v => `
            <option value="${esc(v)}">
                ${esc(v)}
            </option>
        `).join('');

    if (values.includes(anterior)) {
        $(id).value = anterior;
    }
}

// ==========================================
// 15. AUTOCONTROL FIJO
// ==========================================

function iniciarControl() {

    $('control').innerHTML =
        '<option value="Autocontrol">Autocontrol</option>';

    $('control').value = 'Autocontrol';

    $('control').disabled = true;
}

// ==========================================
// 16. EVALUADORES SEGÚN SERVICIO
// ==========================================

function refreshEvaluators() {

    const servicio = $('service').value;

    const registros = all.filter(r =>
        !servicio || r.Servicio === servicio
    );

    options(
        'evaluator',
        'Evaluador_Autocontrol',
        registros
    );
}

// ==========================================
// 17. FILTRAR REGISTROS
// ==========================================

function fechaValida(valor) {
    const fecha = String(valor ?? '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return '';
    const f = new Date(fecha + 'T00:00:00Z');
    return Number.isFinite(f.getTime()) && f.toISOString().slice(0, 10) === fecha ? fecha : '';
}

// Promedios de adherencia por periodo, usando únicamente fechas válidas.
function promediosAdherencia(d) {
    const validos = d.filter(r => fechaValida(r.Fecha_Auditoria));
    const meses = adherenciaMensual(validos).filter(([, a]) => a.porcentaje !== null);
    const promedio = meses.length
        ? meses.reduce((sum, [, a]) => sum + a.porcentaje, 0) / meses.length
        : null;
    const grupos = new Map();
    for (const r of validos) {
        const anio = fechaValida(r.Fecha_Auditoria).slice(0, 4);
        if (!grupos.has(anio)) grupos.set(anio, []);
        grupos.get(anio).push(r);
    }
    const anuales = [...grupos].sort(([a], [b]) => a.localeCompare(b))
        .map(([anio, registros]) => [anio, calcularAdherencia(registros)]);
    return { promedio, meses: meses.length, anuales };
}

// Periodo de la vista «Listas aplicadas por mes».
// Los demás análisis mantienen sus rangos habituales.
const PERIODO_LISTAS_MENSUALES = {
    desde: '2026-01-01',
    hasta: '2027-12-31'
};

function periodoListasMensuales() {
    const { desde, hasta } = PERIODO_LISTAS_MENSUALES;
    const filtroDesde = $('from').value;
    const filtroHasta = $('to').value;
    return {
        desde: filtroDesde && filtroDesde > desde ? filtroDesde : desde,
        hasta: filtroHasta && filtroHasta < hasta ? filtroHasta : hasta
    };
}

function conteoListasMensuales(registros) {
    const { desde, hasta } = periodoListasMensuales();
    if (desde > hasta) return [];

    const meses = new Map();
    for (const r of registros) {
        const fecha = fechaValida(r.Fecha_Auditoria);
        if (!fecha || fecha < desde || fecha > hasta || !r.ID_Aplicacion) continue;
        const mes = fecha.slice(0, 7);
        if (!meses.has(mes)) meses.set(mes, new Set());
        meses.get(mes).add(r.ID_Aplicacion);
    }

    // Mostrar los meses del periodo seleccionado, sin inventar valores.
    const items = [];
    let [anio, mes] = desde.slice(0, 7).split('-').map(Number);
    const ultimo = hasta.slice(0, 7);
    while (true) {
        const clave = `${anio}-${String(mes).padStart(2, '0')}`;
        if (clave > ultimo) break;
        items.push([clave, meses.get(clave)?.size ?? null]);
        if (++mes > 12) {
            mes = 1;
            anio++;
        }
    }
    return items;
}

function rows(aplicarFechas = true) {

    let d = all.filter(r =>

        services.includes(r.Servicio) &&

        r.Tipo_Control === 'Autocontrol' &&

        r.Personal_Diligencia === 'Personal del Servicio' &&

        (
            !$('service').value ||
            r.Servicio === $('service').value
        ) &&

        (
            !$('evaluator').value ||
            r.Evaluador_Autocontrol === $('evaluator').value
        )
    );

    const a = $('from').value;
    const b = $('to').value;

    if (aplicarFechas && (a || b)) {
        d = d.filter(r => {
            const fecha = fechaValida(r.Fecha_Auditoria);
            return fecha && (!a || fecha >= a) && (!b || fecha <= b);
        });
    }

    if (aplicarFechas && $('variable').value === '__monthly_apps') {
        const { desde, hasta } = periodoListasMensuales();
        d = d.filter(r => {
            const fecha = fechaValida(r.Fecha_Auditoria);
            return fecha && fecha >= desde && fecha <= hasta;
        });
    }

    return d;
}

// ==========================================
// 18. GRÁFICAS DE BARRAS
// ==========================================

function renderBars(items, showPct = false) {

    const total = items.reduce(
        (s, x) => s + x[1],
        0
    );

    const max = Math.max(
        1,
        ...items.map(x => x[1])
    );

    $('visual').innerHTML = items.length

        ? items.map(([label, n]) => `

            <div class="barrow">

                <div
                    class="barlabel"
                    title="${esc(label)}">

                    ${esc(label)}

                </div>

                <div class="track">

                    <div
                        class="fill ${
                            label === 'Sin respuesta'
                                ? 'empty'
                                : ''
                        }"
                        style="width:${100 * n / max}%">
                    </div>

                </div>

                <div class="barvalue">

                    ${n}

                    ${showPct && total
                        ? ' · ' +
                            (100 * n / total).toFixed(1) +
                            '%'
                        : ''
                    }

                </div>

            </div>

        `).join('')

        : '<div class="empty-state">No hay registros para esta selección.</div>';
}

// ==========================================
// 19. CONTAR RESPUESTAS
// ==========================================

function counts(d, key) {

    const o = Object.create(null);

    d.forEach(r => {

        const v =
            String(r[key] ?? '').trim() ||
            'Sin respuesta';

        o[v] = (o[v] || 0) + 1;
    });

    return Object.entries(o).sort(
        (a, b) => b[1] - a[1]
    );
}

// ==========================================
// 20. RENDERIZAR DASHBOARD
// ==========================================

function render() {

    const d = rows();

    const key = $('variable').value;

    const datesMissing = !all.some(
        r => r.Fecha_Auditoria
    );

    let advertencia = '';

    if (!datosOriginales.length) {

        advertencia =
            'No se recibieron registros desde REDCap.';

    } else if (!registrosAutocontrol.length) {

        advertencia =
            'No se encontraron registros de autocontrol.';

    } else if (!registrosPersonalServicio.length) {

        advertencia =
            'No se encontraron registros de autocontrol realizados por personal del servicio.';

    } else if (!registrosServicios.length) {

        advertencia =
            'No se encontraron registros de los tres servicios autorizados.';

    } else if (!all.length) {

        advertencia =
            'No se encontraron registros cuyo evaluador corresponda al servicio auditado.';

    } else if (datesMissing) {

        advertencia =
            'No hay fechas de auditoría disponibles.';

    } else if (
        $('from').value &&
        $('to').value &&
        $('from').value > $('to').value
    ) {

        advertencia =
            'La fecha inicial no puede ser posterior a la fecha final.';

    } else if (!d.length) {

        advertencia =
            'No hay registros para los filtros seleccionados.';
    }

    $('datewarn').textContent = advertencia;

    $('apps').textContent = new Set(
        d.map(r => r.ID_Aplicacion).filter(Boolean)
    ).size;

    // Listas aplicadas es el único contador general.
    // El segundo bloque solo aparece cuando muestra un promedio diferente.
    const mensual = tab === 'mensual' || tab === 'comparativo';
    const bloquePromedio = $('records').closest('.kpi-item') || $('records').parentElement;
    if (bloquePromedio) {
        bloquePromedio.hidden = !mensual;
        bloquePromedio.style.display = mensual ? '' : 'none';
    }
    $('records-label').textContent = 'Promedio mensual de adherencia';
    $('annual-kpi').hidden = !mensual;
    if (mensual) {
        const p = promediosAdherencia(d);
        $('records').textContent = formatoAdherencia({ porcentaje: p.promedio });
        $('records-note').textContent = `${p.meses} ${p.meses === 1 ? 'mes evaluado' : 'meses evaluados'}`;
        $('annual-values').innerHTML = p.anuales.length
            ? p.anuales.map(([anio, a]) => `<div class="annual-result"><small>${esc(anio)}</small><strong>${esc(formatoAdherencia(a))}</strong></div>`).join('')
            : '<small>Sin evaluaciones</small>';
    } else {
        $('records').textContent = '';
        $('records-note').textContent = '';
        $('annual-values').textContent = '';
    }

    let foot =
        'Solo se incluyen autocontroles del personal del mismo servicio. Los datos vacíos no se consideran automáticamente incumplimientos.';

    // ======================================
    // CÁLCULO GENERAL DE ADHERENCIA
    // ======================================

    const adherencia = calcularAdherencia(d);

    for (const [id, valor] of Object.entries({

        adherenceKpi: formatoAdherencia(adherencia),

        numerator: adherencia.numerador,

        denominator: adherencia.denominador

    })) {

        if ($(id)) {
            $(id).textContent = valor;
        }
    }

    const nota =
        'Cálculo provisional: criterios cumplidos / ' +
        'criterios evaluados × 100. ' +
        'Únicamente autocontrol del personal del mismo servicio. ' +
        'Pendiente de validación institucional.';

    // ======================================
    // ADHERENCIA GENERAL
    // ======================================

    if (key === '__barriers' || key === '__identification') {
        const criterios = key === '__barriers' ? criteriosBarreras : criteriosIdentificacion;
        renderAdherenciaDonas(criterios.map(k => [
            nombreCriterio(k), calcularAdherencia(d, [k])
        ]));
        foot = nota + (key === '__identification'
            ? ' Se incluyen las cuatro verificaciones de identificación. La selección del paquete instruccional no equivale a cumplimiento.'
            : ' Se incluyen las cinco medidas preventivas consideradas en la fórmula.');
    }

    else if (key === '__criteria_risk') {
        foot = renderAdherenciaPorRiesgo(d);
    }

    else if (key === '__barriers_risk') {
        foot = renderAdherenciaPorRiesgo(d, criteriosBarreras);
    }

    else if (key === '__postural_risk') {
        foot = renderAdherenciaPorRiesgo(d, ['Criterio_R']);
    }

    else if (key === '__monthly_risk') {
        foot = tendenciaRiesgo(d);
    }

    else if (key === '__compare_risk') {
        foot = renderRiesgoPorServicio(d);
    }

    else if (key === '__braden_quality') {
        const resumen = resumenBraden(d);
        renderBars([
            ['Puntajes válidos', resumen.total],
            ['Sin puntaje', resumen.vacios],
            ['Puntajes inválidos', resumen.invalidos]
        ], true);
        foot = 'Completitud del puntaje total de Braden. Se consideran válidos los puntajes enteros de 6 a 23; los demás se excluyen de las categorías de riesgo.';
    }

    else if (key === '__adherence') {

        renderAdherencia([
            [
                'Adherencia general',
                adherencia
            ]
        ]);

        foot = nota;
    }

    // ======================================
    // ADHERENCIA POR CRITERIO
    // ======================================

    else if (key === '__criteria_adherence') {

        renderAdherenciaDonas(
            criteriosAdherencia.map(k => [
                nombreCriterio(k),
                calcularAdherencia(d, [k])
            ])
        );

        foot = nota;
    }

    // ======================================
    // ADHERENCIA MENSUAL - TENDENCIA
    // ======================================

    else if (key === '__monthly_adherence') {

        tendenciaAdherencia(d);

        foot = nota +
            ' Se agrupa por mes de auditoría; ' +
            'los meses sin registros no equivalen a 0%.';
    }

    // ======================================
    // COMPARATIVO MENSUAL POR SERVICIOS
    // ======================================

    else if (key === '__compare_monthly') {

        tendenciaAdherencia(d, true);

        foot = nota +
            ' Cada línea representa un servicio. ' +
            'Los meses sin evaluaciones interrumpen la línea.';
    }

    // ======================================
    // ADHERENCIA POR SERVICIO
    // ======================================

    else if (key === '__compare_adherence') {

        renderAdherencia(
            services.map(s => [
                s,
                calcularAdherencia(
                    d.filter(r => r.Servicio === s)
                )
            ])
        );

        foot = nota +
            ' Cada servicio tiene su propio numerador y denominador.';
    }

    // ======================================
    // LISTAS APLICADAS POR MES - TENDENCIA
    // ======================================

    else if (key === '__monthly_apps') {
        const items = conteoListasMensuales(d);

        if (!items.some(([, valor]) => Number.isFinite(valor))) {
            $('visual').innerHTML = `
                <div class="empty-state">
                    No hay listas aplicadas en el periodo 2026–2027
                    con los filtros seleccionados.
                </div>
            `;
        } else {
            renderTendencia([{
                nombre: 'Listas aplicadas',
                color: '#1683ad',
                items
            }], false);
        }

        foot = 'Periodo: 2026–2027. Se cuentan aplicaciones distintas de autocontrol por mes, no pacientes únicos. Los meses sin registros no muestran un valor; se respetan los filtros de fecha, servicio y evaluador.';
    }

    // ======================================
    // COMPARATIVO DE APLICACIONES
    // ======================================

    else if (key === '__compare_count') {

        renderBars(
            services.map(s => [
                s,
                new Set(
                    d.filter(r => r.Servicio === s)
                        .map(r => r.ID_Aplicacion)
                        .filter(Boolean)
                ).size
            ]),
            true
        );

        foot =
            'Comparación de listas de autocontrol aplicadas; no equivale a adherencia.';
    }

    // ======================================
    // CAMPOS VACÍOS POR SERVICIO
    // ======================================

    else if (key === '__compare_missing') {

        renderBars(
            services.map(s => [
                s,
                d.filter(r => r.Servicio === s)
                    .reduce(
                        (n, r) => n + dataKeys.filter(
                            k => !String(r[k] ?? '').trim()
                        ).length,
                        0
                    )
            ])
        );

        foot =
            'Cantidad de celdas vacías por servicio; las preguntas condicionales pueden no aplicar.';
    }

    // ======================================
    // COMPARACIÓN DE RESPUESTAS
    // ======================================

    else if (key === '__compare_variable') {

        const chosen =
            $('comparefield')?.value ||
            'Criterio_R';

        const subset = services.map(s => {

            const rr = d.filter(
                r => r.Servicio === s
            );

            const yes = rr.filter(r =>
                /^(yes|sí|si|checked|1)$/i.test(
                    String(r[chosen] ?? '').trim()
                )
            ).length;

            const no = rr.filter(r =>
                /^(no|unchecked|0)$/i.test(
                    String(r[chosen] ?? '').trim()
                )
            ).length;

            const blank = rr.filter(r =>
                !String(r[chosen] ?? '').trim()
            ).length;

            const other =
                rr.length - yes - no - blank;

            return `
                <div class="compare-row">

                    <strong>${esc(s)}</strong>

                    <div class="compare-values">

                        <span>
                            Sí / marcado: ${yes}
                        </span>

                        <span>
                            No / desmarcado: ${no}
                        </span>

                        <span>
                            Sin respuesta: ${blank}
                        </span>

                        <span>
                            Otros / no aplica: ${other}
                        </span>

                    </div>

                </div>
            `;
        });

        $('visual').innerHTML = `

            <label class="compare-selector">

                Variable para comparar

                <select id="comparefield">

                    ${dataKeys.map(k => `

                        <option
                            value="${esc(k)}"
                            ${k === chosen ? 'selected' : ''}>

                            ${esc(labels[k] || k)}

                        </option>

                    `).join('')}

                </select>

            </label>

            ${subset.join('')}

        `;

        $('comparefield').addEventListener(
            'change',
            render
        );

        foot =
            'Distribución descriptiva; las respuestas vacías no se consideran incumplimientos.';
    }

    // ======================================
    // PACIENTES POR MES
    // ======================================

    else if (key === '__month') {

        $('visual').innerHTML = `
            <div class="empty-state">

                No es posible calcular pacientes por mes
                sin fechas de auditoría e identificadores
                seudonimizados de paciente.

                No se mostrarán valores inventados.

            </div>
        `;

        foot =
            'Una lista aplicada no equivale necesariamente a un paciente único.';
    }

    // ======================================
    // ESCALA BRADEN
    // ======================================

    else if (key === 'Total_Braden') {
        foot = renderBraden(d);
    }

    else if (Object.hasOwn(bradenLabels, key)) {

        const available = d.filter(r =>
            String(r[key] ?? '').trim() !== ''
        );

        if (!d.length) {

            $('visual').innerHTML = `
                <div class="empty-state">
                    No hay registros para los filtros seleccionados.
                </div>
            `;

        } else if (!available.length) {

            $('visual').innerHTML = `
                <div class="empty-state">

                    <strong>
                        ${esc(bradenLabels[key])}
                    </strong>

                    <p>
                        No hay respuestas disponibles para
                        esta variable en los registros seleccionados.
                    </p>

                    <p>
                        Verifica que REDCap esté enviando
                        información para este campo.
                    </p>

                </div>
            `;

        } else {

            let items = counts(d, key);

            renderBars(items, true);
        }

        foot =
            `${available.length} de ${d.length} registros con respuesta. ` +
            'Los porcentajes se calculan sobre los registros seleccionados. ' +
            'No se deducen puntajes Braden a partir de otras respuestas.';
    }

    // ======================================
    // DATOS VACÍOS POR VARIABLE
    // ======================================

    else if (key === '__missing') {

        renderBars(
            dataKeys.map(k => [
                labels[k] || k,
                d.filter(r =>
                    !String(r[k] ?? '').trim()
                ).length
            ])
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20)
        );

        foot =
            'Se muestran las 20 variables con mayor número de celdas vacías. Algunas preguntas pueden ser condicionales.';
    }

    // ======================================
    // DATOS VACÍOS POR SERVICIO
    // ======================================

    else if (key === '__missingservice') {

        renderBars(
            services.map(s => [
                s,
                d.filter(r => r.Servicio === s)
                    .reduce(
                        (sum, r) => sum + dataKeys.filter(
                            k => !String(r[k] ?? '').trim()
                        ).length,
                        0
                    )
            ])
        );

        foot =
            'Número de celdas vacías, no número de pacientes. Las preguntas condicionales pueden no aplicar.';
    }

    // ======================================
    // REGISTROS CON CAMPOS VACÍOS
    // ======================================

    else if (key === '__missingrows') {

        renderBars(
            [
                [
                    'Con campos vacíos',
                    d.filter(r =>
                        dataKeys.some(k =>
                            !String(r[k] ?? '').trim()
                        )
                    ).length
                ],
                [
                    'Sin campos vacíos',
                    d.filter(r =>
                        dataKeys.every(k =>
                            String(r[k] ?? '').trim()
                        )
                    ).length
                ]
            ],
            true
        );
    }

    // ======================================
    // GRÁFICAS GENERALES
    // ======================================

    else {

        renderBars(counts(d, key), true);

        if (key === 'Servicio') {

            foot =
                'Solo se incluyen Salas de Cirugía, UCI y Hospitalización.';
        }

        if (key === 'Tipo_Control') {

            foot =
                'Solo se incluyen registros de Autocontrol.';
        }

        if (key === 'Personal_Diligencia') {

            foot =
                'Solo se incluyen registros diligenciados por personal del servicio.';
        }

        if (key === 'Evaluador_Autocontrol') {

            foot =
                'El evaluador debe corresponder al mismo servicio auditado.';
        }
    }

    // ======================================
    // ACTUALIZAR INFORMACIÓN DE LA GRÁFICA
    // ======================================

    $('foot').textContent = foot;

    // Se elimina la llamada al panel lateral
    // renderService(d).

    $('charttitle').textContent =
        $('variable').selectedOptions[0]?.textContent ||
        'Resultados';

    $('chartdesc').textContent = ({
        '__compare_count': 'Aplicaciones distintas por servicio',
        '__monthly_apps': 'Listas aplicadas por mes · 2026–2027',
        '__barriers': 'Cumplimiento individual de las medidas preventivas',
        '__identification': 'Cumplimiento de la identificación del riesgo',
        'Total_Braden': 'Distribución de registros según el puntaje total de Braden',
        '__criteria_risk': 'Cada criterio en las cuatro categorías de riesgo',
        '__barriers_risk': 'Medidas preventivas en las cuatro categorías de riesgo',
        '__postural_risk': 'Cumplimiento de cambios posturales según riesgo',
        '__monthly_risk': 'Proporción mensual de registros con puntaje Braden válido',
        '__compare_risk': 'Distribución porcentual dentro de cada servicio',
        '__braden_quality': 'Puntajes válidos, faltantes e inválidos'
    })[key] || 'Autocontrol realizado por personal del mismo servicio';

    // ======================================
    // TABLA DE REGISTROS
    // ======================================

    const q = $('search').value
        .trim()
        .toLowerCase();

    $('tbody').innerHTML = d.filter(r =>

        !q ||

        [
            r.ID_Aplicacion,
            r.Evaluador_Autocontrol,
            r.Servicio
        ].some(v =>
            String(v || '').toLowerCase().includes(q)
        )

    )

    .slice(0, 100)

    .map(r => {

        let value;
        if (['__barriers', '__identification', '__criteria_risk', '__barriers_risk', '__postural_risk'].includes(key)) {
            const criterios = ['__barriers', '__barriers_risk'].includes(key) ? criteriosBarreras :
                key === '__identification' ? criteriosIdentificacion :
                key === '__postural_risk' ? ['Criterio_R'] : criteriosAdherencia;
            const a = calcularAdherencia([r], criterios);
            value = formatoAdherencia(a);
            if (['__criteria_risk', '__barriers_risk', '__postural_risk'].includes(key)) {
                value = nombreBraden(r.Total_Braden) + ' · ' + value;
            }
        } else if (['Total_Braden', '__monthly_risk', '__compare_risk', '__braden_quality'].includes(key)) {
            value = nombreBraden(r.Total_Braden);
            if (String(r.Total_Braden ?? '').trim()) value += ' · ' + String(r.Total_Braden) + ' puntos';
        } else if (['__adherence', '__criteria_adherence', '__monthly_adherence', '__compare_adherence', '__compare_monthly'].includes(key)) {
            value = formatoAdherencia(calcularAdherencia([r]));
        } else if (key === '__compare_count') {
            value = r.Servicio;
        } else if (key === '__monthly_apps') {
            value = fechaValida(r.Fecha_Auditoria).slice(0, 7);
        } else {
            value = String(r[key] ?? '').trim();
        }

        return `

            <tr>

                <td>
                    ${esc(r.ID_Aplicacion)}
                </td>

                <td>
                    ${esc(r.Servicio)}
                </td>

                <td>
                    Autocontrol
                </td>

                <td>
                    ${esc(r.Evaluador_Autocontrol)}
                </td>

                <td class="${!value ? 'muted' : ''}">
                    ${esc(value || 'Sin respuesta')}
                </td>

            </tr>

        `;

    })

    .join('') ||

    '<tr><td colspan="5">Sin registros</td></tr>';
}

// ==========================================
// 21. TÍTULOS DE LAS SECCIONES
// ==========================================

const titles = {

    mensual: [
        'Adherencia por mes',
        'Seguimiento mensual del autocontrol PE-ID-01'
    ],

    comparativo: [
        'Comparativo de servicios',
        'Análisis entre Salas de Cirugía, UCI y Hospitalización'
    ],

    general: [
        'Resumen general',
        'Autocontrol asistencial realizado por personal del mismo servicio'
    ],

    riesgo: [
        'Valoración del riesgo',
        'Escala Braden y valoración de riesgos'
    ],

    prevencion: [
        'Prevención y cuidado',
        'Medidas preventivas, cambios posturales y motivos de incumplimiento'
    ],

    calidad: [
        'Calidad de datos',
        'Completitud de registros y respuestas faltantes'
    ]
};

// ==========================================
// 22. CAMBIO DE PESTAÑAS
// ==========================================

function setTab(t) {

    // Compatibilidad con referencias anteriores a la pestaña postural.
    if (t === 'postural') t = 'prevencion';

    if (!groups[t]) return;

    tab = t;

    document.querySelectorAll('[data-tab]').forEach(b => {

        b.classList.toggle(
            'active',
            b.dataset.tab === t
        );
    });

    $('sectiontitle').textContent = titles[t][0];

    $('sectiondesc').textContent = titles[t][1];

    $('variable').innerHTML = groups[t].map(([k, l]) => `

        <option value="${esc(k)}">
            ${esc(l || labels[k] || k)}
        </option>

    `).join('');

    render();
}

// ==========================================
// 23. EVENTOS DE NAVEGACIÓN
// ==========================================

// Quitar la pestaña independiente del menú existente, sin editar el HTML.
// Los criterios y motivos se consultan dentro de Prevención y cuidado.
document.querySelectorAll('[data-tab="postural"]').forEach(b => b.remove());

document.querySelectorAll('[data-tab]').forEach(b => {

    b.addEventListener(
        'click',
        () => setTab(b.dataset.tab)
    );
});

// ==========================================
// 24. EVENTOS DE FILTROS
// ==========================================

$('service').addEventListener('change', () => {

    refreshEvaluators();

    render();
});

[
    'evaluator',
    'from',
    'to',
    'variable',
    'search'

].forEach(id => {

    $(id).addEventListener(
        id === 'search' ? 'input' : 'change',
        render
    );
});

// ==========================================
// 25. LIMPIAR FILTROS
// ==========================================

$('clear').addEventListener('click', () => {

    [
        'service',
        'evaluator',
        'from',
        'to',
        'search'

    ].forEach(id => {

        $(id).value = '';
    });

    iniciarControl();

    refreshEvaluators();

    render();
});


// ==========================================
// 26. EXPORTACIÓN CSV CON NOMBRES DESCRIPTIVOS
// ==========================================

function csvCell(valor) {

    let v = String(valor ?? '');

    // Evitar interpretación de fórmulas en Excel.

    if (
        /^\s*[=+\-@]/.test(v) ||
        /^[\t\r\n]/.test(v)
    ) {
        v = "'" + v;
    }

    return '"' + v.replace(/"/g, '""') + '"';
}

$('export').addEventListener('click', () => {

    const d = rows();

    // Encabezados de las variables generales.

    const encabezados = {
        ID_Aplicacion: 'ID de aplicación',
        Servicio: 'Servicio',
        Tipo_Control: 'Tipo de control',
        Evaluador_Autocontrol: 'Evaluador de autocontrol',
        Personal_Diligencia: 'Personal que diligencia',
        Fecha_Auditoria: 'Fecha de auditoría',
        Valoracion_Riesgos: 'Valoración de riesgos',

        ...bradenLabels,
        ...window.PE1167_LABELS
    };

    // Variables que se incluirán en el CSV.

    const cols = [

        'ID_Aplicacion',
        'Servicio',
        'Tipo_Control',
        'Evaluador_Autocontrol',
        'Personal_Diligencia',
        'Fecha_Auditoria',
        'Valoracion_Riesgos',

        // Variables de la escala Braden.

        'Percepcion_Sensorial',
        'Humedad',
        'Actividad_Fisica',
        'Movilidad',
        'Nutricion',
        'Friccion',
        'Total_Braden',

        // Criterios de prevención de lesiones.

        ...Object.keys(labels).filter(
            k => k.startsWith('Criterio_')
        )
    ];

    // Reemplazar los identificadores internos
    // por los nombres descriptivos.

    const nombresColumnas = cols.map(k =>
        encabezados[k] || labels[k] || k
    );

    // Construir el archivo CSV.

    const csv = [

        nombresColumnas,

        ...d.map(r =>
            cols.map(k => r[k] ?? '')
        )

    ]

    .map(row =>
        row.map(csvCell).join(';')
    )

    .join('\r\n');

    // Generar archivo compatible con Excel.

    const url = URL.createObjectURL(

        new Blob(
            ['\ufeff' + csv],
            {
                type: 'text/csv;charset=utf-8'
            }
        )
    );

    const a = document.createElement('a');

    a.href = url;

    a.download = 'PE1167_autocontrol_mismo_servicio.csv';

    document.body.appendChild(a);

    a.click();

    a.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);
});


// ==========================================
// 27. ELIMINAR PANEL LATERAL
// ==========================================

const panelResumen = document.querySelector(
    '.summary-panel'
);

if (panelResumen) {
    panelResumen.remove();
}

const gridDashboard = document.querySelector(
    '.dashboard-grid'
);

if (gridDashboard) {

    gridDashboard.style.gridTemplateColumns =
        'minmax(0, 1fr)';
}

// ==========================================
// 28. INICIAR DASHBOARD
// ==========================================

iniciarControl();

refreshEvaluators();

setTab('general');














































