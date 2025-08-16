-- Create storage bucket for company logos
insert into storage.buckets (id, name, public)
values ('company-logos', 'company-logos', true);

-- Allow users to upload their own company logos
create policy "Users can upload own company logos" on storage.objects
  for insert with check (
    bucket_id = 'company-logos' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow users to view their own company logos
create policy "Users can view own company logos" on storage.objects
  for select using (
    bucket_id = 'company-logos' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow users to update their own company logos
create policy "Users can update own company logos" on storage.objects
  for update using (
    bucket_id = 'company-logos' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Allow users to delete their own company logos  
create policy "Users can delete own company logos" on storage.objects
  for delete using (
    bucket_id = 'company-logos' 
    and auth.uid()::text = (storage.foldername(name))[1]
  );