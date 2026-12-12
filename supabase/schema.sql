-- SIGAP v1.1 PostgreSQL Schema (SRS 2.2 & 7.1)
-- Applied to Supabase project: SIGAP-Bansos (ap-southeast-1)
create extension if not exists pg_trgm with schema extensions;
create extension if not exists fuzzystrmatch with schema extensions;

create table if not exists public.users (
  id text primary key,
  nip text unique not null,
  name text not null,
  password_hash text not null,
  role text not null default 'operator' check (role in ('operator', 'admin')),
  village text not null default 'Desa Sukamaju',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.import_batches (
  id text primary key,
  user_id text not null references public.users(id),
  file_name text not null,
  status text not null default 'completed' check (status in ('uploaded', 'importing', 'analyzing', 'completed', 'failed')),
  progress integer not null default 100 check (progress between 0 and 100),
  total_rows integer not null default 0,
  imported_rows integer not null default 0,
  skipped_rows integer not null default 0,
  error_report jsonb not null default '[]'::jsonb,
  analyzed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.applicants (
  id text primary key,
  batch_id text not null references public.import_batches(id),
  row_number integer not null default 1,
  nik text not null,
  nama text not null,
  alamat text not null default '',
  rt text not null default '01',
  rw text not null default '01',
  no_kk text,
  pendapatan_bulanan bigint not null default 0 check (pendapatan_bulanan >= 0),
  jumlah_tanggungan integer not null default 0 check (jumlah_tanggungan >= 0),
  kondisi_rumah text not null default 'permanen' check (kondisi_rumah in ('permanen', 'semi_permanen', 'tidak_permanen')),
  sumber_data text not null default 'Usulan RT',
  nama_norm text not null default '',
  alamat_norm text not null default '',
  eligibility_score integer not null default 0 check (eligibility_score between 0 and 100),
  score_breakdown jsonb not null default '{}'::jsonb,
  flag_reasons jsonb not null default '[]'::jsonb,
  similarity_score numeric(4,2),
  duplicate_with_id text,
  status text not null default 'pending' check (status in ('pending', 'clean', 'flagged', 'approved', 'merged', 'deleted')),
  merged_into_id text references public.applicants(id),
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_applicants_nik on public.applicants(nik);
create index if not exists idx_applicants_batch_id on public.applicants(batch_id);
create index if not exists idx_applicants_status on public.applicants(status);
create index if not exists idx_applicants_nama_trgm on public.applicants using gin (nama_norm extensions.gin_trgm_ops);
create index if not exists idx_applicants_alamat_trgm on public.applicants using gin (alamat_norm extensions.gin_trgm_ops);

create table if not exists public.duplicate_pairs (
  id text primary key,
  batch_id text not null references public.import_batches(id),
  applicant_a_id text not null references public.applicants(id),
  applicant_b_id text not null references public.applicants(id),
  score_nik numeric(4,2) not null default 0,
  score_nama numeric(4,2) not null default 0,
  score_alamat numeric(4,2) not null default 0,
  similarity_score numeric(4,2) not null default 0,
  level text not null check (level in ('strong', 'possible')),
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  unique (applicant_a_id, applicant_b_id)
);

create table if not exists public.verification_logs (
  id text primary key,
  user_id text not null,
  operator_name text not null,
  applicant_id text not null references public.applicants(id),
  applicant_name text not null,
  applicant_nik text not null,
  pair_id text,
  action text not null check (action in ('approve', 'merge', 'delete')),
  reason text not null,
  before_data jsonb not null default '{}'::jsonb,
  after_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.analysis_configs (
  id text primary key,
  key text unique not null,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.import_batches enable row level security;
alter table public.applicants enable row level security;
alter table public.duplicate_pairs enable row level security;
alter table public.verification_logs enable row level security;
alter table public.analysis_configs enable row level security;

revoke all on public.users from anon, authenticated;
grant select (id, nip, name, role, village, is_active, created_at) on public.users to anon, authenticated;
