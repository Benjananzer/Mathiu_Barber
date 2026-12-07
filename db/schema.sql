create table if not exists users (
  id serial primary key,
  email text not null unique,
  nombre text,
  apellido text,
  telefono text,
  password_hash text,
  role text not null default 'cliente',
  created_at timestamptz not null default now()
);

create table if not exists turnos (
  id serial primary key,
  token text not null unique,
  user_id int references users(id),
  nombre text not null,
  apellido text not null,
  telefono text not null,
  email text not null,
  servicio text not null,
  pago text not null,
  fecha_hora timestamptz not null,
  estado text not null default 'pendiente'
    check (estado in ('pendiente','confirmado','cancelado','expirado')),
  expira_en timestamptz,
  created_at timestamptz not null default now()
);

-- Un solo barbero: no puede haber dos turnos activos en el mismo horario
create unique index if not exists turnos_horario_activo
  on turnos (fecha_hora) where estado in ('pendiente','confirmado');
create index if not exists turnos_email_idx on turnos (lower(email));
create index if not exists turnos_tel_idx on turnos (telefono);

create table if not exists login_tokens (
  token_hash text primary key,
  email text not null,
  expira_en timestamptz not null,
  usado boolean not null default false,
  created_at timestamptz not null default now()
);

-- Cada movimiento de puntos queda registrado (suma, resta, canje)
create table if not exists puntos_mov (
  id serial primary key,
  user_id int not null references users(id),
  delta int not null,
  motivo text not null,
  creado_por int references users(id),
  created_at timestamptz not null default now()
);
create index if not exists puntos_user_idx on puntos_mov (user_id, created_at desc);

-- Horario configurable por el barbero
create table if not exists ajustes (
  clave text primary key,
  valor jsonb not null
);

-- Días u horarios bloqueados (hora null = todo el día)
create table if not exists bloqueos (
  id serial primary key,
  fecha date not null,
  hora text,
  motivo text,
  created_at timestamptz not null default now()
);
create unique index if not exists bloqueos_unico on bloqueos (fecha, coalesce(hora, ''));

-- Precios y canje de puntos en cada turno
alter table turnos add column if not exists precio_base int;
alter table turnos add column if not exists precio_final int;
alter table turnos add column if not exists canje text not null default 'ninguno';
alter table turnos add column if not exists puntos_usados int not null default 0;

-- Fotos y videos de la galería (los sube el barbero)
create table if not exists trabajos (
  id serial primary key,
  tipo text not null check (tipo in ('foto','video')),
  titulo text not null default '',
  url text not null,
  created_at timestamptz not null default now()
);
