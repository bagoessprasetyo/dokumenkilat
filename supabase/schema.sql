-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table linked to Supabase Auth
create table if not exists profiles (
  id uuid references auth.users not null primary key,
  company_name text,
  company_logo_url text,
  company_address text,
  company_phone text,
  -- A JSONB column is great for bank details
  bank_details jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Clients table
create table if not exists clients (
  id bigserial primary key,
  user_id uuid references auth.users not null,
  name text not null,
  address text,
  email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Invoices table
create table if not exists invoices (
  id bigserial primary key,
  user_id uuid references auth.users not null,
  client_id bigint references clients(id) on delete set null,
  invoice_number text,
  issue_date date not null default now(),
  due_date date,
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'void')),
  -- Line items will be a JSONB array. Much simpler for MVP.
  line_items jsonb,
  total_amount numeric(10, 2),
  tax_amount numeric(10, 2),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add indexes for performance
create index if not exists profiles_id_idx on profiles(id);
create index if not exists clients_user_id_idx on clients(user_id);
create index if not exists invoices_user_id_idx on invoices(user_id);
create index if not exists invoices_client_id_idx on invoices(client_id);
create index if not exists invoices_status_idx on invoices(status);

-- Function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$ language 'plpgsql';

-- Triggers to automatically update updated_at
create trigger update_profiles_updated_at before update on profiles
    for each row execute procedure update_updated_at_column();

create trigger update_clients_updated_at before update on clients
    for each row execute procedure update_updated_at_column();

create trigger update_invoices_updated_at before update on invoices
    for each row execute procedure update_updated_at_column();

-- Function to handle new user signup and create profile
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();