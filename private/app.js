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

// Respaldo de las etiquetas conocidas para no mostrar códigos si etiquetas.js no carga.
const etiquetasRespaldo = {
    "ID_Aplicacion": "Identificador",
    "Tipo_Control": "Tipo de Control",
    "Evaluador_Autocontrol": "Evaluador Autocontrol",
    "Personal_Diligencia": "Personal que diligencia:",
    "Valoracion_Riesgos": "Paquete Instruccional a Verificar: Valoración de Riesgos",
    "Percepcion_Sensorial": "Percepción sensorial",
    "Humedad": "Humedad",
    "Actividad_Fisica": "Actividad física",
    "Movilidad": "Movilidad",
    "Nutricion": "Nutrición",
    "Friccion": "Fricción y deslizamiento",
    "Total_Braden": "Total riesgo LPP - Escala Braden",
    "Criterio_N": "¿Está marcado en el tablero?",
    "Criterio_O": "¿Está marcado en la manilla?",
    "Criterio_P": "¿Está marcado en el formato de recibo y entrega de turno?",
    "Criterio_Q": "¿Está marcado en la tarjeta de administración de medicamentos?",
    "Criterio_R": "¿Cumple con la posición según el reloj de cambios posturales?",
    "Criterio_S": "Motivo por el cual no cumple con los cambios posturales: Sedente en silla",
    "Criterio_T": "Motivo por el cual no cumple con los cambios posturales: Cambia de posición de manera independiente",
    "Criterio_U": "Motivo por el cual no cumple con los cambios posturales: No adherencia al paquete instruccional",
    "Criterio_V": "Motivo por el cual no cumple con los cambios posturales: Deterioro hemodinámico",
    "Criterio_W": "Motivo por el cual no cumple con los cambios posturales: Indicación médica",
    "Criterio_X": "Motivo por el cual no cumple con los cambios posturales: Indicación quirúrgica",
    "Criterio_Y": "Motivo por el cual no cumple con los cambios posturales: Otro",
    "Criterio_Z": "¿Se mantiene la ropa de cama y/o del usuario limpia, seca y sin arrugas?",
    "Criterio_AA": "¿El paciente está usando pañal?",
    "Criterio_AB": "¿El uso de pañal está indicado en el paciente?",
    "Criterio_AC": "Condiciones del pañal:",
    "Criterio_AD": "¿Cuenta con apósitos multicapa en zona sacra y talocrural?",
    "Criterio_AE": "Durante procedimiento quirúrgico ¿utilizan aditamentos liberadores de presión?",
    "Criterio_AF": "¿Los profesionales tratantes le explicaron al paciente o familiar estrategias para evitar el riesgo de lesiones por presión?",
    "Servicio": "Servicio homologado",
    "Fecha_Auditoria": "Fecha de auditoría (no disponible)",
    "Aplicacion_Contable": "Aplicación contable"
};

const labels = {
    ...etiquetasRespaldo,
    ...(window.PE1167_LABELS || {}),
    ...bradenLabels
};

function nombreVariable(k, alternativa) {
    const etiqueta = String(labels[k] ?? '').trim();
    const respaldo = etiquetasRespaldo[k];
    const nombre = (etiqueta && etiqueta !== k && !/^Criterio_[A-Z]+$/i.test(etiqueta))
        ? etiqueta
        : (respaldo || alternativa || k);
    // Limpia el formato REDCap de los campos de selección múltiple.
    return nombre.replace(/\s*\(choice=(.*?)\)$/, ': $1');
}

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

// Paleta solicitada para la clasificación de riesgo Braden.
const nivelesBraden = [
    { id: 'alto', nombre: 'Riesgo alto', rango: '6–12', color: '#DC2626' },
    { id: 'moderado', nombre: 'Riesgo moderado', rango: '13–14', color: '#EAB308' },
    { id: 'bajo', nombre: 'Riesgo bajo', rango: '15–18', color: '#16A34A' },
    { id: 'sin', nombre: 'Sin riesgo', rango: '19–23', color: '#9CA3AF' }
];

