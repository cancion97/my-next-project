-- =============================================
-- ふたりのきろく — Supabase スキーマ
-- Supabase ダッシュボードの SQL エディタに貼り付けて実行してください
-- =============================================

-- プロフィール（auth.users を拡張）
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  display_name text,
  partner_id uuid references profiles(id),
  couple_id text,
  relationship_start_date date,
  created_at timestamptz default now()
);

-- ラブノート
create table if not exists love_notes (
  id uuid primary key default gen_random_uuid(),
  couple_id text not null,
  sender_id uuid references profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

-- 思い出
create table if not exists memories (
  id uuid primary key default gen_random_uuid(),
  couple_id text not null,
  title text not null,
  description text,
  memory_date date,
  image_url text,
  created_by uuid references profiles(id) on delete cascade,
  created_at timestamptz default now()
);

-- やりたいこと
create table if not exists todos (
  id uuid primary key default gen_random_uuid(),
  couple_id text not null,
  title text not null,
  completed boolean default false,
  created_by uuid references profiles(id) on delete cascade,
  created_at timestamptz default now()
);

-- 記念日
create table if not exists special_dates (
  id uuid primary key default gen_random_uuid(),
  couple_id text not null,
  title text not null,
  date date not null,
  description text,
  recurring boolean default true,
  created_by uuid references profiles(id) on delete cascade,
  created_at timestamptz default now()
);

-- =============================================
-- Row Level Security (RLS)
-- =============================================

alter table profiles enable row level security;
alter table love_notes enable row level security;
alter table memories enable row level security;
alter table todos enable row level security;
alter table special_dates enable row level security;

-- profiles ポリシー
create policy "プロフィールは自分で読み書き可能" on profiles
  for all using (auth.uid() = id);

create policy "パートナーのプロフィールを読める" on profiles
  for select using (
    auth.uid() = id or
    id in (
      select partner_id from profiles where id = auth.uid()
    )
  );

-- ユーザー名で検索（連携用）
create policy "ユーザー名で検索可能" on profiles
  for select using (true);

-- love_notes ポリシー
create policy "カップルのみノートを読める" on love_notes
  for select using (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    )
  );

create policy "カップルのみノートを書ける" on love_notes
  for insert with check (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    ) and sender_id = auth.uid()
  );

-- memories ポリシー
create policy "カップルのみ思い出を読める" on memories
  for select using (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    )
  );

create policy "カップルのみ思い出を書ける" on memories
  for insert with check (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    ) and created_by = auth.uid()
  );

-- todos ポリシー
create policy "カップルのみTODOを読める" on todos
  for select using (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    )
  );

create policy "カップルのみTODOを書ける" on todos
  for insert with check (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    ) and created_by = auth.uid()
  );

create policy "カップルのみTODOを更新できる" on todos
  for update using (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    )
  );

create policy "カップルのみTODOを削除できる" on todos
  for delete using (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    )
  );

-- special_dates ポリシー
create policy "カップルのみ記念日を読める" on special_dates
  for select using (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    )
  );

create policy "カップルのみ記念日を書ける" on special_dates
  for insert with check (
    couple_id in (
      select couple_id from profiles where id = auth.uid()
    ) and created_by = auth.uid()
  );

-- =============================================
-- Storage バケット（Supabase ダッシュボードで作成してください）
-- Storage → New bucket → "memories" → Public: true
-- =============================================
