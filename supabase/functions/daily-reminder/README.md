# Daily Reminder Edge Function

Sends email reminders to users who have incomplete habits.

## Setup

### 1. Deploy the function

```bash
supabase functions deploy daily-reminder
```

### 2. Set environment variables in Supabase Dashboard

Go to Project Settings > Edge Functions and set:

- `RESEND_API_KEY` - Your Resend API key (get one at resend.com)
- `APP_URL` - Your app URL (e.g., `https://your-app.vercel.app`)

Note: `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are automatically available.

### 3. Set up the cron schedule

In Supabase Dashboard, go to Database > Extensions and enable `pg_cron`.

Then run this SQL to schedule hourly checks:

```sql
SELECT cron.schedule(
  'daily-habit-reminder',
  '0 * * * *',  -- Run every hour on the hour
  $$
  SELECT net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/daily-reminder',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  );
  $$
);
```

Replace `YOUR_PROJECT_REF` and `YOUR_ANON_KEY` with your values.

### 4. Configure Resend

1. Sign up at resend.com
2. Verify your domain or use their test domain
3. Update the `from` address in the function to match your verified domain

## Testing

You can test manually by invoking:

```bash
supabase functions invoke daily-reminder
```