const criteriosIdentificacion = [
    'Criterio_N', 'Criterio_O', 'Criterio_P', 'Criterio_Q'
];

const criteriosBarreras = [
    'Criterio_R', 'Criterio_Z', 'Criterio_AD',
    'Criterio_AE', 'Criterio_AF'
];

// Subgrupos de los criterios existentes; no cambia la fórmula general.
const criteriosHigiene = ['Criterio_Z'];
const criteriosPrevencion = ['Criterio_AD', 'Criterio_AE', 'Criterio_AF'];

// Las mismas definiciones alimentan las gráficas y las tablas.
const vistasAdherencia = {
    __barriers: criteriosBarreras,
    __identification: criteriosIdentificacion,
    __hygiene: criteriosHigiene,
    __prevention: criteriosPrevencion,
    __criteria_adherence: criteriosAdherencia
};
const vistasAdherenciaRiesgo = {
    __criteria_risk: criteriosAdherencia,
    __barriers_risk: criteriosBarreras,
    __identification_risk: criteriosIdentificacion,
    __postural_risk: ['Criterio_R'],
    __hygiene_risk: criteriosHigiene,
    __prevention_risk: criteriosPrevencion
};

const nombreCriterio = k => nombreVariable(k);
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
    const fondo = pct === null ? '#f1f5f9' :
        pct === 0 ? resto : pct === 100 ? color :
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
        ${miniDona(a.porcentaje, nivel.color, detalle, '#e5e7eb')}
        <strong class="risk-cell-count">${entero(a.numerador)} / ${entero(a.denominador)}</strong>
        <small>${a.porcentaje === null ? 'Sin evaluaciones' : 'Cumple / evaluados'}</small>
        <small class="risk-cell-excluded">${entero(a.excluidos)} sin respuesta válida</small>
    </div>`;
}

function renderAdherenciaPorRiesgo(d, criterios = criteriosAdherencia) {
    const resumen = resumenBraden(d);
    $('visual').innerHTML = `
        <div class="donut-legend" aria-label="Leyenda de cumplimiento por riesgo">
            <span style="display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap">
                ${nivelesBraden.map(n => `<i title="${esc(n.nombre)}" aria-hidden="true"
                    style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${n.color}"></i>`).join('')}
                Cumple (color del riesgo)
            </span>
            <span><i style="background:#e5e7eb;outline:1px solid #cbd5e1"></i> No cumple</span>
            <span><i style="background:#f1f5f9;outline:1px solid #cbd5e1"></i> Sin evaluaciones (—)</span>
        </div>
        <div class="risk-matrix">${criterios.map(k => `
            <section class="risk-matrix-row">
                <h4 title="${esc(nombreVariable(k))}">${esc(nombreCriterio(k))}</h4>
                <div class="risk-matrix-cells">
                    ${nivelesBraden.map(nivel => {
                        const rr = resumen.grupos[nivel.id];
                        return celdaAdherenciaRiesgo(nivel, calcularAdherencia(rr, [k]), k);
                    }).join('')}
                </div>
            </section>`).join('')}
        </div>${notaBraden(resumen)}`;
    return 'Los encabezados identifican el riesgo con la paleta Braden: alto rojo, moderado amarillo, bajo verde y sin riesgo gris. La parte de cumplimiento de cada dona utiliza el color de su nivel de riesgo; la parte de incumplimiento se muestra en gris claro. El símbolo — indica que no hay evaluaciones válidas. Numerador: respuestas positivas; denominador: respuestas positivas y negativas válidas de ese criterio y grupo. ' + aclaracionBraden;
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
    // Cada servicio conserva su propio denominador; no sumar porcentajes entre servicios.
    $('visual').innerHTML = items.length
        ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:16px">
            ${items.map(([nombre, a]) => `
                <article style="border:1px solid #dce5ed;border-radius:12px;padding:18px;min-width:0">
                    <h4 style="margin:0 0 8px;color:#243b53;overflow-wrap:anywhere">${esc(nombre)}</h4>
                    <p style="margin:0 0 12px;color:#52677c;font-weight:700">${esc(formatoAdherencia(a))}</p>
                    ${contenidoTorta([
                        ['Cumple', a.numerador, '#1683ad'],
                        ['No cumple', a.incumplimientos, '#dc7777']
                    ], { etiquetaTotal: 'Criterios evaluados', compacto: true })}
                    <small style="display:block;margin-top:12px;color:#52677c">${entero(a.excluidos)} excluidos</small>
                </article>`).join('')}
        </div>`
        : '<div class="empty-state">Sin evaluaciones disponibles.</div>';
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
                        <h4 style="white-space:normal;overflow-wrap:anywhere;height:auto;max-height:none;display:block;-webkit-line-clamp:unset;">${esc(nombre)}</h4>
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
        ['__barriers_risk', 'Barreras de prevención según riesgo Braden'],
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
        ['Total_Braden', 'Total riesgo LPP - Escala Braden'],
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
        ]
    ],

    identificacion: [
        ['__identification_risk', 'Identificación según riesgo Braden'],
        ['__identification', 'Cumplimiento de identificación'],
        ['Criterio_N', nombreVariable('Criterio_N')],
        ['Criterio_O', nombreVariable('Criterio_O')],
        ['Criterio_P', nombreVariable('Criterio_P')],
        ['Criterio_Q', nombreVariable('Criterio_Q')]
    ],

    postural: [
        ['Criterio_R', nombreVariable('Criterio_R')],
        ['__postural_risk', 'Cambios posturales según riesgo Braden'],
        ['Criterio_S', nombreVariable('Criterio_S')],
        ['Criterio_T', nombreVariable('Criterio_T')],
        ['Criterio_U', nombreVariable('Criterio_U')],
        ['Criterio_V', nombreVariable('Criterio_V')],
        ['Criterio_W', nombreVariable('Criterio_W')],
        ['Criterio_X', nombreVariable('Criterio_X')],
        ['Criterio_Y', nombreVariable('Criterio_Y')]
    ],

    higiene: [
        ['__hygiene_risk', 'Higiene según riesgo Braden'],
        ['__hygiene', 'Adherencia: ropa limpia, seca y sin arrugas'],
        ['Criterio_Z', nombreVariable('Criterio_Z')],
        ['Criterio_AA', nombreVariable('Criterio_AA')],
        ['Criterio_AB', nombreVariable('Criterio_AB')],
        ['Criterio_AC', nombreVariable('Criterio_AC')]
    ],

    prevencion: [
        ['__prevention_risk', 'Prevención y cuidado según riesgo Braden'],
        ['__prevention', 'Adherencia de prevención y cuidado'],
        ['Criterio_AD', nombreVariable('Criterio_AD')],
        ['Criterio_AE', nombreVariable('Criterio_AE')],
        ['Criterio_AF', nombreVariable('Criterio_AF')]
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
// 18. GRÁFICAS DE TORTA
// ==========================================

// Los colores de servicio coinciden con los de la tendencia mensual.
// Los colores de riesgo siguen controlados por nivelesBraden.
const coloresServiciosTorta = {
    'Salas de Cirugía': '#ea580c',
    'UCI': '#2563eb',
    'Hospitalización': '#15803d'
};

const paletaTorta = [
    '#1683ad', '#8b5cf6', '#f59e0b', '#0f766e', '#db2777',
    '#2563eb', '#a16207', '#65a30d', '#9333ea', '#c2410c',
    '#0891b2', '#be123c', '#4f46e5', '#475569', '#059669',
    '#a21caf', '#0369a1', '#b45309', '#7c3aed', '#84cc16'
];

function colorTorta(label, indice) {
    const texto = normalizarTexto(label);
    if (Object.hasOwn(coloresServiciosTorta, label)) return coloresServiciosTorta[label];
    if (['sin respuesta', 'sin puntaje', 'sin evaluaciones', 'sin dato', 'no aplica', 'n/a'].includes(texto)) return '#9CA3AF';
    if (['yes', 'si', 'checked', 'check', 'cumple'].includes(texto)) return '#1683ad';
    if (['no', 'unchecked', 'no cumple'].includes(texto)) return '#dc7777';
    if (indice < paletaTorta.length) return paletaTorta[indice];
    return `hsl(${Math.round(indice * 137.508) % 360} 65% 42%)`;
}

function contenidoTorta(items, { etiquetaTotal = 'Total', compacto = false } = {}) {
    // Las categorías no se eliminan, incluso si tienen valor cero.
    const datos = items.map(([label, n, color], i) => ({
        label: String(label),
        n: Number.isFinite(n) && n >= 0 ? n : 0,
        color: color || colorTorta(String(label), i)
    }));
    const total = datos.reduce((sum, item) => sum + item.n, 0);
    let acumulado = 0;
    const positivos = datos.filter(item => item.n > 0);
    const paradas = positivos.map((item, i) => {
        const inicio = acumulado;
        acumulado += item.n / total * 100;
        const fin = i === positivos.length - 1 ? 100 : acumulado;
        return `${item.color} ${inicio}% ${fin}%`;
    });
    const fondo = total > 0
        ? positivos.length === 1 ? positivos[0].color : `conic-gradient(${paradas.join(', ')})`
        : '#e2e8f0';
    const formatoPct = n => total
        ? (100 * n / total).toLocaleString('es-CO', {
            minimumFractionDigits: 1, maximumFractionDigits: 1
        }) + '%'
        : '—';

    const leyenda = datos.map(item => `
        <li title="${esc(item.label)}: ${entero(item.n)} (${formatoPct(item.n)})"
            style="display:grid;grid-template-columns:12px minmax(0,1fr) auto;align-items:start;gap:10px;padding:11px 0;border-bottom:1px solid #e8edf3">
            <span aria-hidden="true" style="width:11px;height:11px;border-radius:3px;background:${item.color};margin-top:4px"></span>
            <span style="color:#38536b;white-space:normal;overflow-wrap:anywhere;font-size:13px">${esc(item.label)}</span>
            <span style="text-align:right;white-space:nowrap;color:#243b53;font-size:13px;font-weight:700">
                ${entero(item.n)} <span style="color:#52677c;font-weight:500">· ${formatoPct(item.n)}</span>
            </span>
        </li>`).join('');

    const detalle = total
        ? datos.map(item => `${item.label}: ${entero(item.n)}, ${formatoPct(item.n)}`).join('; ')
        : 'Sin datos para esta selección';

    return `<div class="pe1167-pie-layout" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:${compacto ? '16px' : '36px'};padding:12px 0">
        <div style="display:flex;flex-direction:column;align-items:center;gap:12px;flex:0 1 auto;min-width:0">
            <div role="img" aria-label="${esc(detalle)}"
                style="width:min(${compacto ? '164px' : '280px'},65vw);aspect-ratio:1;border-radius:50%;background:${fondo};outline:1px solid #e2e8f0;position:relative;display:grid;place-items:center">
                ${total ? '' : '<span style="color:#52677c;font-size:12px;font-weight:600;text-align:center">Sin datos</span>'}
            </div>
            <div style="text-align:center">
                <strong style="display:block;font-size:24px;color:#243b53">${entero(total)}</strong>
                <small style="color:#52677c">${esc(etiquetaTotal)}</small>
            </div>
        </div>
        <ul aria-label="Categorías, cantidad y porcentaje" style="list-style:none;margin:0;padding:0;flex:1 1 ${compacto ? '160px' : '280px'};max-width:720px;min-width:0">
            ${leyenda || '<li style="color:#52677c;font-size:13px">No hay registros para esta selección.</li>'}
        </ul>
    </div>`;
}

function renderPie(items, { etiquetaTotal = 'Total' } = {}) {
    $('visual').innerHTML = contenidoTorta(items, { etiquetaTotal });
}

// En el cruce individual, las respuestas afirmativas utilizan el color
// del riesgo y las negativas gris claro. No se reinterpretan como adherencia
// las preguntas descriptivas ni los motivos. La ausencia de respuesta
// utiliza un tono distinto al gris de «Sin riesgo» y al de respuesta negativa.
function colorRespuestaPorRiesgo(label, nivel, colorOriginal) {
    const texto = normalizarTexto(label);
    if (['yes', 'si', 'checked', 'check', 'cumple'].includes(texto)) return nivel.color;
    if (['no', 'unchecked', 'no cumple'].includes(texto)) return '#e5e7eb';
    if (['sin respuesta', 'sin puntaje', 'sin evaluaciones', 'sin dato', 'no aplica', 'n/a'].includes(texto)) return '#64748b';
    // Otras categorías descriptivas conservan su color propio.
    return colorOriginal;
}

// Cruce de cada pregunta clínica con el Total_Braden del mismo registro.
// Las respuestas se muestran tal como llegan de REDCap; no se convierten
// automáticamente en adherencia (por ejemplo, uso de pañal o motivos).
function renderVariablePorRiesgo(d, key) {
    const resumen = resumenBraden(d);

    // Mantener el orden de respuesta y las categorías de la torta general.
    // En cada grupo, los colores afirmativo/negativo se ajustan a su riesgo.
    const categorias = counts(d, key).map(([label, n], i) => [
        label, n, colorTorta(label, i)
    ]);

    const tarjetas = nivelesBraden.map(nivel => {
        const grupo = resumen.grupos[nivel.id];
        const frecuencias = new Map(counts(grupo, key));
        const items = categorias.map(([label, , color]) => [
            label, frecuencias.get(label) || 0, colorRespuestaPorRiesgo(label, nivel, color)
        ]);

        return `<article class="pe1167-braden-pie-card"
                style="background:#fff;min-width:0;border:1px solid #dce5ed;border-top:5px solid ${nivel.color};border-radius:12px;padding:15px">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <span aria-hidden="true" style="width:11px;height:11px;border-radius:50%;background:${nivel.color}"></span>
                <h4 style="margin:0;color:#243b53;font-size:15px">${esc(nivel.nombre)}</h4>
            </div>
            <p style="margin:6px 0 4px;color:#52677c;font-size:12px">${esc(nivel.rango)} puntos de Braden</p>
            ${contenidoTorta(items, { etiquetaTotal: 'Registros del grupo', compacto: true })}
        </article>`;
    }).join('');

    $('visual').innerHTML = `
        <section aria-label="Respuestas según escala de Braden">
            <h4 style="font-size:16px;color:#243b53;margin:0 0 6px">Respuestas según riesgo de Braden</h4>
            <p style="font-size:12px;color:#52677c;margin:0 0 16px">
                Cada torta usa como denominador los registros de su categoría de riesgo.
                Las respuestas afirmativas utilizan el color del riesgo y las negativas gris claro. Las respuestas faltantes se muestran en gris azulado; otras categorías conservan su propio color.
            </p>
            ${resumen.total === 0 ? '<p class="empty-state">No hay puntajes Braden válidos en esta selección. Verifica que REDCap esté enviando el campo Total_Braden.</p>' : ''}
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px">
                ${tarjetas}
            </div>
            ${notaBraden(resumen)}
        </section>
        <section aria-label="Distribución general de respuestas"
                 style="border-top:1px solid #dce5ed;margin-top:26px;padding-top:18px">
            <h4 style="font-size:16px;color:#243b53;margin:0 0 6px">Distribución general de respuestas</h4>
            <p style="font-size:12px;color:#52677c;margin:0 0 12px">
                Incluye todos los registros filtrados, incluso los que no tienen un puntaje válido.
            </p>
            ${contenidoTorta(categorias, { etiquetaTotal: 'Registros seleccionados' })}
        </section>`;

    return 'Distribución por respuesta dentro de cada nivel de Braden. El color del riesgo representa las respuestas afirmativas y el gris claro las negativas, sin cambiar el significado de los datos. Las respuestas vacías se conservan como categoría descriptiva y no equivalen a incumplimiento. Los registros sin puntaje o con puntaje inválido se excluyen únicamente del cruce por riesgo. ' + aclaracionBraden;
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
            'No se recibieron registros desde REDCap. Verifica la fuente que carga window.PE1167_DATA antes de app.js.';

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

    if (Object.hasOwn(vistasAdherencia, key)) {
        const criterios = vistasAdherencia[key];
        renderAdherenciaDonas(criterios.map(k => [
            nombreCriterio(k), calcularAdherencia(d, [k])
        ]));
        foot = nota + (key === '__identification'
            ? ' Se incluyen las cuatro verificaciones de identificación. La selección del paquete instruccional no equivale a cumplimiento.'
            : key === '__barriers'
                ? ' Se incluyen las cinco medidas preventivas consideradas en la fórmula.'
                : key === '__hygiene'
                    ? ' El uso, la indicación y las condiciones del pañal se analizan por separado y no cambian la fórmula.'
                    : '');
    }

    else if (Object.hasOwn(vistasAdherenciaRiesgo, key)) {
        foot = renderAdherenciaPorRiesgo(d, vistasAdherenciaRiesgo[key]);
    }

    else if (key === '__monthly_risk') {
        foot = tendenciaRiesgo(d);
    }

    else if (key === '__compare_risk') {
        foot = renderRiesgoPorServicio(d);
    }

    else if (key === '__braden_quality') {
        const resumen = resumenBraden(d);
        renderPie([
            ['Puntajes válidos', resumen.total],
            ['Sin puntaje', resumen.vacios],
            ['Puntajes inválidos', resumen.invalidos]
        ], { etiquetaTotal: 'Registros' });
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

        renderPie(
            services.map(s => [
                s,
                new Set(
                    d.filter(r => r.Servicio === s)
                        .map(r => r.ID_Aplicacion)
                        .filter(Boolean)
                ).size
            ]),
            { etiquetaTotal: 'Listas aplicadas' }
        );

        foot =
            'Comparación de listas de autocontrol aplicadas; no equivale a adherencia.';
    }

    // ======================================
    // CAMPOS VACÍOS POR SERVICIO
    // ======================================

    else if (key === '__compare_missing') {

        renderPie(
            services.map(s => [
                s,
                d.filter(r => r.Servicio === s)
                    .reduce(
                        (n, r) => n + dataKeys.filter(
                            k => !String(r[k] ?? '').trim()
                        ).length,
                        0
                    )
            ]),
            { etiquetaTotal: 'Celdas vacías' }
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

                            ${esc(nombreVariable(k))}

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

            renderPie(items);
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

        renderPie(
            dataKeys.map(k => [
                nombreVariable(k),
                d.filter(r =>
                    !String(r[k] ?? '').trim()
                ).length
            ])
            .sort((a, b) => b[1] - a[1])
            .slice(0, 20),
            { etiquetaTotal: 'Celdas vacías mostradas' }
        );

        foot =
            'Se muestran las 20 variables con mayor número de celdas vacías. Los porcentajes se calculan sobre las celdas vacías de estas variables. Algunas preguntas pueden ser condicionales.';
    }

    // ======================================
    // DATOS VACÍOS POR SERVICIO
    // ======================================

    else if (key === '__missingservice') {

        renderPie(
            services.map(s => [
                s,
                d.filter(r => r.Servicio === s)
                    .reduce(
                        (sum, r) => sum + dataKeys.filter(
                            k => !String(r[k] ?? '').trim()
                        ).length,
                        0
                    )
            ]),
            { etiquetaTotal: 'Celdas vacías' }
        );

        foot =
            'Número de celdas vacías, no número de pacientes. Las preguntas condicionales pueden no aplicar.';
    }

    // ======================================
    // REGISTROS CON CAMPOS VACÍOS
    // ======================================

    else if (key === '__missingrows') {

        renderPie(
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
            { etiquetaTotal: 'Registros' }
        );
    }

    // ======================================
    // GRÁFICAS GENERALES
    // ======================================

    else {

        if (key.startsWith('Criterio_')) {
            foot = renderVariablePorRiesgo(d, key);
        } else {
            renderPie(counts(d, key), { etiquetaTotal: 'Registros' });
        }

        if (['Criterio_S', 'Criterio_T', 'Criterio_U', 'Criterio_V', 'Criterio_W', 'Criterio_X', 'Criterio_Y'].includes(key)) {
            foot += ' Distribución descriptiva de respuestas del motivo. Es una pregunta condicional; los registros vacíos o no aplicables no equivalen a incumplimiento.';
        }
        if (['Criterio_AA', 'Criterio_AB', 'Criterio_AC'].includes(key)) {
            foot += ' Distribución descriptiva de respuestas. El uso de pañal, su indicación y sus condiciones no se incorporan automáticamente al cálculo de adherencia.';
        }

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

    $('chartdesc').textContent = key.startsWith('Criterio_')
        ? 'Distribución general y por nivel de riesgo Braden'
        : ({
        '__compare_count': 'Aplicaciones distintas por servicio',
        '__monthly_apps': 'Listas aplicadas por mes · 2026–2027',
        '__barriers': 'Cumplimiento individual de las medidas preventivas',
        '__identification': 'Cumplimiento de la identificación del riesgo',
        '__identification_risk': 'Identificación en las cuatro categorías de riesgo',
        '__hygiene': 'Cumplimiento de higiene de la ropa de cama o del usuario',
        '__hygiene_risk': 'Cumplimiento de higiene según riesgo Braden',
        '__prevention': 'Cumplimiento de apósitos, aditamentos y educación',
        '__prevention_risk': 'Prevención y cuidado según riesgo Braden',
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
        if (Object.hasOwn(vistasAdherencia, key) || Object.hasOwn(vistasAdherenciaRiesgo, key)) {
            const porRiesgo = Object.hasOwn(vistasAdherenciaRiesgo, key);
            const criterios = porRiesgo ? vistasAdherenciaRiesgo[key] : vistasAdherencia[key];
            value = formatoAdherencia(calcularAdherencia([r], criterios));
            if (porRiesgo) value = nombreBraden(r.Total_Braden) + ' · ' + value;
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
        'Escala de Braden',
        'Distribución del riesgo y las seis dimensiones de la escala'
    ],
    identificacion: [
        'Identificación del riesgo',
        'Verificación de marcaciones y cumplimiento según Braden'
    ],
    postural: [
        'Cambios posturales',
        'Cumplimiento del reloj de cambios posturales y motivos de incumplimiento'
    ],
    higiene: [
        'Higiene y control de humedad',
        'Condiciones de la ropa de cama y del pañal'
    ],
    prevencion: [
        'Prevención y cuidado',
        'Apósitos, aditamentos liberadores de presión y educación'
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

    if (!groups[t]) return;

    tab = t;

    document.querySelectorAll('[data-tab]').forEach(b => {

        b.classList.toggle('active', b.dataset.tab === t);
        if (b.dataset.tab === t) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
    });

    $('sectiontitle').textContent = titles[t][0];

    $('sectiondesc').textContent = titles[t][1];

    $('variable').innerHTML = groups[t].map(([k, l]) => `

        <option value="${esc(k)}">
            ${esc(k.startsWith('__') ? (l || k) : nombreVariable(k, l))}
        </option>

    `).join('');

    render();
}

// ==========================================
// 23. EVENTOS DE NAVEGACIÓN
// ==========================================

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
        k.startsWith('Criterio_') ? nombreVariable(k) : (encabezados[k] || nombreVariable(k))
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
