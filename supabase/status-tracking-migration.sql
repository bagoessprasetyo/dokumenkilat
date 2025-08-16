-- Migration to add status tracking fields to invoices table
-- Run this after the initial schema.sql

-- Add status tracking columns to invoices table
alter table invoices 
  add column if not exists sent_at timestamp with time zone,
  add column if not exists paid_at timestamp with time zone,
  add column if not exists voided_at timestamp with time zone,
  add column if not exists payment_method text,
  add column if not exists void_reason text;

-- Add indexes for the new timestamp columns for better query performance
create index if not exists invoices_sent_at_idx on invoices(sent_at);
create index if not exists invoices_paid_at_idx on invoices(paid_at);
create index if not exists invoices_voided_at_idx on invoices(voided_at);

-- Optional: Update existing invoices to set timestamps based on current status
-- This is helpful if you have existing data
update invoices 
set sent_at = created_at 
where status = 'sent' and sent_at is null;

update invoices 
set paid_at = updated_at 
where status = 'paid' and paid_at is null;

update invoices 
set voided_at = updated_at 
where status = 'void' and voided_at is null;