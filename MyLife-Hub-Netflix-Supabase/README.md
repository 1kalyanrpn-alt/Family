# MyLife Hub — Netflix-style shared family website

This project uses HTML5, CSS, JavaScript and Supabase/PostgreSQL.

## How multiple devices share data

Phone, tablet and laptop open the same Netlify URL. The JavaScript on every device uses the same Supabase Project URL, publishable key and household ID. All devices therefore read and write the same PostgreSQL tables. Supabase Realtime broadcasts database changes to the other open devices.

## Setup

1. Create a Supabase project.
2. Open `supabase-schema.sql`, copy all of it, and run it in Supabase → SQL Editor.
3. Confirm that `family_profiles` and `household_records` exist.
4. Open `supabase-config.js` and paste your Project URL and public publishable key.
5. Test using VS Code Live Server.
6. Deploy the entire folder to Netlify.
7. Open the same Netlify URL on phone, tablet and laptop. They may use different internet connections.

Do not add `/rest/v1/` to the Project URL. Never expose a Supabase secret or service-role key in browser code.

## SQLite recommendation

Do not replace Supabase/PostgreSQL with browser SQLite for this requirement. Browser SQLite normally creates a separate local database on each device, so changes will not synchronize automatically. SQLite would require a separately hosted server and custom sync system. Supabase/PostgreSQL is the simpler and correct solution for shared multi-device access.

## Security warning

The included SQL uses anonymous prototype policies so setup is easy. Do not store passwords, account credentials or sensitive financial information in this prototype. A production version should use Supabase Authentication and household-specific Row Level Security.
