# Pizarra Lumi (3° a 6°) · Cómo publicar

Este sitio es **independiente** del prototipo de 4° grado: tiene su propio proyecto de Supabase y se publica aparte. El prototipo de 4° (rama `main`, su propio proyecto de Supabase) no se toca.

## 1. Base de datos (proyecto de Supabase de este sitio)

En **SQL Editor → New query**, ejecutá en este orden:

1. `supabase/schema.sql` → **Run**. Tiene que decir *Success*.
2. `supabase/migracion_v2.sql` → **Run**. Agrega grados, Inglés por curso y evaluaciones.

Los dos archivos se pueden volver a ejecutar sin perder datos. Si aparecen avisos de "already exists", son normales.

Para comprobar que quedó todo:

```sql
select count(*) from pg_proc where proname in
  ('curso_guardar','evaluacion_guardar','evaluacion_iniciar','evaluacion_responder','evaluacion_resultados','alumno_evaluaciones');
-- tiene que dar 7 (curso_guardar aparece dos veces)
```

## 2. El sitio

`config.js` ya apunta al proyecto de este sitio. Para publicarlo hay dos opciones.

**Opción A · GitHub Pages** (este repositorio, `pizarra-lumi-v2`)
1. GitHub Pages en un repositorio **privado** necesita un plan pago (GitHub Pro, Team o Enterprise). Con cuenta gratuita, pasalo a público en **Settings → General → Danger Zone → Change visibility**. El código no tiene secretos: la clave de `config.js` es la pública de Supabase.
2. **Settings → Pages → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)` → **Save**.
3. En uno o dos minutos queda en `https://TU-USUARIO.github.io/pizarra-lumi-v2/`.

**Opción B · Netlify**
Arrastrá la carpeta del proyecto a [app.netlify.com/drop](https://app.netlify.com/drop). Hacen falta `index.html`, `config.js` y la carpeta `contenidos/`. Las carpetas `pruebas/` y `supabase/` no se usan en el sitio.

## 3. Primer uso

1. La docente entra, toca **¿Primera vez? Creá tu cuenta** y crea su curso eligiendo el **grado** y si se da **Inglés**.
2. Comparte el enlace o el código del curso y carga los nombres de los alumnos.
3. Las evaluaciones se arman en **Evaluaciones**.

## Pruebas

Necesitan PostgreSQL 16, PostgREST y Node 22 con Playwright.

```bash
pruebas/base_local.sh /var/tmp/lumi-pg          # base local parecida a Supabase
postgrest /var/tmp/lumi-pg/pgrst.conf &          # API en :3000
node pruebas/servidor.mjs &                      # sitio + /rest/v1 en :8080
pruebas/preparar.sh                              # esquema + datos de ejemplo + migración x2
node pruebas/validar_contenidos.mjs              # revisa los 99 contenidos
node pruebas/e2e_etapa_a.cjs                     # grados e Inglés por curso
node pruebas/e2e_etapa_b.cjs                     # contenidos por grado y repaso
node pruebas/api_evaluaciones.mjs http://localhost:8080 local --local
LUMI_LOCAL=1 node pruebas/e2e_etapa_c.cjs        # evaluaciones de punta a punta
```

Las pruebas contra Supabase **crean docentes, cursos y alumnos de prueba**: corrélas solo en un proyecto de pruebas, no en el que usan las escuelas.
