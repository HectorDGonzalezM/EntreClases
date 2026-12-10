# EntreClases

Plataforma universitaria de sincronización horaria y tutorías colaborativas de proximidad (**Fundamentos de Sistemas de Información**).

Transforma las horas muertas ("huecos") entre clases en sesiones de estudio en equipo y tutorías flash dentro del campus.

## Funcionalidades principales

1. **Cruce matricial de disponibilidad (`src/lib/matchEngine.ts`)**:
   - Discretiza la semana lectiva en una matriz binaria de **60 bloques** (5 días × 12 horas hábiles, `08:00–20:00`).
   - Cada bloque libre toma valor `1` y cada clase valor `0`.
   - Calcula los espacios compartidos mediante conjunción lógica bit a bit:
     `HuecoCompartido = V1 ∧ V2 ∧ ... ∧ Vn`.
2. **Matriz semanal interactiva (`src/components/MatrizSemanal.tsx`)**:
   - Consolida las materias de cada integrante del grupo y resalta en verde esmeralda los bloques donde todos coinciden libres.
3. **Tutorías flash de proximidad (`src/components/ModalTutoria.tsx` y `/api/tutorias`)**:
   - Permite publicar solicitudes rápidas indicando tema, punto de encuentro en campus e incentivo simbólico (café, almuerzo o agradecimiento) con ciclo de estados `BORRADOR → PUBLICADA → ACEPTADA → FINALIZADA`.

## Stack tecnológico

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS (PWA-ready)
- **Backend:** Route Handlers en Node.js (`/api/grupos/match`, `/api/tutorias`)
- **Base de datos y ORM:** PostgreSQL (Supabase) + Prisma ORM (`prisma/schema.prisma`)

## Estructura del proyecto

```text
EntreClases/
├── prisma/
│   └── schema.prisma              # Modelado relacional en PostgreSQL
├── src/
│   ├── app/
│   │   ├── api/grupos/match/      # Algoritmo de cruce de disponibilidad
│   │   ├── api/tutorias/          # API transaccional de tutorías
│   │   ├── dashboard/             # Panel central del estudiante
│   │   ├── grupo/[id]/            # Matriz semanal con huecos resaltados
│   │   └── manifest.ts            # Configuración PWA
│   ├── components/
│   │   ├── MatrizSemanal.tsx      # Cuadrícula interactiva de horarios
│   │   ├── ModalTutoria.tsx       # Formulario rápido de tutoría flash
│   │   └── Navbar.tsx             # Barra de navegación y selector de grupo
│   └── lib/
│       ├── demoData.ts            # Datos iniciales de ejemplo
│       ├── matchEngine.ts         # Motor matemático de intersección
│       ├── matchEngine.test.ts    # Pruebas unitarias del motor
│       └── types.ts               # Tipos compartidos del dominio
└── README.md
```

## Instalación y ejecución local

1. Instala [Node.js 20+](https://nodejs.org/) y clona el repositorio:
   ```bash
   git clone https://github.com/HectorDGonzalezM/EntreClases.git
   cd EntreClases
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura las variables de entorno si conectarás PostgreSQL/Supabase:
   ```bash
   cp .env.example .env
   npm run db:generate
   npm run db:push
   ```
4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
5. Ejecuta las pruebas del motor de cruce:
   ```bash
   npm test
   ```
