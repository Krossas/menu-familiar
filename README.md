# 🍽️ Menú Familiar

App de planificación de menús semanales para toda la familia.

---

## Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior
- [Android Studio](https://developer.android.com/studio) (solo si quieres generar el APK)
- Una cuenta de Google con el Google Sheets configurado (ver más abajo)

---

## 1. Configurar Google Sheets

### 1.1 Importar los CSV

1. Crea un Google Sheets nuevo en [sheets.google.com](https://sheets.google.com)
2. En la **hoja 1**: `Archivo → Importar → Subir` el fichero `platos.csv`
   - Separador: **coma**
   - Renombra la hoja como `platos`
3. Crea una **hoja 2** y repite con `config.csv`
   - Renómbrala `config`
4. Comparte el Sheets con tu mujer desde el botón "Compartir" (acceso de edición)

### 1.2 Publicar el Sheets como CSV

Para cada hoja:

1. `Archivo → Compartir → Publicar en la web`
2. Selecciona la hoja (`platos` o `config`) y formato **Valores separados por comas (.csv)**
3. Pulsa **Publicar** y copia la URL generada

Las URLs tienen este aspecto:
```
https://docs.google.com/spreadsheets/d/XXXXXXXXXXX/pub?gid=0&single=true&output=csv
```

### 1.3 Pegar las URLs en la app

Abre el fichero `src/config.js` y pega las URLs:

```js
export const CONFIG = {
  URL_PLATOS: 'https://docs.google.com/spreadsheets/d/.../pub?...',
  URL_CONFIG: 'https://docs.google.com/spreadsheets/d/.../pub?...',
  CACHE_HORAS: 24,
};
```

---

## 2. Instalar y arrancar en local

```bash
# Instalar dependencias
npm install

# Arrancar en el navegador (modo desarrollo)
npm run dev
```

Abre `http://localhost:5173` en el navegador o en el navegador de tu móvil
(si estás en la misma red WiFi, usa la IP de tu ordenador en lugar de localhost).

---

## 3. Compilar para producción

```bash
npm run build
```

Genera la carpeta `dist/` con los ficheros estáticos listos para Capacitor.

---

## 4. Exportar a APK (Android)

### 4.1 Instalar Capacitor

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Menú Familiar" "com.tufamilia.menufamiliar" --web-dir dist
npx cap add android
```

### 4.2 Sincronizar y abrir Android Studio

Cada vez que hagas cambios en el código:

```bash
npm run build
npx cap sync android
npx cap open android
```

### 4.3 Generar el APK en Android Studio

1. `Build → Build Bundle(s) / APK(s) → Build APK(s)`
2. El APK aparece en `android/app/build/outputs/apk/debug/app-debug.apk`
3. Cópialo al móvil e instálalo (necesitarás activar "Instalar desde fuentes desconocidas" en Ajustes → Seguridad)

---

## 5. Flujo de trabajo habitual

| Acción | Cómo |
|---|---|
| Añadir un plato nuevo | Editar el Google Sheets directamente |
| Desactivar un plato temporalmente | Cambiar `activo` a `FALSE` en el Sheets |
| Ver los cambios en la app | Pulsar el icono 🔄 en la cabecera (fuerza recarga) |
| Generar menú semanal | Botón "Generar" en la pestaña Menú |
| Cambiar un plato del menú | Pulsar la flecha `›` en cualquier tarjeta |
| Compartir la lista de la compra | Pestaña Compra → botón Compartir |

---

## 6. Estructura del proyecto

```
src/
  config.js           ← URLs del Google Sheets (editar antes de compilar)
  main.jsx            ← Punto de entrada
  App.jsx             ← Componente raíz y navegación
  index.css           ← Estilos globales y directivas Tailwind

  lib/
    sheets.js         ← Carga y caché de datos desde Google Sheets
    menuEngine.js     ← Algoritmo de generación y modificación del menú
    utils.js          ← Constantes y funciones compartidas

  hooks/
    usePlatos.js      ← Hook de carga de platos y configuración
    useMenu.js        ← Hook de estado del menú semanal

  components/
    NavBar.jsx        ← Barra de navegación inferior
    MenuSemanal.jsx   ← Grid del menú de 7 días
    SelectorPlato.jsx ← Panel de selección de plato alternativo
    IdeasRapidas.jsx  ← Sugerencias aleatorias por tipo
    Salsas.jsx        ← Catálogo de salsas
    ListaCompra.jsx   ← Lista de la compra con checklist
```

---

## 7. Editar los platos (referencia de columnas)

| Columna | Valores posibles | Notas |
|---|---|---|
| `tipo` | `comida` / `cena` / `merienda` / `salsa` | |
| `perfil` | `proteina` / `pescado` / `verdura` / `legumbres` / `mixto` / `fruta` | Afecta al equilibrio comida/cena |
| `tiempo_min` | número entero | En minutos |
| `nino_ok` | `TRUE` / `FALSE` | Mayúsculas exactas |
| `activo` | `TRUE` / `FALSE` | `FALSE` = desactivado sin borrar |
| `tags` | texto separado por `\|` | Ej: `rapido\|horno\|batch` |
