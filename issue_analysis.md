# Routing Issues Analysis - Local vs Production

## Key Differences Found:

### 1. Environment Variables
**Local:**
- FRONTEND_URL=http://localhost:3000
- NEXTAUTH_URL=http://localhost:3000
- NEXT_PUBLIC_API_URL=http://localhost:4000

**Production:**
- FRONTEND_URL=https://simplycosmo.com
- NEXTAUTH_URL=https://simplycosmo.com
- NEXT_PUBLIC_API_URL=https://simplycosmo.com
- SERVER_API_URL=http://api:4000

### 2. Potential Issues:

#### A. DEPLOYMENT_ENV Variable Missing
The next.config.js checks for `DEPLOYMENT_ENV === "production"` but this variable is not set in the Hetzner production environment.

```javascript
const envFile =
  process.env.DEPLOYMENT_ENV === "production"
    ? "../../.env.hetzner.production"
    : "../../.env";
```

#### B. Next.js Output Configuration
When DEPLOYMENT_ENV is not set to "production", the output mode is `undefined` instead of `"standalone"`, which can cause routing issues in Docker.

#### C. Environment Loading Path
The config is trying to load from `../../.env.hetzner.production` but the actual deployment might not be setting the DEPLOYMENT_ENV variable.

### 3. Router Behavior Analysis
The routing code appears correct:
- Dashboard navigation: `router.push(\`/dashboard/activity/\${activityId}\`)`
- Integration links: Standard Next.js Link components with proper hrefs

### 4. Critical Missing Variable
`DEPLOYMENT_ENV=production` is missing from the Hetzner environment variables.
