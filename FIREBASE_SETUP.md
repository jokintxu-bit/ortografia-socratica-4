# Guía de activación de Firebase (Registro de clase · 4.º de Primaria)

Esta guía conecta **Ortografía Socrática 4.º** con **Firebase Authentication (Google)** y **Cloud Firestore (región Europa)** reutilizando el mismo proyecto de Firebase que *Ortografía Socrática 5.º*, separando los datos en la colección `students_4p/{uid}`.

> **Importante (Normativa escolar española / RGPD):** Mantén la base de datos Firestore en una **región de la Unión Europea** (`eur3` Europe / `europe-southwest1` Madrid) para que los datos del alumnado permanezcan dentro del EEE.

---

## Paso 1 · Reutilizar tu proyecto de Firebase
1. Entra en [console.firebase.google.com](https://console.firebase.google.com/) y abre tu proyecto existente de *Ortografía Socrática* (o crea uno nuevo si prefieres).
2. Comprueba en **Authentication → Settings → Authorized domains** que ya figura `jokintxu-bit.github.io` y `localhost`.

## Paso 2 · Actualizar las reglas de Firestore
1. En el menú lateral: **Compilación → Firestore Database → Reglas (Rules)**.
2. Copia y pega el contenido de [`firestore.rules`](firestore.rules) de este repositorio —incluye tanto `students/{uid}` (5.º) como `students_4p/{uid}` (4.º)— y verifica que tu correo docente está en `isTeacher()`.
3. Pulsa **Publicar**.

## Paso 3 · Añadir las variables en GitHub (para GitHub Pages)
1. En tu repositorio `jokintxu-bit/ortografia-socratica-4`, ve a **Settings → Secrets and variables → Actions**.
2. En la pestaña **Variables**, añade las mismas claves Web públicas de tu proyecto Firebase:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_TEACHER_EMAILS` (ej. `jokintxu@gmail.com` o varios correos separados por coma)
   - *(Opcional)* `NEXT_PUBLIC_ALLOWED_STUDENT_DOMAIN` (ej. `asbilbao.org` si quieres aceptar solo cuentas del colegio)
3. Ve a **Actions → Desplegar en GitHub Pages → Run workflow** para recompilar con las variables configuradas.

A partir de ese momento:
- El alumnado de 4.º inicia sesión con Google (1 clic) y su progreso se guarda en `students_4p/{uid}` en Firestore (sin mezclarse con 5.º en `students/{uid}`).
- Al entrar tú en **Panel Docente** con tu cuenta autorizada, verás el resumen de **toda la clase de 4.º**, el detalle alumno por alumno y el botón para descargar el informe en **CSV/Excel**.
