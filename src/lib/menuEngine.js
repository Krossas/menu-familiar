// lib/menuEngine.js
// Algoritmo de generación del menú semanal.
// Principios:
//   1. No repetir el mismo ingrediente principal en días consecutivos (ventana configurable)
//   2. Balancear el perfil nutricional entre comida y cena del mismo día
//   3. No repetir el mismo plato en la misma semana
//   4. Degradar las restricciones progresivamente si no hay candidatos suficientes

// ── Utilidades internas ─────────────────────────────────────────────────────

// Baraja un array sin modificar el original (algoritmo Fisher-Yates)
function barajar(arr) {
  const resultado = [...arr];
  for (let i = resultado.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [resultado[i], resultado[j]] = [resultado[j], resultado[i]];
  }
  return resultado;
}

// Devuelve los perfiles de cena permitidos según el perfil de la comida del mismo día.
// Lee las reglas desde la configuración del Google Sheets.
function perfilesCenaPermitidos(perfilComida, config) {
  const clave = `perfiles_cena_si_comida_${perfilComida}`;
  // Si no existe la regla en config, no aplicar restricción
  return config[clave] || null;
}

// Elige el primer plato válido de un pool aplicando restricciones con degradación progresiva.
// Intento 1: sin repetir semana + sin repetir ingrediente + perfil correcto
// Intento 2: relaja la restricción de ingrediente
// Intento 3: relaja también el perfil
// Último recurso: cualquier plato del pool (evita bloqueos con bases de datos pequeñas)
function elegirPlato(pool, platosUsadosSemana, ingredientesRecientes, perfilesPermitidos) {
  const filtros = [
    // Intento 1: todas las restricciones
    p => !platosUsadosSemana.has(p.id)
      && !ingredientesRecientes.includes(p.ingrediente_principal)
      && (perfilesPermitidos === null || perfilesPermitidos.includes(p.perfil)),

    // Intento 2: relajar ingrediente
    p => !platosUsadosSemana.has(p.id)
      && (perfilesPermitidos === null || perfilesPermitidos.includes(p.perfil)),

    // Intento 3: relajar también perfil
    p => !platosUsadosSemana.has(p.id),

    // Último recurso
    () => true,
  ];

  for (const filtro of filtros) {
    const candidatos = pool.filter(filtro);
    if (candidatos.length > 0) return candidatos[0];
  }

  return null;
}

// ── Funciones públicas ──────────────────────────────────────────────────────

// Genera un menú completo de 7 días con comida y cena para cada uno.
export function generarMenuSemanal(platos, config) {
  const activos = platos.filter(p => p.activo);

  // Pools barajados para garantizar variedad en cada generación
  const poolComidas = barajar(activos.filter(p => p.tipo === 'comida'));
  const poolCenas   = barajar(activos.filter(p => p.tipo === 'cena'));

  const menu                = [];
  const platosUsadosSemana  = new Set();
  // Ventana deslizante de ingredientes recientes (×2 porque son comida+cena por día)
  const ventanaDias         = (config.ventana_sin_repetir_ingrediente || 2);
  const ingredientesRecientes = [];

  for (let dia = 0; dia < 7; dia++) {
    // Elegir la comida (sin restricción de perfil)
    const comida = elegirPlato(poolComidas, platosUsadosSemana, ingredientesRecientes, null);
    if (!comida) continue;

    // Elegir la cena equilibrada respecto a la comida
    const permisosCena = perfilesCenaPermitidos(comida.perfil, config);
    const cena = elegirPlato(poolCenas, platosUsadosSemana, ingredientesRecientes, permisosCena);
    if (!cena) continue;

    menu.push({ dia, comida, cena });

    // Marcar platos como usados en la semana
    platosUsadosSemana.add(comida.id);
    platosUsadosSemana.add(cena.id);

    // Actualizar ventana de ingredientes recientes
    ingredientesRecientes.push(comida.ingrediente_principal, cena.ingrediente_principal);
    const limiteVentana = ventanaDias * 2;
    if (ingredientesRecientes.length > limiteVentana) {
      ingredientesRecientes.splice(0, ingredientesRecientes.length - limiteVentana);
    }
  }

  return menu;
}

// Regenera automáticamente un plato concreto dentro del menú existente.
// Respeta el equilibrio con el otro plato del mismo día y los ingredientes adyacentes.
export function regenerarPlato(menu, platos, dia, tipo, config) {
  const diaActual = menu[dia];
  if (!diaActual) return menu;

  const pool = barajar(platos.filter(p => p.activo && p.tipo === tipo));

  // Platos ya usados esta semana (excepto el que vamos a reemplazar)
  const platosUsados = new Set(
    menu
      .flatMap(d => [d.comida?.id, d.cena?.id])
      .filter(id => id !== undefined && id !== diaActual[tipo]?.id)
  );

  // Ingredientes de los días adyacentes para evitar repetición
  const ingredientesAdyacentes = [];
  if (dia > 0 && menu[dia - 1]) {
    ingredientesAdyacentes.push(
      menu[dia - 1].comida?.ingrediente_principal,
      menu[dia - 1].cena?.ingrediente_principal
    );
  }
  if (dia < menu.length - 1 && menu[dia + 1]) {
    ingredientesAdyacentes.push(
      menu[dia + 1].comida?.ingrediente_principal,
      menu[dia + 1].cena?.ingrediente_principal
    );
  }

  // Si se regenera la cena, respetar el equilibrio con la comida actual
  let permisos = null;
  if (tipo === 'cena' && diaActual.comida) {
    permisos = perfilesCenaPermitidos(diaActual.comida.perfil, config);
  }

  const nuevo = elegirPlato(pool, platosUsados, ingredientesAdyacentes.filter(Boolean), permisos);
  if (!nuevo) return menu;

  // Devolver un nuevo array de menú (inmutabilidad para React)
  const nuevoMenu = [...menu];
  nuevoMenu[dia] = { ...diaActual, [tipo]: nuevo };
  return nuevoMenu;
}

// Devuelve la lista de alternativas para el SelectorPlato.
// Excluye el plato actual y los ya usados en la semana, y aplica el equilibrio de perfil.
export function obtenerAlternativas(menu, platos, dia, tipo, config) {
  const diaActual  = menu[dia];
  const pool       = platos.filter(p => p.activo && p.tipo === tipo);

  // Excluir platos ya usados en la semana menos el actual (para que aparezca marcado)
  const platosUsados = new Set(
    menu
      .flatMap(d => [d.comida?.id, d.cena?.id])
      .filter(id => id !== undefined && id !== diaActual?.[tipo]?.id)
  );

  let permisos = null;
  if (tipo === 'cena' && diaActual?.comida) {
    permisos = perfilesCenaPermitidos(diaActual.comida.perfil, config);
  }

  // Candidatos con todas las restricciones
  let candidatos = pool.filter(p =>
    !platosUsados.has(p.id) &&
    (permisos === null || permisos.includes(p.perfil))
  );

  // Si no hay suficientes, incluir todos los del tipo (sin filtro de semana ni perfil)
  if (candidatos.length < 3) {
    candidatos = pool;
  }

  // El plato actual siempre aparece primero (para que el usuario sepa cuál tiene)
  const actual = diaActual?.[tipo];
  if (actual) {
    candidatos = [actual, ...candidatos.filter(p => p.id !== actual.id)];
  }

  return candidatos;
}
