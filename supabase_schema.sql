-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES (Public profile table, linked to auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  currency_preference text default 'ZMW',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Trigger to create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. WALLETS
create table public.wallets (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  type text check (type in ('bank', 'mobile_money', 'cash')) not null,
  balance decimal(15, 2) default 0.00,
  currency text default 'ZMW',
  color text default 'blue',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. TRANSACTIONS
create table public.transactions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  account_id uuid references public.wallets(id) on delete cascade not null,
  type text check (type in ('income', 'expense', 'transfer')) not null,
  amount decimal(15, 2) not null,
  category text,
  description text,
  date timestamp with time zone default timezone('utc'::text, now()) not null,
  receipt_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. SUBSCRIPTIONS
create table public.subscriptions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  linked_account_id uuid references public.wallets(id) on delete set null,
  name text not null,
  cost decimal(15, 2) not null,
  billing_cycle text check (billing_cycle in ('monthly', 'yearly')) default 'monthly',
  due_day integer,
  next_due_date date,
  auto_pay boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. BUDGETS
create table public.budgets (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  category text not null,
  limit_amount decimal(15, 2) not null,
  period text check (period in ('monthly', 'one_time')) default 'monthly',
  spent decimal(15, 2) default 0.00,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS POLICIES
alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.transactions enable row level security;
alter table public.subscriptions enable row level security;
alter table public.budgets enable row level security;

-- Policies for Profiles
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Policies for Wallets
create policy "Users can view own wallets" on public.wallets for select using (auth.uid() = user_id);
create policy "Users can insert own wallets" on public.wallets for insert with check (auth.uid() = user_id);
create policy "Users can update own wallets" on public.wallets for update using (auth.uid() = user_id);
create policy "Users can delete own wallets" on public.wallets for delete using (auth.uid() = user_id);

-- Policies for Transactions
create policy "Users can view own transactions" on public.transactions for select using (auth.uid() = user_id);
create policy "Users can insert own transactions" on public.transactions for insert with check (auth.uid() = user_id);
create policy "Users can update own transactions" on public.transactions for update using (auth.uid() = user_id);
create policy "Users can delete own transactions" on public.transactions for delete using (auth.uid() = user_id);

-- Policies for Subscriptions
create policy "Users can view own subscriptions" on public.subscriptions for select using (auth.uid() = user_id);
create policy "Users can insert own subscriptions" on public.subscriptions for insert with check (auth.uid() = user_id);
create policy "Users can update own subscriptions" on public.subscriptions for update using (auth.uid() = user_id);
create policy "Users can delete own subscriptions" on public.subscriptions for delete using (auth.uid() = user_id);

-- Policies for Budgets
create policy "Users can view own budgets" on public.budgets for select using (auth.uid() = user_id);
create policy "Users can insert own budgets" on public.budgets for insert with check (auth.uid() = user_id);
create policy "Users can update own budgets" on public.budgets for update using (auth.uid() = user_id);
create policy "Users can delete own budgets" on public.budgets for delete using (auth.uid() = user_id);
