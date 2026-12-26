# GoDeels demo accounts

This script creates or updates three test users in the Supabase project configured in your local environment. It assigns trusted roles through Supabase Auth `app_metadata`.

**Never run this against production.** The script requires an explicit `ALLOW_DEMO_USERS=true` flag and a dedicated development/test Supabase project.

Add these entries to your local `.env.local` (do not commit the file):

```env
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_secret
DEMO_ACCOUNT_PASSWORD=choose-a-unique-password-at-least-12-characters
ALLOW_DEMO_USERS=true
```

Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only. Never prefix it with `NEXT_PUBLIC_`, expose it in browser code, or paste it into chat/GitHub.

Then run:

```powershell
npm run create:demo-users
```

Created test accounts:

| Role | Email |
| --- | --- |
| Customer | demo.customer@godeels.test |
| Agent | demo.agent@godeels.test |
| Admin | demo.admin@godeels.test |

All three use the password you set in `DEMO_ACCOUNT_PASSWORD`. These are test credentials, not production accounts. Delete them from Supabase Auth when testing is finished.

The public signup form only stores an agent's requested account type and pending status in user metadata. It does **not** grant agent/admin permissions. The demo script is a trusted local admin operation and is the only reason the demo agent/admin receive those roles.
