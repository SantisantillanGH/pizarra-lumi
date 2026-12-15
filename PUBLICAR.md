# Pizarra Lumi · Cómo publicar la versión 2

La versión 1 sigue funcionando mientras hacés estos pasos. La migración solo **agrega** cosas: no borra ni cambia datos, y se puede ejecutar más de una vez.

## 1. Probar en el proyecto de pruebas de Supabase

1. En el proyecto de pruebas: **SQL Editor → New query**, pegá todo `supabase/migracion_v2.sql` (de la rama `v2`) y tocá **Run**. Tiene que decir *Success*. Si aparecen avisos de "already exists", son normales.
2. Probá la rama `v2` con ese proyecto. Las pruebas automáticas están en `pruebas/` (ver la sección "Pruebas").

## 2. Pasar al proyecto real

1. **Copia de seguridad.** En Supabase: **Database → Backups** (o en el SQL Editor, *Export* de las tablas). En el plan gratuito no hay backups automáticos: descargá las tablas `docentes`, `cursos`, `alumnos`, `tareas` y `alertas` como CSV desde **Table Editor → Export**.
2. **Antes de migrar**, anotá cuántos registros hay:
   ```sql
   select (select count(*) from docentes) docentes, (select count(*) from cursos) cursos,
          (select count(*) from alumnos) alumnos, (select count(*) from tareas) tareas,
          (select md5(string_agg(estado::text, '' order by id)) from alumnos) huella_avance;
   ```
3. Pegá `supabase/migracion_v2.sql` en el **SQL Editor del proyecto real** y tocá **Run**.
4. Corré de nuevo la consulta del paso 2: los números y la `huella_avance` tienen que ser **iguales**. Además:
   ```sql
   select grado, ingles, count(*) from cursos group by 1, 2;   -- todos en 4 / true
   select count(*) from respaldo_v1_alumnos;                    -- igual a la cantidad de alumnos
   ```

## 3. Pasar `v2` a `main`

En GitHub: **Pull requests → New pull request**, base `main` ← compare `v2` → **Create** → **Merge**.
GitHub Pages publica en uno o dos minutos. `config.js` no cambia: sigue apuntando al proyecto real.

Después de publicar:
- Entrá como docente: tus cursos aparecen como **4°**, con los alumnos y su avance.
- Si querés, cambiá el grado de algún curso en **Mis cursos → Datos**.
- Avisá a los alumnos que recarguen la página una vez.

## Si algo sale mal

- **La app:** volvé `main` al commit anterior (en GitHub: **Revert** del pull request). La versión 1 funciona igual con la base migrada.
- **El avance de los alumnos:** está copiado en la tabla `respaldo_v1_alumnos`, tal como estaba antes de la migración. Para restaurar a un alumno:
  ```sql
  update alumnos a set estado = r.estado from respaldo_v1_alumnos r where r.alumno_id = a.id and a.id = 'ID-DEL-ALUMNO';
  ```

## Pruebas

Necesitan PostgreSQL 16, PostgREST y Node 22 con Playwright.

```bash
pruebas/base_local.sh /var/tmp/lumi-pg          # base local parecida a Supabase
postgrest /var/tmp/lumi-pg/pgrst.conf &          # API en :3000
node pruebas/servidor.mjs &                      # sitio + /rest/v1 en :8080
pruebas/preparar.sh                              # esquema v1 + datos v1 + migración x2 + comparación
node pruebas/validar_contenidos.mjs              # revisa los 99 contenidos
node pruebas/e2e_etapa_a.cjs                     # grados y datos de la v1
node pruebas/e2e_etapa_b.cjs                     # contenidos por grado y repaso
node pruebas/api_evaluaciones.mjs http://localhost:8080 local --local
LUMI_LOCAL=1 node pruebas/e2e_etapa_c.cjs        # evaluaciones de punta a punta
```

Contra el proyecto de pruebas de Supabase (sin `--local`: no se puede adelantar el reloj):

```bash
export NODE_USE_ENV_PROXY=1 LUMI_API=https://TU-PROYECTO.supabase.co LUMI_KEY=tu-clave-publica
node pruebas/e2e_etapa_b.cjs
node pruebas/api_evaluaciones.mjs $LUMI_API $LUMI_KEY
node pruebas/e2e_etapa_c.cjs
```
