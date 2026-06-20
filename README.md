# LoanFlow CRM

Next.js + React loan agency CRM prototype with Admin and Agent portals.

## Run on Windows

Use `npm.cmd` in PowerShell because this machine blocks `npm.ps1`.

```powershell
cd C:\Users\acer\Downloads\intern
npm.cmd install
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

The scripts call the local Next.js binary directly, so they work even if Windows does not create the usual `node_modules/.bin/next.cmd` shim.

## Supabase

Copy the example env file and add your project values:

```powershell
Copy-Item .env.local.example .env.local
```

Then edit `.env.local`:

```text
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Run `supabase_schema.sql` in the Supabase SQL editor to create the database tables and RLS policies.

## Main Files

- `app/page.tsx` - React CRM application
- `pages/index.tsx` - Next.js Pages Router bridge
- `pages/_app.tsx` - global CSS import
- `ai_studio_code.css` - UI styling
- `supabase_schema.sql` - Supabase schema
