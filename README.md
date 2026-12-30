# Fitness Freaks — 50 Day Challenge
Challenge dates: 30 December 2026 to 17 February 2027.

## Deploy checklist
1. Upload all files and folders in this project to the root of the GitHub repository.
2. Import the repository in Vercel.
3. Add these Vercel Environment Variables: `SUPABASE_URL` (base project URL), `SUPABASE_SERVICE_ROLE_KEY` (server-side secret only), `SESSION_SECRET` (random string at least 32 characters), and temporary `SETUP_SECRET`.
4. Run `SUPABASE_SETUP.sql` in Supabase SQL Editor.
5. Redeploy in Vercel. On the website use Initial PIN setup to set a 6–8 digit PIN for each player.
6. Remove `SETUP_SECRET` from Vercel and redeploy. Never commit or share the service-role key.

Points: 1 per 1,000 steps; 10 per workout plus 1 per 10 workout minutes.
