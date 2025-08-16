-- Enable Row Level Security
alter table profiles enable row level security;
alter table clients enable row level security;
alter table invoices enable row level security;

-- Profiles policies
-- Users can view and update their own profile
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = id);

-- Clients policies  
-- Users can only access their own clients
create policy "Users can view own clients" on clients
  for select using (auth.uid() = user_id);

create policy "Users can insert own clients" on clients
  for insert with check (auth.uid() = user_id);

create policy "Users can update own clients" on clients
  for update using (auth.uid() = user_id);

create policy "Users can delete own clients" on clients
  for delete using (auth.uid() = user_id);

-- Invoices policies
-- Users can only access their own invoices
create policy "Users can view own invoices" on invoices
  for select using (auth.uid() = user_id);

create policy "Users can insert own invoices" on invoices
  for insert with check (auth.uid() = user_id);

create policy "Users can update own invoices" on invoices
  for update using (auth.uid() = user_id);

create policy "Users can delete own invoices" on invoices
  for delete using (auth.uid() = user_id);