# Pizarra Lumi

App de aprendizaje adaptativo para 3° a 6° grado (Provincia de Buenos Aires): Matemática, Prácticas del Lenguaje e Inglés, con tutora de pistas sin IA, panel docente, tareas desde PDF, evaluaciones y cursos con código.

**Versión 2:** cada curso tiene grado (3° a 6°) e Inglés activable; 99 habilidades con diagnóstico por grado y repaso del grado anterior; evaluaciones con apertura, cierre, tiempo límite, intento único y nota. Es un sitio independiente del prototipo de 4° grado, con su propio proyecto de Supabase: para publicarlo, seguí [PUBLICAR.md](PUBLICAR.md).

Es un sitio estático (`index.html` + `config.js`) que guarda los datos en **Supabase**.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La app completa (alumnos y docentes). |
| `config.js` | URL y clave pública de tu proyecto de Supabase. Es lo único que hay que completar. |
| `supabase/schema.sql` | Tablas, funciones y permisos de la base. Se pega una vez en Supabase. |
| `supabase/migracion_v2.sql` | Grados, Inglés por curso y evaluaciones. Se ejecuta después de `schema.sql`; se puede repetir sin riesgo. |
| `contenidos/<grado>/<materia>.js` | Habilidades, ejercicios y explicaciones de cada grado. Se cargan solo cuando hacen falta. |
| `pruebas/` | Base local (PostgreSQL + PostgREST) y pruebas en navegador. |
| `PUBLICAR.md` | Pasos para preparar la base y publicar el sitio. |

## Puesta en marcha (unos 15 minutos)

### 1. Crear la base en Supabase
1. Entrá a [supabase.com](https://supabase.com), creá una cuenta y un **proyecto nuevo** (plan gratuito).
2. En **Region** elegí **South America (São Paulo)**.
3. Cuando termine de crearse, abrí **SQL Editor → New query**, pegá todo el contenido de `supabase/schema.sql` y tocá **Run**. Tiene que decir *Success*. Después hacé lo mismo con `supabase/migracion_v2.sql`.
4. Andá a **Project Settings → API** (o **Data API** / **API Keys**) y copiá:
   - **Project URL** (ej. `https://abcdefghijklm.supabase.co`)
   - la clave **anon** o **publishable**. Es pública: está pensada para ir en la página.
   - **No copies nunca la clave `service_role` / `secret`.**

### 2. Completar `config.js`
```js
window.LUMI_CONFIG = {
  supabaseUrl: 'https://abcdefghijklm.supabase.co',
  supabaseAnonKey: 'la-clave-anon-o-publishable'
};
```

### 3. Publicar con GitHub Pages
1. Creá un repositorio **público** (por ejemplo `pizarra-lumi-3a6`) y subí estos archivos.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)` → **Save**.
3. En uno o dos minutos la app queda en `https://TU-USUARIO.github.io/pizarra-lumi/`.

(Si preferís Netlify: arrastrá la carpeta a [app.netlify.com/drop](https://app.netlify.com/drop). Funciona igual.)

### 4. Primer uso
1. La docente entra al sitio, toca **¿Primera vez? Creá tu cuenta**, elige usuario y clave de 4 números, y carga división y turno.
2. Copia el **enlace del curso** (o dicta el **código**, ej. `ABC-234`) y carga los nombres de los alumnos separados por `;`.
3. Cada alumno abre el enlace, toca su nombre y la primera vez crea su clave de 4 números.

## Seguridad

- Las tablas tienen **RLS activado sin políticas**: con la clave pública nadie puede leerlas ni escribirlas directamente.
- Todo pasa por **funciones** que verifican una sesión: cada docente toca solo sus cursos y cada alumno solo su avance.
- Las claves se guardan **cifradas (bcrypt)**. Tras **5 intentos fallidos**, el ingreso se bloquea **5 minutos**.
- Las sesiones vencen (docente 12 h, alumno 8 h). Resetear la clave de un alumno cierra su sesión.
- Quien tenga el código o el enlace de un curso ve **los nombres** de ese curso: usen solo nombre o apodo, sin apellido.
- Si un código circula fuera del curso, la docente lo cambia desde el panel y el anterior deja de funcionar.

## Antes de usarlo con alumnos reales

- **Consentimiento** firmado por las familias y política de privacidad (Ley 25.326 de Protección de Datos Personales y Ley 26.061).
- Los datos quedan en servidores de Supabase en **São Paulo (Brasil)**: consultá con un abogado si hace falta algún recaudo por transferencia internacional.
- Aval de la escuela (DGCyE para públicas, DIEGEP para privadas).
- Según la política actual de Supabase, los proyectos gratuitos se **pausan tras una semana sin uso**; se reactivan desde el panel. Para uso diario conviene el plan pago.

## Limitaciones conocidas

- Las preguntas automáticas desde PDF son de lectura y vocabulario (sin IA): la docente debe revisarlas antes de enviar.
- Las evaluaciones no tienen supervisión: el alumno puede abrir otras pestañas. El tiempo, el cierre y el intento único sí los controla la base.
- Los PDF escaneados como foto no se pueden leer; se guarda solo el texto (hasta unos 15.000 caracteres), no el archivo.
- No hay límite de intentos para adivinar códigos de curso (son 6 caracteres de 32 posibles: más de mil millones de combinaciones).
