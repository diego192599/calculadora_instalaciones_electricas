// ============================================================
// CATÁLOGOS DE REFERENCIA ACADÉMICA
// Verifica estos valores con las tablas que indique el docente.
// ============================================================

const calibres = [
    {
        nombre: "14 AWG",
        areaMm2: 2.08,
        diametroExteriorMm: 3.10,
        ampacidadA: 15
    },
    {
        nombre: "12 AWG",
        areaMm2: 3.31,
        diametroExteriorMm: 3.70,
        ampacidadA: 20
    },
    {
        nombre: "10 AWG",
        areaMm2: 5.26,
        diametroExteriorMm: 4.60,
        ampacidadA: 30
    },
    {
        nombre: "8 AWG",
        areaMm2: 8.37,
        diametroExteriorMm: 6.00,
        ampacidadA: 40
    },
    {
        nombre: "6 AWG",
        areaMm2: 13.30,
        diametroExteriorMm: 7.60,
        ampacidadA: 55
    },
    {
        nombre: "4 AWG",
        areaMm2: 21.15,
        diametroExteriorMm: 9.50,
        ampacidadA: 70
    },
    {
        nombre: "2 AWG",
        areaMm2: 33.62,
        diametroExteriorMm: 11.60,
        ampacidadA: 95
    },
    {
        nombre: "1/0 AWG",
        areaMm2: 53.50,
        diametroExteriorMm: 14.60,
        ampacidadA: 125
    }
];

const tubosConduit = [
    {
        nombre: "Conduit de 1/2 pulgada",
        diametroInternoMm: 15.80
    },
    {
        nombre: "Conduit de 3/4 pulgada",
        diametroInternoMm: 20.90
    },
    {
        nombre: "Conduit de 1 pulgada",
        diametroInternoMm: 26.60
    },
    {
        nombre: "Conduit de 1 1/4 pulgadas",
        diametroInternoMm: 35.10
    },
    {
        nombre: "Conduit de 1 1/2 pulgadas",
        diametroInternoMm: 40.90
    },
    {
        nombre: "Conduit de 2 pulgadas",
        diametroInternoMm: 52.50
    }
];

// Resistividad aproximada en Ω·mm²/m.
const resistividad = {
    cobre: 0.0175,
    aluminio: 0.0282
};


// ============================================================
// VARIABLES GLOBALES
// ============================================================

let gruposConductores = [];

let resultadoGeneral = {
    cargaCalculada: false,
    potencia: null,
    corriente: null,

    conductorAnalizado: false,
    conductorCumple: null,
    calibreRecomendado: null,

    caidaAnalizada: false,
    caidaCumple: null,
    porcentajeCaida: null,

    rellenoAnalizado: false,
    rellenoCumple: null,
    porcentajeRelleno: null
};


// ============================================================
// FUNCIONES BÁSICAS
// ============================================================

function obtenerNumero(id) {
    const valor = document.getElementById(id).value;

    if (valor === "") {
        return 0;
    }

    return Number(valor);
}

function redondear(numero, decimales = 2) {
    return Number(numero.toFixed(decimales));
}

function buscarCalibre(nombre) {
    return calibres.find(function (calibre) {
        return calibre.nombre === nombre;
    });
}

function buscarTubo(nombre) {
    return tubosConduit.find(function (tubo) {
        return tubo.nombre === nombre;
    });
}

function calcularAreaCircular(diametroMm) {
    const radio = diametroMm / 2;

    return Math.PI * Math.pow(radio, 2);
}

function obtenerLimiteRelleno(cantidadConductores) {
    if (cantidadConductores === 1) {
        return 53;
    }

    if (cantidadConductores === 2) {
        return 31;
    }

    return 40;
}

function cambiarMensaje(id, texto, clase) {
    const mensaje = document.getElementById(id);

    mensaje.innerHTML = texto;
    mensaje.className = `mensaje ${clase}`;
}


// ============================================================
// LISTAS DESPLEGABLES
// ============================================================

function llenarListaCalibres(idSelect) {
    const select = document.getElementById(idSelect);

    select.innerHTML = "";

    calibres.forEach(function (calibre) {
        const opcion = document.createElement("option");

        opcion.value = calibre.nombre;

        opcion.textContent =
            `${calibre.nombre} - ${calibre.areaMm2} mm² - ${calibre.ampacidadA} A`;

        select.appendChild(opcion);
    });
}

function llenarListaTubos() {
    const select = document.getElementById("tuboSeleccionado");

    tubosConduit.forEach(function (tubo) {
        const opcion = document.createElement("option");

        opcion.value = tubo.nombre;

        opcion.textContent =
            `${tubo.nombre} - diámetro interno ${tubo.diametroInternoMm} mm`;

        select.appendChild(opcion);
    });
}

function iniciarListas() {
    llenarListaCalibres("calibreSeleccionado");
    llenarListaCalibres("calibreCaida");
    llenarListaCalibres("calibreRelleno");
    llenarListaTubos();
}


// ============================================================
// DATOS DE CARGA
// ============================================================

