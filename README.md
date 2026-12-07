# Mathiu Barber

Página de la barbería: turnos online con confirmación por correo, cuentas con link por mail, puntos de fidelidad con QR y panel del barbero.

**Stack:** Next.js 14 · Neon (Postgres) · Nodemailer (SMTP) · Vercel

## Cómo funciona

- **Turnos:** el cliente pide turno con nombre, apellido, teléfono y correo. Queda *pendiente* y le llega un mail con un botón para confirmar. Si no confirma en 30 minutos, el horario se libera. Máximo 2 turnos activos por correo o teléfono.
- **Cancelar o modificar:** desde el link del mail (o desde "Mi cuenta"), hasta 3 horas antes del turno.
- **Cuentas:** el cliente crea su cuenta con nombre, apellido, teléfono, correo y contraseña. No requiere confirmar por mail (así se ahorran envíos). Los mails solo se usan para confirmar turnos.
- **Puntos:** el cliente escanea el QR del mostrador estando con sesión iniciada y suma 1 punto (máximo 1 cada 12 horas). 3 puntos = 10% de descuento, 6 puntos = corte gratis.
- **Admin:** `/admin`. Buscador de clientes para sumar o restar puntos (tarjetas físicas), canjear el corte gratis, ver próximos turnos y el QR para imprimir en `/admin/qr`.

El 10% **no consume** puntos. El **corte gratis** descuenta 6 puntos al canjearlo (botón "Canjear gratis").

## Puesta en marcha

### 1. Base en Neon
1. Creá un proyecto en [neon.tech](https://neon.tech) y copiá la *connection string*.
2. Copiá `.env.example` a `.env.local` y pegá la URL en `DATABASE_URL`.
3. Creá las tablas: `npm install` y después `npm run db:init` (necesita Node 20.6 o más). Si preferís, pegá `db/schema.sql` en el SQL Editor de Neon.

### 2. Correo (SMTP)
Lo más simple para empezar es una cuenta de Gmail con **contraseña de aplicación** (Cuenta de Google → Seguridad → Verificación en 2 pasos → Contraseñas de aplicaciones). Cargala en `SMTP_PASS`.
Más adelante, con un dominio propio, conviene un servicio como Resend o Brevo para que los mails no caigan en spam.

### 3. Variables
En `.env.local` completá `AUTH_SECRET` y `QR_SECRET` con textos aleatorios (`openssl rand -hex 32`) 

### Administradores
Registrate desde la página con tu correo y después, en el *SQL Editor* de Neon, ejecutá:
```sql
update users set role = 'admin' where email in ('tucorreo@gmail.com','correo-del-barbero@gmail.com');
```
Si ya tenías la base creada antes de esta versión, ejecutá también: `alter table users add column if not exists password_hash text;`

### 4. Probar local
```
npm install
npm run dev
```
Abrí http://localhost:3000

### 5. GitHub y Vercel
```
git init
git add .
git commit -m "Mathiu Barber"
git branch -M main
git remote add origin https://github.com/Benjananzer/mathiu-barber.git
git push -u origin main
```
Después en [vercel.com](https://vercel.com): *Add New → Project → importar el repo* y cargá **las mismas variables de `.env.example`** (con `APP_URL` = la URL que te da Vercel). El archivo `.env.local` nunca se sube a GitHub.

## Qué personalizar
Todo está en `lib/config.js`: horarios, días, servicios, alias de transferencia, límites, fotos y videos de trabajos (archivos en `public/trabajos`). Reemplazá `public/logo.svg` por el logo real (si es PNG, cambiá `/logo.svg` por `/logo.png` en el código).

## Pendiente a futuro
- Tarjeta en Apple Wallet / Google Wallet.
- Recordatorio por mail antes del turno.
