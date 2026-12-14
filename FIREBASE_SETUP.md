# Guía paso a paso: Firebase + Google Workspace for Education (`@asob.es`)

Esta guía conecta **Ortografía Socrática 4.º** con **Firebase Authentication (Google Workspace)** y **Cloud Firestore (región Europa)** usando un proyecto creado con tu cuenta escolar `@asob.es`. El inicio de sesión es **opcional** para el alumnado: pueden practicar sin entrar, o iniciar sesión en 1 clic con su cuenta `@asob.es` para sincronizar su progreso en `students_4p/{uid}`.

> **Normativa escolar (RGPD / LOPDGDD):** Crea la base de datos Firestore en una **región de la Unión Europea** (`eur3` Europe o `europe-southwest1` Madrid) y **desactiva Google Analytics** al crear el proyecto para evitar rastreo publicitario en alumnado menor de edad.

---

## Paso 1 · Crear el proyecto en Firebase (con tu cuenta `@asob.es`)
1. Entra en [console.firebase.google.com](https://console.firebase.google.com/) con tu cuenta **`@asob.es`**.
2. Pulsa **Crear proyecto** (ej. `ortografia-socratica-asob`).
3. En el paso de **Google Analytics**, **desactívalo** (recomendado en entorno escolar con menores).
4. Pulsa **Crear proyecto** y espera a que termine.

---

## Paso 2 · Activar inicio de sesión con Google (Authentication)
1. En el menú lateral: **Compilación → Authentication → Comenzar**.
2. En la pestaña **Sign-in method**, elige **Google**.
3. Activa el interruptor **Habilitar**.
4. Pon un nombre visible claro para los niños (ej. `Ortografía Socrática · ASB`) y selecciona tu correo `@asob.es` como correo de asistencia.
5. Pulsa **Guardar**.
6. *(Anota el ID de cliente web por si hace falta en el Paso 7)*: vuelve a abrir el proveedor **Google → Configuración del SDK web** y copia el **ID de cliente web** (termina en `.apps.googleusercontent.com`).
7. Ve a **Authentication → Settings (Configuración) → Authorized domains (Dominios autorizados)** y añade:
   - `jokintxu-bit.github.io`
   - Verifica que `localhost` ya está en la lista.

---

## Paso 3 · Configurar la pantalla OAuth como «Interna» (Google Cloud)
Este paso hace que Google reconozca la app como **propia de `asob.es`** (sin avisos de «app no verificada»):
1. Abre [console.cloud.google.com](https://console.cloud.google.com/) con tu cuenta `@asob.es` y selecciona arriba el mismo proyecto (`ortografia-socratica-asob`).
2. En el menú izquierdo ve a **APIs y servicios → Pantalla de consentimiento de OAuth** (o **Google Auth Platform → Público / Audience**).
3. En **Tipo de usuario / Público**, asegúrate de seleccionar **Interno (Internal)** para que solo puedan entrar usuarios de `asob.es`.
4. Guarda los cambios.

---

## Paso 4 · Crear Firestore en Europa y publicar las reglas
1. De vuelta en Firebase Console: **Compilación → Firestore Database → Crear base de datos**.
2. En **Ubicación**, elige una región europea: **`europe-southwest1` (Madrid)** o **`eur3` (Europe)**.
3. Elige **Comenzar en modo de producción** y pulsa **Crear**.
4. Entra en la pestaña **Reglas (Rules)** de Firestore.
5. Copia el contenido de [`firestore.rules`](firestore.rules) de este repositorio.
6. **Importante:** En la función `isTeacher()`, añade tu correo real de `@asob.es` (por ejemplo `'jbitorika@asob.es'`).
7. Pulsa **Publicar**.

---

## Paso 5 · Registrar la aplicación Web y copiar las claves
1. En Firebase Console, pulsa el icono de rueda dentada **⚙ → Configuración del proyecto**.
2. En la sección **Tus apps**, pulsa el icono **`</>` (Web)**.
3. Ponle un apodo (ej. `ortografia-socratica-4`), **no** marques Firebase Hosting y pulsa **Registrar app**.
4. Copia los 6 valores del objeto `firebaseConfig`:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`

---

## Paso 6 · Configurar las variables en GitHub Pages
1. En tu repositorio `jokintxu-bit/ortografia-socratica-4`, ve a **Settings → Secrets and variables → Actions**.
2. Abre la pestaña **Variables** (no hace falta *Secrets*, son claves web públicas de cliente) y añade:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_TEACHER_EMAILS` → tu correo docente `@asob.es` (puedes poner varios separados por coma)
   - `NEXT_PUBLIC_ALLOWED_STUDENT_DOMAIN` → `asob.es` *(si el alumnado usa un subdominio concreto, ej. `alumnos.asob.es`, pon `alumnos.asob.es` o `alumnos.asob.es,asob.es`)*
3. Ve a **Actions → Desplegar en GitHub Pages → Run workflow** para recompilar y publicar la web con el login activo.

---

## Paso 7 · Si a un niño menor de 18 años le aparece «Acceso bloqueado»
En Google Workspace for Education, si el colegio tiene restringido el acceso de menores a apps sin configurar (incluso internas), el administrador TIC de `asob.es` solo tiene que hacer esto una vez:
1. Entrar en [admin.google.com](https://admin.google.com/) → **Seguridad → Control de acceso y datos → Controles de API → Gestionar acceso de terceros a aplicaciones**.
2. Pulsar **Configurar nueva aplicación** y pegar el **ID de cliente web** del Paso 2.
3. Seleccionar la unidad organizativa del alumnado y marcar la app como **De confianza** (solo solicita los permisos básicos de inicio de sesión: nombre y correo).