function calcularDatosCarga() {
    const voltaje = obtenerNumero("voltaje");

    let potencia = obtenerNumero("potencia");
    let corriente = obtenerNumero("corriente");

    if (voltaje <= 0) {
        cambiarMensaje(
            "respuestaCarga",
            "Ingrese un voltaje mayor que cero para iniciar el cálculo.",
            "no-cumple"
        );

        return null;
    }

    if (potencia <= 0 && corriente <= 0) {
        cambiarMensaje(
            "respuestaCarga",
            "Ingrese la potencia en watts o la corriente en amperios.",
            "no-cumple"
        );

        return null;
    }

    let pasos = `
        <p><strong>Voltaje ingresado:</strong> ${voltaje} V.</p>
    `;

    if (potencia > 0 && corriente <= 0) {
        corriente = potencia / voltaje;

        document.getElementById("corriente").value =
            redondear(corriente, 2);

        pasos += `
            <p><strong>Dato faltante:</strong> corriente.</p>
            <p>Fórmula: I = P / V.</p>
            <p>I = ${potencia} W / ${voltaje} V.</p>
            <p><strong>Corriente calculada: ${redondear(corriente, 2)} A.</strong></p>
        `;

        cambiarMensaje(
            "respuestaCarga",
            `La corriente fue calculada correctamente:
            <strong>${redondear(corriente, 2)} A</strong>.
            Continúe al análisis de conductor.`,
            "cumple"
        );
    } else if (corriente > 0 && potencia <= 0) {
        potencia = voltaje * corriente;

        document.getElementById("potencia").value =
            redondear(potencia, 2);

        pasos += `
            <p><strong>Dato faltante:</strong> potencia.</p>
            <p>Fórmula: P = V × I.</p>
            <p>P = ${voltaje} V × ${corriente} A.</p>
            <p><strong>Potencia calculada: ${redondear(potencia, 2)} W.</strong></p>
        `;

        cambiarMensaje(
            "respuestaCarga",
            `La potencia fue calculada correctamente:
            <strong>${redondear(potencia, 2)} W</strong>.
            Continúe al análisis de conductor.`,
            "cumple"
        );
    } else {
        pasos += `
            <p><strong>Potencia ingresada:</strong> ${potencia} W.</p>
            <p><strong>Corriente ingresada:</strong> ${corriente} A.</p>
        `;

        cambiarMensaje(
            "respuestaCarga",
            `Los datos de carga son correctos.
            Se utilizará una corriente de
            <strong>${redondear(corriente, 2)} A</strong>.`,
            "cumple"
        );
    }

    document.getElementById("pasosCarga").innerHTML = pasos;

    resultadoGeneral.cargaCalculada = true;
    resultadoGeneral.potencia = potencia;
    resultadoGeneral.corriente = corriente;

    actualizarResumen();

    return {
        voltaje: voltaje,
        potencia: potencia,
        corriente: corriente
    };
}


// ============================================================
// SELECCIÓN DE CONDUCTOR
// ============================================================

function sugerirAislamiento(ubicacion, aislamientoSeleccionado) {
    if (aislamientoSeleccionado !== "automatico") {
        return aislamientoSeleccionado;
    }

    if (ubicacion === "interior" || ubicacion === "conduit") {
        return "THHN";
    }

    if (ubicacion === "humedo") {
        return "THWN-2";
    }

    if (ubicacion === "enterrado") {
        return "PVC o conductor apto para humedad";
    }

    return "Verificar con el docente";
}

// IMPORTANTE:
// La longitud que recibe esta función es la longitud de ida.
// Dentro se calcula la longitud total de ida y regreso.
function calcularCaidaConCalibre(
    calibre,
    corriente,
    voltaje,
    longitudIda,
    material
) {
    const longitudRegreso = longitudIda;

    const longitudTotal = longitudIda + longitudRegreso;

    const resistencia =
        resistividad[material] * longitudTotal / calibre.areaMm2;

    const caidaVoltaje = corriente * resistencia;

    const porcentajeCaida =
        caidaVoltaje / voltaje * 100;

    return {
        longitudIda: longitudIda,
        longitudRegreso: longitudRegreso,
        longitudTotal: longitudTotal,
        resistencia: resistencia,
        caidaVoltaje: caidaVoltaje,
        porcentajeCaida: porcentajeCaida
    };
}

function encontrarCalibreAdecuado(datos) {
    for (const calibre of calibres) {
        const cumpleAmpacidad =
            datos.corriente <= calibre.ampacidadA;

        const calculo = calcularCaidaConCalibre(
            calibre,
            datos.corriente,
            datos.voltaje,
            datos.longitud,
            datos.material
        );

        const cumpleCaida =
            calculo.porcentajeCaida <= datos.caidaMaxima;

        if (cumpleAmpacidad && cumpleCaida) {
            return {
                calibre: calibre,
                calculo: calculo
            };
        }
    }

    return null;
}

