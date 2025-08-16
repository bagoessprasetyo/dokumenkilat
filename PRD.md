Product Requirements Document (PRD): DokumenKilat MVP
Product Name: DokumenKilat
Version: 1.0 (MVP)
Author: [Your Name]
Target Launch: [Set a realistic target, e.g., 4-6 weeks from today]
1. Overview & Vision
Vision: To be the fastest and most professional way for Indonesian freelancers and small businesses to create, manage, and send business documents.

MVP Goal: To validate the core hypothesis that users will switch from Word/Excel to our tool for creating and managing invoices because it is significantly faster and produces a more professional result. We will succeed if we can get 10 users to create at least 5 invoices within the first month of launch.

2. Target Audience & User Persona
Primary Persona: "Rina, the Freelance Designer"

Age: 25-35
Role: Freelance graphic designer or social media manager.
Needs:
To send professional-looking invoices quickly after a project is done.
To track which invoices have been paid.
To look credible and organized to her clients.
Pain Points:
Wastes 20-30 minutes creating each invoice in Canva or Word.
Her invoices look inconsistent.
Forgets to follow up on unpaid invoices.
Has to search through old files to find client details or past project prices.
3. Features & Scope (The "What")
This MVP will focus exclusively on the Invoice (Faktur/Tagihan) workflow.

Feature ID	Feature Name	User Story	Acceptance Criteria (How we know it's done)	Priority
AUTH-01	User Authentication	As a user, I want to sign up and log in quickly using my Google account so I don't have to remember another password.	1. A "Login with Google" button is present on the landing page. <br> 2. Clicking it initiates the Supabase Google Auth flow. <br> 3. Upon successful login, the user is redirected to their dashboard. <br> 4. User session is persisted. A "Logout" button works.	Must-Have
PROF-01	User Profile & Settings	As a user, I want to save my company details once so they automatically appear on every invoice.	1. A "Settings" page exists. <br> 2. User can input/edit: Company Name, Logo (image upload), Address, Phone Number, and Bank Details (Bank Name, Account Number, Account Holder Name). <br> 3. This data is saved to the Supabase profiles table. <br> 4. The logo is uploaded to Supabase Storage.	Must-Have
INV-01	Invoice Dashboard	As a user, I want to see a list of all my invoices in one place so I can track their status.	1. The main page after login is the dashboard. <br> 2. It displays a table of invoices with columns: Invoice #, Client Name, Total Amount, Status, and Creation Date. <br> 3. A prominent "Buat Invoice Baru" (Create New Invoice) button is visible. <br> 4. If no invoices exist, a helpful empty state is shown.	Must-Have
INV-02	Create/Edit Invoice Form	As a user, I want to fill out a simple form to create a new invoice.	1. The form includes fields for Client Details, Invoice # (auto-suggested), Issue Date, Due Date. <br> 2. A "Line Items" section allows adding/removing rows with Description, Qty, and Price. <br> 3. Subtotal, Tax (optional %), and Total are calculated automatically in real-time. <br> 4. A "Save as Draft" or "Generate PDF" button is at the end.	Must-Have
INV-03	Client Management (Lite)	As a user, I want the system to remember my clients so I don't have to re-type their details.	1. On the invoice form, the "Client Name" field can be an autocomplete/combobox. <br> 2. If a new client name is typed, their details are saved to a clients table upon saving the invoice. <br> 3. Next time, the user can select the client from the dropdown to auto-fill their details.	High-Priority
PDF-01	PDF Generation & Download	As a user, I want to generate a professional PDF of my invoice so I can send it to my client.	1. A "Download PDF" button is available on the dashboard and after creating an invoice. <br> 2. Clicking it triggers a serverless function. <br> 3. The function generates a clean, professional PDF using a single, hard-coded template. <br> 4. The PDF includes the user's logo and company details from their profile. <br> 5. The generated PDF is downloaded to the user's device.	Must-Have
UI-01	UI/UX	As a user, I want the app to be clean, fast, and easy to use on both desktop and mobile.	1. The app is built with Next.js 14 (App Router). <br> 2. All UI components (Buttons, Forms, Tables, Modals) are from the shadcn/ui library for a consistent and professional look. <br> 3. The layout is responsive and usable on mobile devices.	Must-Have
Features explicitly OUT of MVP scope:

Multiple document types (no POs, quotes, etc.)
Multiple PDF templates or color customization
Directly sending emails or WhatsApp from the app
Complex analytics or reporting charts
Team collaboration or multiple users per account
The B2B API
4. Technical Implementation Details
Framework: Next.js 14 (App Router)
Backend & Database: Supabase
Auth: Supabase Auth with the Google provider.
Database: Supabase Postgres.
Storage: Supabase Storage for user logos.
Serverless Functions: Supabase Edge Functions for PDF generation.
UI Components: shadcn/ui (built on Radix and Tailwind CSS)
PDF Generation:
We will use a Supabase Edge Function (which runs on Deno).
Inside the function, we'll use the Puppeteer module from deno.land/x.
The function will receive the invoice data as a JSON payload, render an HTML template with that data, and use Puppeteer to print it to a PDF buffer, which is then returned to the user.
State Management: React Context or Zustand for simple global state (like user session). Server state will be managed by React Server Components and Supabase's JS library.
5. Supabase Schema Design (Simplified)
code
SQL
-- Profiles table linked to Supabase Auth
create table profiles (
  id uuid references auth.users not null primary key,
  company_name text,
  company_logo_url text,
  company_address text,
  company_phone text,
  -- A JSONB column is great for bank details
  bank_details jsonb
);

-- Clients table
create table clients (
  id bigserial primary key,
  user_id uuid references auth.users not null,
  name text not null,
  address text,
  email text
);

-- Invoices table
create table invoices (
  id bigserial primary key,
  user_id uuid references auth.users not null,
  client_id bigint references clients(id) on delete set null,
  invoice_number text,
  issue_date date not null default now(),
  due_date date,
  status text not null default 'draft', -- 'draft', 'sent', 'paid', 'void'
  -- Line items will be a JSONB array. Much simpler for MVP.
  line_items jsonb,
  total_amount numeric(10, 2),
  tax_amount numeric(10, 2),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
Note on line_items: Using JSONB is a pragmatic choice for the MVP to avoid a separate line_items table, simplifying queries. This can be normalized later if needed.

6. Success Metrics
Activation: # of users who complete their profile setup.
Engagement: # of invoices created per user.
Retention: % of users who return to the app a week after signing up.
Qualitative Feedback: Direct feedback gathered from user interviews.