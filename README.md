# duckwords-arcade

> Colección de juegos arcade, microjuegos y experimentos interactivos.

## Descripción General

**duckwords-arcade** es un repositorio tipo *monorepo* que agrupa diversos juegos pequeños, prototipos y experimentos interactivos. 

En lugar de ser una única aplicación, este espacio sirve como laboratorio para explorar mecánicas orientadas a palabras, mecanografía y otros estilos arcade clásicos. Cada juego o prototipo reside en su propia carpeta, lo que permite utilizar diferentes tecnologías, arquitecturas y enfoques según las necesidades de cada experimento. El objetivo principal es aprender, iterar rápidamente y crear experiencias entretenidas y directas.

## Juegos Incluidos

*Nota: Completa esta tabla conforme se agreguen juegos al repositorio.*

| Juego | Descripción | Tecnología | Estado |
|---|---|---|---|
| `<nombre-del-juego>` | `<descripción breve>` | `<tecnología>` | `<estado>` |

## Tecnologías Utilizadas

Al ser una colección de proyectos independientes, este repositorio es agnóstico en cuanto a stack. Puede incluir juegos desarrollados con:

- Rust (ej. con macros, `windows-rs`, o `egui`)
- JavaScript / TypeScript
- HTML / CSS / Canvas API
- React / Vue / Svelte
- Tauri
- Python
- Otras tecnologías según requiera cada juego

La tecnología exacta, dependencias y requisitos estarán documentados dentro de la carpeta de cada proyecto.

## Estructura del Repositorio

La organización sugerida para mantener el proyecto ordenado es la siguiente:

```text
duckwords-arcade/
├── games/
│   ├── juego-uno/    # Código fuente y assets del primer juego
│   ├── juego-dos/    # Código fuente del segundo juego
│   └── juego-tres/   # ...
├── shared/           # Utilidades compartidas (si aplican)
├── assets/           # Recursos generales (imágenes, audios, fuentes) compartidos
├── docs/             # Documentación adicional o especificaciones
├── README.md         # Documentación principal del repositorio
└── .gitignore        # Reglas globales de exclusión para Git
```

## Cómo Ejecutar un Juego

Cada juego tiene sus propias instrucciones de instalación y ejecución. Consulta el `README.md` específico dentro de la carpeta del juego (ej. `games/juego-uno/README.md`).

A modo de ejemplo general:

**Para proyectos basados en Node / JavaScript / TypeScript:**
```bash
cd games/<nombre-del-juego>
npm install
npm run dev
```

**Para proyectos nativos en Rust:**
```bash
cd games/<nombre-del-juego>
cargo run
```

## Seguridad del Repositorio

Para mantener la integridad y seguridad del código en este monorepo, se deben seguir estas reglas estrictas al hacer commits:

- **NO** subir API keys, tokens o contraseñas.
- **NO** subir archivos `.env` ni sus variantes (ej. `.env.local`).
- **NO** subir credenciales o certificados (ej. `.pem`, `.key`).
- **NO** subir archivos internos del asistente como `spec.md`, `SKILL.md` o carpetas `skills/`.
- Siempre revisa los cambios antes de confirmar usando `git status` y `git diff --cached`.

## Roadmap

Ideas generales y mejoras futuras para el repositorio global:

- [ ] Agregar un menú principal/launcher unificado para seleccionar los juegos.
- [ ] Definir un sistema de puntuación global.
- [ ] Estandarizar assets compartidos (efectos de sonido, paletas de colores arcade).
- [ ] Soporte multilenguaje global.

## Contribución

Si deseas añadir un nuevo microjuego o mejorar uno existente:

1. Haz un Fork del repositorio.
2. Crea una rama para tu característica (`git checkout -b feature/nuevo-juego`).
3. Realiza tus cambios y asegúrate de añadir un `README.md` en la carpeta de tu juego.
4. Haz commit (`git commit -m 'Añade el juego X'`).
5. Haz push a la rama (`git push origin feature/nuevo-juego`).
6. Abre un Pull Request.

## Licencia

Este proyecto puede distribuirse bajo la licencia que el autor defina.
Consulte el archivo `<LICENCIA>` (cuando esté disponible) para más detalles.

## Estado del Proyecto

🚧 **En desarrollo activo:** El repositorio está en constante evolución a medida que se añaden nuevos juegos y prototipos.