function analizarConductor() {
    const carga = calcularDatosCarga();

    if (carga === null) {
        cambiarMensaje(
            "respuestaConductor",
            "Primero complete correctamente los datos de carga.",
            "no-cumple"
        );

        return;
    }

    const longitud = obtenerNumero("longitud");
    const material = document.getElementById("material").value;
    const ubicacion = document.getElementById("ubicacion").value;
    const tipoConductor = document.getElementById("tipoConductor").value;
    const aislamientoSeleccionado =
        document.getElementById("aislamiento").value;

    const caidaMaxima = obtenerNumero("caidaMaxima");

    if (longitud <= 0) {
        cambiarMensaje(
            "respuestaConductor",
            "Ingrese la distancia desde el tablero hasta la carga para recomendar un conductor.",
            "no-cumple"
        );

        return;
    }

    const aislamientoSugerido = sugerirAislamiento(
        ubicacion,
        aislamientoSeleccionado
    );

    const resultado = encontrarCalibreAdecuado({
        corriente: carga.corriente,
        voltaje: carga.voltaje,
        longitud: longitud,
        material: material,
        caidaMaxima: caidaMaxima
    });

    if (resultado === null) {
        cambiarMensaje(
            "respuestaConductor",
            "No se encontró un calibre adecuado dentro del catálogo disponible. Agregue calibres mayores o revise los datos.",
            "no-cumple"
        );

        resultadoGeneral.conductorAnalizado = true;
        resultadoGeneral.conductorCumple = false;
        resultadoGeneral.calibreRecomendado = null;

        actualizarResumen();

        return;
    }

    const calibre = resultado.calibre;
    const calculo = resultado.calculo;

    document.getElementById("resultadoCorriente").textContent =
        `${redondear(carga.corriente, 2)} A`;

    document.getElementById("resultadoAislamiento").textContent =
        aislamientoSugerido;

    document.getElementById("resultadoCalibre").textContent =
        calibre.nombre;

    document.getElementById("resultadoAmpacidad").textContent =
        `${calibre.ampacidadA} A`;

    document.getElementById("calibreCaida").value =
        calibre.nombre;

    cambiarMensaje(
        "respuestaConductor",
        `Conductor recomendado:
        <strong>${calibre.nombre} de ${material}</strong>.
        La carga requiere ${redondear(carga.corriente, 2)} A;
        el calibre soporta ${calibre.ampacidadA} A de referencia.
        La caída calculada será ${redondear(calculo.porcentajeCaida, 2)} %,
        dentro del límite de ${caidaMaxima} %.`,
        "cumple"
    );

    const pasos = `
        <p><strong>Corriente de la carga:</strong>
        ${redondear(carga.corriente, 2)} A.</p>

        <p><strong>Ubicación seleccionada:</strong>
        ${document.getElementById("ubicacion").options[
            document.getElementById("ubicacion").selectedIndex
        ].text}.</p>

        <p><strong>Tipo de conductor:</strong> ${tipoConductor}.</p>

        <p><strong>Aislamiento sugerido:</strong>
        ${aislamientoSugerido}.</p>

        <p><strong>Calibre recomendado:</strong>
        ${calibre.nombre}.</p>

        <p><strong>Corriente máxima de referencia:</strong>
        ${calibre.ampacidadA} A.</p>

        <p><strong>Caída de tensión estimada:</strong>
        ${redondear(calculo.porcentajeCaida, 2)} %.</p>
    `;

    document.getElementById("pasosConductores").innerHTML = pasos;

    resultadoGeneral.conductorAnalizado = true;
    resultadoGeneral.conductorCumple = true;
    resultadoGeneral.calibreRecomendado = calibre.nombre;

    actualizarResumen();
}


// ============================================================
// CAÍDA DE TENSIÓN
// ============================================================

