# Ortografía Socrática 4.º · American School of Bilbao

Entrenador ortográfico interactivo para **4.º de Educación Primaria (9-10 años · Segundo Ciclo, LOMLOE)** basado en un **Motor Socrático Determinista** local, sin conexión a APIs de IA generativa en tiempo real para garantizar la privacidad del alumnado.

- **Autoría y dirección pedagógica:** Jokin Bitorika · American School of Bilbao
- **Transparencia IA:** Desarrollo técnico y estructuración curricular asistidos por Inteligencia Artificial (Gemini / Antigravity) bajo supervisión docente. En el aula funciona 100 % en local y de forma determinista.

## Características

- **Mapa de Saberes LOMLOE completo (2.º Ciclo · 8 módulos activos · 80 retos):** *Sílaba, Tónica y Guion*, *Sonidos C/Q/Z, G/GU/GÜ, R/RR y MP/MB*, *Uso inicial de B/V y H*, *Mayúsculas y Signos Básicos*, *Agudas, Llanas y Esdrújulas*, *Palabras con -Z y -D al Final*, *Sonidos J/G y LL/Y* y *Dos Puntos y Raya de Diálogo* (10 retos cada uno).
- **Ciclo Socrático («¡Pensemos juntos!»):** Ante un error, evita el rojo agresivo y despliega un diálogo guiado con pistas suaves en tonos ámbar acompañado por el zorro tutor, con orden de opciones aleatorizado por sesión.
- **Repetición adaptativa:** Los retos resueltos con ayuda socrática regresan más adelante en la sesión con una oración diferente.
- **Panel Docente (`/docente`):** Métricas locales en `localStorage` y sincronización en la nube con Firebase Auth + Firestore (colección `students_4p`, compartiendo proyecto con 5.º de Primaria).

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Publicación automática en GitHub Pages

El repositorio incluye el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que compila automáticamente la exportación estática (`out/`) cada vez que haces `push` a `main`.

1. Crea un repositorio vacío llamado `ortografia-socratica-4` en GitHub (`jokintxu-bit`).
2. Enlaza tu carpeta local y sube el código:
   ```powershell
   git branch -M main
   git remote add origin https://github.com/jokintxu-bit/ortografia-socratica-4.git
   git push -u origin main
   ```
3. En GitHub, entra en **Settings → Pages** y en **Source** selecciona **GitHub Actions**.
4. En ~1 minuto quedará publicada en `https://jokintxu-bit.github.io/ortografia-socratica-4/`.