function calcularCaidaTension() {
    const carga = calcularDatosCarga();

    if (carga === null) {
        cambiarMensaje(
            "respuestaCaida",
            "Primero complete los datos de carga.",
            "no-cumple"
        );

        return;
    }

    const longitudIda = obtenerNumero("longitud");
    const material = document.getElementById("material").value;
    const caidaMaxima = obtenerNumero("caidaMaxima");

    const nombreCalibre =
        document.getElementById("calibreCaida").value;

    const calibre = buscarCalibre(nombreCalibre);

    if (longitudIda <= 0) {
        cambiarMensaje(
            "respuestaCaida",
            "Ingrese la distancia desde el tablero hasta la carga.",
            "no-cumple"
        );

        return;
    }

    const calculo = calcularCaidaConCalibre(
        calibre,
        carga.corriente,
        carga.voltaje,
        longitudIda,
        material
    );

    const cumple =
        calculo.porcentajeCaida <= caidaMaxima;

    document.getElementById("resultadoLongitudIda").textContent =
        `${redondear(calculo.longitudIda, 2)} m`;

    document.getElementById("resultadoLongitudTotal").textContent =
        `${redondear(calculo.longitudTotal, 2)} m`;

    document.getElementById("resultadoResistencia").textContent =
        `${redondear(calculo.resistencia, 4)} Ω`;

    document.getElementById("resultadoCaidaVoltaje").textContent =
        `${redondear(calculo.caidaVoltaje, 2)} V`;

    document.getElementById("resultadoPorcentajeCaida").textContent =
        `${redondear(calculo.porcentajeCaida, 2)} %`;

    document.getElementById("resultadoLimiteCaida").textContent =
        `${caidaMaxima} %`;

    if (cumple) {
        cambiarMensaje(
            "respuestaCaida",
            `La caída de tensión es aceptable.
            Para una distancia de ${redondear(calculo.longitudIda, 2)} m,
            se considera ${redondear(calculo.longitudTotal, 2)} m
            por recorrido de ida y regreso.
            La caída calculada es ${redondear(calculo.porcentajeCaida, 2)} %,
            menor que el límite de ${caidaMaxima} %.`,
            "cumple"
        );
    } else {
        cambiarMensaje(
            "respuestaCaida",
            `La caída de tensión supera el límite permitido.
            Para una distancia de ${redondear(calculo.longitudIda, 2)} m,
            se considera ${redondear(calculo.longitudTotal, 2)} m
            por recorrido de ida y regreso.
            La caída calculada es ${redondear(calculo.porcentajeCaida, 2)} %
            y el límite es ${caidaMaxima} %.
            Use un conductor de mayor sección.`,
            "no-cumple"
        );
    }

    const pasos = `
        <p><strong>Paso 1. Longitud ingresada:</strong>
        ${redondear(calculo.longitudIda, 2)} m.</p>

        <p><strong>Paso 2. Longitud de regreso:</strong>
        ${redondear(calculo.longitudRegreso, 2)} m.</p>

        <p><strong>Paso 3. Longitud total del recorrido:</strong></p>
        <p>Longitud total = ida + regreso.</p>
        <p>Longitud total =
        ${redondear(calculo.longitudIda, 2)} m +
        ${redondear(calculo.longitudRegreso, 2)} m.</p>

        <p><strong>Longitud total =
        ${redondear(calculo.longitudTotal, 2)} m.</strong></p>

        <p><strong>Paso 4. Resistencia del recorrido:</strong></p>
        <p>R = ρ × L total / A.</p>
        <p>R = ${resistividad[material]} ×
        ${redondear(calculo.longitudTotal, 2)} /
        ${calibre.areaMm2}.</p>

        <p><strong>R = ${redondear(calculo.resistencia, 4)} Ω.</strong></p>

        <p><strong>Paso 5. Caída de tensión:</strong></p>
        <p>ΔV = I × R.</p>
        <p>ΔV = ${redondear(carga.corriente, 2)} ×
        ${redondear(calculo.resistencia, 4)}.</p>

        <p><strong>ΔV =
        ${redondear(calculo.caidaVoltaje, 2)} V.</strong></p>

        <p><strong>Paso 6. Porcentaje de caída:</strong></p>
        <p>% caída = (ΔV / V) × 100.</p>
        <p>% caída = (${redondear(calculo.caidaVoltaje, 2)} /
        ${carga.voltaje}) × 100.</p>

        <p><strong>% caída =
        ${redondear(calculo.porcentajeCaida, 2)} %.</strong></p>

        <p><strong>Resultado:</strong>
        ${cumple ? "CUMPLE" : "NO CUMPLE"}.</p>
    `;

    document.getElementById("pasosCaida").innerHTML = pasos;

    resultadoGeneral.caidaAnalizada = true;
    resultadoGeneral.caidaCumple = cumple;
    resultadoGeneral.porcentajeCaida = calculo.porcentajeCaida;

    actualizarResumen();
}

function sugerirCalibreCaida() {
    const carga = calcularDatosCarga();

    if (carga === null) {
        return;
    }

    const longitud = obtenerNumero("longitud");
    const material = document.getElementById("material").value;
    const caidaMaxima = obtenerNumero("caidaMaxima");

    if (longitud <= 0) {
        cambiarMensaje(
            "respuestaCaida",
            "Ingrese la longitud antes de solicitar un calibre recomendado.",
            "no-cumple"
        );

        return;
    }

    const resultado = encontrarCalibreAdecuado({
        corriente: carga.corriente,
        voltaje: carga.voltaje,
        longitud: longitud,
        material: material,
        caidaMaxima: caidaMaxima
    });

    if (resultado === null) {
        cambiarMensaje(
            "respuestaCaida",
            "No se encontró un calibre adecuado dentro del catálogo.",
            "no-cumple"
        );

        return;
    }

    document.getElementById("calibreCaida").value =
        resultado.calibre.nombre;

    cambiarMensaje(
        "respuestaCaida",
        `Se seleccionó el calibre ${resultado.calibre.nombre}.
        Ahora se mostrará el cálculo de caída de tensión.`,
        "cumple"
    );

    calcularCaidaTension();
}


// ============================================================
// FACTOR DE RELLENO
// ============================================================

function agregarGrupoConductor() {
    const nombreCalibre =
        document.getElementById("calibreRelleno").value;

    const cantidad = obtenerNumero("cantidadRelleno");

    if (cantidad < 1 || !Number.isInteger(cantidad)) {
        cambiarMensaje(
            "respuestaRelleno",
            "Ingrese una cantidad entera mayor o igual a uno.",
            "no-cumple"
        );

        return;
    }

    const calibre = buscarCalibre(nombreCalibre);

    const areaPorConductor = calcularAreaCircular(
        calibre.diametroExteriorMm
    );

    gruposConductores.push({
        calibre: calibre.nombre,
        cantidad: cantidad,
        areaPorConductor: areaPorConductor,
        areaTotal: areaPorConductor * cantidad
    });

    document.getElementById("cantidadRelleno").value = 1;

    cambiarMensaje(
        "respuestaRelleno",
        `Se agregaron ${cantidad} conductor(es) de calibre ${calibre.nombre}.`,
        "cumple"
    );

    renderizarTablaConductores();
}

function renderizarTablaConductores() {
    const cuerpoTabla = document.getElementById(
        "cuerpoTablaConductores"
    );

    if (gruposConductores.length === 0) {
        cuerpoTabla.innerHTML = `
            <tr>
                <td colspan="5" class="tabla-vacia">
                    Aún no se han agregado conductores.
                </td>
            </tr>
        `;

        return;
    }

    cuerpoTabla.innerHTML = "";

    gruposConductores.forEach(function (grupo, indice) {
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${grupo.calibre}</td>
            <td>${redondear(grupo.areaPorConductor, 2)} mm²</td>
            <td>${grupo.cantidad}</td>
            <td>${redondear(grupo.areaTotal, 2)} mm²</td>
            <td>
                <button
                    class="boton-eliminar"
                    onclick="eliminarGrupoConductor(${indice})"
                >
                    Eliminar
                </button>
            </td>
        `;

        cuerpoTabla.appendChild(fila);
    });
}

function eliminarGrupoConductor(indice) {
    gruposConductores.splice(indice, 1);

    renderizarTablaConductores();

    cambiarMensaje(
        "respuestaRelleno",
        "El grupo de conductores fue eliminado.",
        "advertencia"
    );
}

function obtenerDatosRelleno() {
    const cantidadTotal = gruposConductores.reduce(
        function (acumulado, grupo) {
            return acumulado + grupo.cantidad;
        },
        0
    );

    const areaTotal = gruposConductores.reduce(
        function (acumulado, grupo) {
            return acumulado + grupo.areaTotal;
        },
        0
    );

    return {
        cantidadTotal: cantidadTotal,
        areaTotal: areaTotal
    };
}

function calcularRelleno() {
    if (gruposConductores.length === 0) {
        cambiarMensaje(
            "respuestaRelleno",
            "Agregue al menos un conductor antes de calcular el relleno.",
            "no-cumple"
        );

        return;
    }

    const nombreTubo =
        document.getElementById("tuboSeleccionado").value;

    const tubo = buscarTubo(nombreTubo);

    const datos = obtenerDatosRelleno();

    const areaTubo = calcularAreaCircular(
        tubo.diametroInternoMm
    );

    const porcentajeRelleno =
        datos.areaTotal / areaTubo * 100;

    const limite = obtenerLimiteRelleno(
        datos.cantidadTotal
    );

    const cumple = porcentajeRelleno <= limite;

    document.getElementById(
        "resultadoCantidadConductores"
    ).textContent = datos.cantidadTotal;

    document.getElementById(
        "resultadoAreaConductores"
    ).textContent = `${redondear(datos.areaTotal, 2)} mm²`;

    document.getElementById(
        "resultadoAreaTubo"
    ).textContent = `${redondear(areaTubo, 2)} mm²`;

    document.getElementById(
        "resultadoRelleno"
    ).textContent = `${redondear(porcentajeRelleno, 2)} %`;

    if (cumple) {
        cambiarMensaje(
            "respuestaRelleno",
            `El tubo seleccionado es adecuado.
            Los conductores ocupan ${redondear(porcentajeRelleno, 2)} %
            del espacio y el límite aplicado es ${limite} %.`,
            "cumple"
        );
    } else {
        cambiarMensaje(
            "respuestaRelleno",
            `El tubo seleccionado es insuficiente.
            Los conductores ocupan ${redondear(porcentajeRelleno, 2)} %
            del espacio y el límite aplicado es ${limite} %.
            Seleccione un tubo de mayor diámetro.`,
            "no-cumple"
        );
    }

    let detalleConductores = "";

    gruposConductores.forEach(function (grupo) {
        detalleConductores += `
            <p>${grupo.cantidad} conductor(es) de
            ${grupo.calibre}: ${redondear(grupo.areaTotal, 2)} mm².</p>
        `;
    });

    const pasos = `
        <p><strong>Paso 1. Conductores ingresados:</strong></p>
        ${detalleConductores}

        <p><strong>Paso 2. Área total de conductores:</strong>
        ${redondear(datos.areaTotal, 2)} mm².</p>

        <p><strong>Paso 3. Tubo seleccionado:</strong>
        ${tubo.nombre}.</p>

        <p>Diámetro interno:
        ${tubo.diametroInternoMm} mm.</p>

        <p><strong>Área interna del tubo:</strong>
        ${redondear(areaTubo, 2)} mm².</p>

        <p><strong>Paso 4. Factor de relleno:</strong></p>
        <p>Relleno = (Área de conductores / Área del tubo) × 100.</p>

        <p>Relleno = (${redondear(datos.areaTotal, 2)} /
        ${redondear(areaTubo, 2)}) × 100.</p>

        <p><strong>Relleno =
        ${redondear(porcentajeRelleno, 2)} %.</strong></p>

        <p><strong>Paso 5. Límite aplicado:</strong>
        ${limite} %.</p>

        <p><strong>Resultado:</strong>
        ${cumple ? "CUMPLE" : "NO CUMPLE"}.</p>
    `;

    document.getElementById("pasosRelleno").innerHTML = pasos;

    resultadoGeneral.rellenoAnalizado = true;
    resultadoGeneral.rellenoCumple = cumple;
    resultadoGeneral.porcentajeRelleno = porcentajeRelleno;

    actualizarResumen();
}

function sugerirTuboAdecuado() {
    if (gruposConductores.length === 0) {
        cambiarMensaje(
            "respuestaRelleno",
            "Agregue conductores antes de solicitar una sugerencia de tubo.",
            "no-cumple"
        );

        return;
    }

    const datos = obtenerDatosRelleno();

    const limite = obtenerLimiteRelleno(
        datos.cantidadTotal
    );

    for (const tubo of tubosConduit) {
        const areaTubo = calcularAreaCircular(
            tubo.diametroInternoMm
        );

        const porcentaje =
            datos.areaTotal / areaTubo * 100;

        if (porcentaje <= limite) {
            document.getElementById("tuboSeleccionado").value =
                tubo.nombre;

            cambiarMensaje(
                "respuestaRelleno",
                `Se sugirió ${tubo.nombre}.
                Ahora se mostrará la verificación completa.`,
                "cumple"
            );

            calcularRelleno();

            return;
        }
    }

    cambiarMensaje(
        "respuestaRelleno",
        "No se encontró un tubo adecuado dentro del catálogo.",
        "no-cumple"
    );
}


// ============================================================
// RESUMEN FINAL
// ============================================================

function actualizarResumen() {
    const resumenCarga = document.getElementById("resumenCarga");
    const resumenEstadoCarga =
        document.getElementById("resumenEstadoCarga");

    if (resultadoGeneral.cargaCalculada) {
        resumenCarga.textContent =
            `${redondear(resultadoGeneral.potencia, 2)} W - ` +
            `${redondear(resultadoGeneral.corriente, 2)} A`;

        resumenEstadoCarga.textContent = "Completado";
    } else {
        resumenCarga.textContent = "Pendiente";
        resumenEstadoCarga.textContent = "Pendiente";
    }

    const resumenConductor =
        document.getElementById("resumenConductor");

    const resumenEstadoConductor =
        document.getElementById("resumenEstadoConductor");

    if (resultadoGeneral.conductorAnalizado) {
        resumenConductor.textContent =
            resultadoGeneral.calibreRecomendado
                ? `Calibre recomendado: ${resultadoGeneral.calibreRecomendado}`
                : "No se encontró calibre";

        resumenEstadoConductor.textContent =
            resultadoGeneral.conductorCumple
                ? "Cumple"
                : "No cumple";
    } else {
        resumenConductor.textContent = "Pendiente";
        resumenEstadoConductor.textContent = "Pendiente";
    }

    const resumenCaida = document.getElementById("resumenCaida");
    const resumenEstadoCaida =
        document.getElementById("resumenEstadoCaida");

    if (resultadoGeneral.caidaAnalizada) {
        resumenCaida.textContent =
            `${redondear(resultadoGeneral.porcentajeCaida, 2)} %`;

        resumenEstadoCaida.textContent =
            resultadoGeneral.caidaCumple
                ? "Cumple"
                : "No cumple";
    } else {
        resumenCaida.textContent = "Pendiente";
        resumenEstadoCaida.textContent = "Pendiente";
    }

    const resumenRelleno =
        document.getElementById("resumenRelleno");

    const resumenEstadoRelleno =
        document.getElementById("resumenEstadoRelleno");

    if (resultadoGeneral.rellenoAnalizado) {
        resumenRelleno.textContent =
            `${redondear(resultadoGeneral.porcentajeRelleno, 2)} %`;

        resumenEstadoRelleno.textContent =
            resultadoGeneral.rellenoCumple
                ? "Cumple"
                : "No cumple";
    } else {
        resumenRelleno.textContent = "Pendiente";
        resumenEstadoRelleno.textContent = "Pendiente";
    }

    actualizarEstadoGeneral();
    actualizarRecomendaciones();
}

function actualizarEstadoGeneral() {
    const estadoGeneral =
        document.getElementById("estadoGeneral");

    if (!resultadoGeneral.cargaCalculada) {
        estadoGeneral.textContent =
            "Complete los módulos para obtener el resultado final.";

        estadoGeneral.className =
            "estado-general neutral";

        return;
    }

    if (
        !resultadoGeneral.conductorAnalizado ||
        !resultadoGeneral.caidaAnalizada ||
        !resultadoGeneral.rellenoAnalizado
    ) {
        estadoGeneral.textContent =
            "Hay módulos pendientes de completar.";

        estadoGeneral.className =
            "estado-general advertencia";

        return;
    }

    const cumpleTodo =
        resultadoGeneral.conductorCumple &&
        resultadoGeneral.caidaCumple &&
        resultadoGeneral.rellenoCumple;

    if (cumpleTodo) {
        estadoGeneral.textContent =
            "RESULTADO GENERAL: LA INSTALACIÓN CUMPLE.";

        estadoGeneral.className =
            "estado-general cumple";
    } else {
        estadoGeneral.textContent =
            "RESULTADO GENERAL: LA INSTALACIÓN NO CUMPLE.";

        estadoGeneral.className =
            "estado-general no-cumple";
    }
}

function actualizarRecomendaciones() {
    const recomendaciones = [];

    if (!resultadoGeneral.cargaCalculada) {
        recomendaciones.push(
            "Ingrese voltaje y potencia, o voltaje y corriente, para calcular la carga."
        );
    }

    if (!resultadoGeneral.conductorAnalizado) {
        recomendaciones.push(
            "Analice el conductor para obtener una recomendación de calibre y aislamiento."
        );
    }

    if (!resultadoGeneral.caidaAnalizada) {
        recomendaciones.push(
            "Calcule la caída de tensión después de ingresar la distancia y seleccionar un calibre."
        );
    }

    if (resultadoGeneral.caidaCumple === false) {
        recomendaciones.push(
            "La caída de tensión es alta. Utilice un conductor de mayor sección o reduzca la distancia."
        );
    }

    if (!resultadoGeneral.rellenoAnalizado) {
        recomendaciones.push(
            "Agregue los conductores y calcule el factor de relleno del tubo."
        );
    }

    if (resultadoGeneral.rellenoCumple === false) {
        recomendaciones.push(
            "El tubo es insuficiente. Seleccione un tubo de mayor diámetro o reduzca la cantidad de conductores."
        );
    }

    if (
        resultadoGeneral.conductorCumple === true &&
        resultadoGeneral.caidaCumple === true &&
        resultadoGeneral.rellenoCumple === true
    ) {
        recomendaciones.push(
            "Todos los módulos evaluados cumplen. Verifique los valores con la tabla y normativa utilizadas en clase."
        );
    }

    if (recomendaciones.length === 0) {
        recomendaciones.push(
            "Complete los módulos para recibir recomendaciones."
        );
    }

    document.getElementById("textoRecomendaciones").innerHTML =
        recomendaciones.map(function (recomendacion) {
            return `<p>${recomendacion}</p>`;
        }).join("");
}


// ============================================================
// CASOS DE PRUEBA
// ============================================================

function crearGrupo(nombreCalibre, cantidad) {
    const calibre = buscarCalibre(nombreCalibre);

    const areaPorConductor = calcularAreaCircular(
        calibre.diametroExteriorMm
    );

    return {
        calibre: calibre.nombre,
        cantidad: cantidad,
        areaPorConductor: areaPorConductor,
        areaTotal: areaPorConductor * cantidad
    };
}

function limpiarFormulario() {
    document.getElementById("voltaje").value = "";
    document.getElementById("potencia").value = "";
    document.getElementById("corriente").value = "";
    document.getElementById("longitud").value = "";
    document.getElementById("caidaMaxima").value = 3;

    document.getElementById("material").value = "cobre";
    document.getElementById("ubicacion").value = "interior";
    document.getElementById("tipoConductor").value = "fase";
    document.getElementById("aislamiento").value = "automatico";

    document.getElementById("calibreSeleccionado").selectedIndex = 0;
    document.getElementById("calibreCaida").selectedIndex = 0;
    document.getElementById("calibreRelleno").selectedIndex = 0;
    document.getElementById("tuboSeleccionado").selectedIndex = 0;

    document.getElementById("cantidadRelleno").value = 1;

    gruposConductores = [];

    resultadoGeneral = {
        cargaCalculada: false,
        potencia: null,
        corriente: null,

        conductorAnalizado: false,
        conductorCumple: null,
        calibreRecomendado: null,

        caidaAnalizada: false,
        caidaCumple: null,
        porcentajeCaida: null,

        rellenoAnalizado: false,
        rellenoCumple: null,
        porcentajeRelleno: null
    };

    renderizarTablaConductores();

    document.getElementById("resultadoCorriente").textContent = "--";
    document.getElementById("resultadoAislamiento").textContent = "--";
    document.getElementById("resultadoCalibre").textContent = "--";
    document.getElementById("resultadoAmpacidad").textContent = "--";

    document.getElementById("resultadoLongitudIda").textContent = "--";
    document.getElementById("resultadoLongitudTotal").textContent = "--";
    document.getElementById("resultadoResistencia").textContent = "--";
    document.getElementById("resultadoCaidaVoltaje").textContent = "--";
    document.getElementById("resultadoPorcentajeCaida").textContent = "--";
    document.getElementById("resultadoLimiteCaida").textContent = "--";

    document.getElementById(
        "resultadoCantidadConductores"
    ).textContent = "--";

    document.getElementById(
        "resultadoAreaConductores"
    ).textContent = "--";

    document.getElementById("resultadoAreaTubo").textContent = "--";
    document.getElementById("resultadoRelleno").textContent = "--";

    cambiarMensaje(
        "respuestaCarga",
        "Ingrese el voltaje y la potencia o corriente para empezar.",
        "neutral"
    );

    cambiarMensaje(
        "respuestaConductor",
        "Primero complete los datos de carga.",
        "neutral"
    );

    cambiarMensaje(
        "respuestaCaida",
        "Primero complete los datos de carga y la distancia.",
        "neutral"
    );

    cambiarMensaje(
        "respuestaRelleno",
        "Agregue los conductores que irán dentro del tubo.",
        "neutral"
    );

    document.getElementById("pasosCarga").textContent =
        "El procedimiento aparecerá después de calcular la carga.";

    document.getElementById("pasosConductores").textContent =
        "El procedimiento aparecerá después del análisis.";

    document.getElementById("pasosCaida").textContent =
        "El procedimiento aparecerá después del cálculo.";

    document.getElementById("pasosRelleno").textContent =
        "El procedimiento aparecerá después del cálculo.";

    actualizarResumen();
}

function cargarCasoCumple() {
    limpiarFormulario();

    document.getElementById("voltaje").value = 120;
    document.getElementById("potencia").value = 1200;
    document.getElementById("longitud").value = 15;
    document.getElementById("caidaMaxima").value = 3;

    document.getElementById("material").value = "cobre";
    document.getElementById("ubicacion").value = "conduit";

    document.getElementById("calibreSeleccionado").value = "12 AWG";
    document.getElementById("calibreCaida").value = "12 AWG";

    gruposConductores = [
        crearGrupo("12 AWG", 3)
    ];

    document.getElementById("tuboSeleccionado").value =
        "Conduit de 3/4 pulgada";

    renderizarTablaConductores();

    calcularDatosCarga();
    analizarConductor();
    calcularCaidaTension();
    calcularRelleno();
}

function cargarCasoCaidaAlta() {
    limpiarFormulario();

    document.getElementById("voltaje").value = 120;
    document.getElementById("potencia").value = 1800;

    // Este caso utiliza 100 m a propósito para provocar caída alta.
    document.getElementById("longitud").value = 100;

    document.getElementById("caidaMaxima").value = 3;

    document.getElementById("material").value = "cobre";
    document.getElementById("ubicacion").value = "conduit";

    document.getElementById("calibreSeleccionado").value = "14 AWG";
    document.getElementById("calibreCaida").value = "14 AWG";

    gruposConductores = [
        crearGrupo("14 AWG", 3)
    ];

    document.getElementById("tuboSeleccionado").value =
        "Conduit de 3/4 pulgada";

    renderizarTablaConductores();

    calcularDatosCarga();
    analizarConductor();
    calcularCaidaTension();
    calcularRelleno();
}

function cargarCasoRellenoAlto() {
    limpiarFormulario();

    document.getElementById("voltaje").value = 120;
    document.getElementById("potencia").value = 600;
    document.getElementById("longitud").value = 10;
    document.getElementById("caidaMaxima").value = 3;

    document.getElementById("material").value = "cobre";
    document.getElementById("ubicacion").value = "conduit";

    document.getElementById("calibreSeleccionado").value = "12 AWG";
    document.getElementById("calibreCaida").value = "12 AWG";

    gruposConductores = [
        crearGrupo("10 AWG", 8)
    ];

    document.getElementById("tuboSeleccionado").value =
        "Conduit de 1/2 pulgada";

    renderizarTablaConductores();

    calcularDatosCarga();
    analizarConductor();
    calcularCaidaTension();
    calcularRelleno();
}


// ============================================================
// PESTAÑAS Y BOTONES
// ============================================================

function configurarPestanas() {
    const botones = document.querySelectorAll(".pestana");

    const contenidos = document.querySelectorAll(
        ".contenido-pestana"
    );

    botones.forEach(function (boton) {
        boton.addEventListener("click", function () {
            const idPestana = boton.dataset.tab;

            botones.forEach(function (item) {
                item.classList.remove("activa");
            });

            contenidos.forEach(function (contenido) {
                contenido.classList.remove("activa");
            });

            boton.classList.add("activa");

            document.getElementById(idPestana).classList.add("activa");
        });
    });
}

function configurarEventos() {
    document.getElementById("btnCalcularCarga").addEventListener(
        "click",
        calcularDatosCarga
    );

    document.getElementById("btnLimpiar").addEventListener(
        "click",
        limpiarFormulario
    );

    document.getElementById("btnAnalizarConductor").addEventListener(
        "click",
        analizarConductor
    );

    document.getElementById("btnCalcularCaida").addEventListener(
        "click",
        calcularCaidaTension
    );

    document.getElementById("btnSugerirCalibre").addEventListener(
        "click",
        sugerirCalibreCaida
    );

    document.getElementById("btnAgregarConductor").addEventListener(
        "click",
        agregarGrupoConductor
    );

    document.getElementById("btnCalcularRelleno").addEventListener(
        "click",
        calcularRelleno
    );

    document.getElementById("btnSugerirTubo").addEventListener(
        "click",
        sugerirTuboAdecuado
    );

    document.getElementById("btnCasoCumple").addEventListener(
        "click",
        cargarCasoCumple
    );

    document.getElementById("btnCasoCaida").addEventListener(
        "click",
        cargarCasoCaidaAlta
    );

    document.getElementById("btnCasoRelleno").addEventListener(
        "click",
        cargarCasoRellenoAlto
    );
}


// ============================================================
// INICIO DEL PROGRAMA
// ============================================================

iniciarListas();
configurarPestanas();
configurarEventos();
limpiarFormulario();