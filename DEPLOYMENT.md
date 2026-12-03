# Automatic deployment to Hostinger hPanel

This repository builds a React/Vite website. GitHub Actions builds it and uploads
the contents of `dist/` to Hostinger whenever code is pushed or merged into `main`.
Pull requests targeting `main` run the TypeScript and build checks without deploying.
Hostinger does not need Node.js, Bun, or SSH access for this setup.

## 1. Find the hosting destination

In hPanel, open **Websites → Manage site → Files → FTP Accounts** for the domain
that will serve this app. Note the FTP hostname, username, password, and website
upload folder. For an existing site, download a backup of the destination folder
before the first deployment: the app replaces matching files, including `.htaccess`.

Prefer a dedicated FTP account restricted to this website's `public_html` folder.
The workflow uses explicit FTP over TLS (FTPS) on port 21 with certificate
verification. Use the FTP hostname matching the server's TLS certificate; ask
Hostinger for that hostname if hPanel only lists an IP address.

## 2. Add GitHub repository secrets

Open [PhaseIII Actions secrets](https://github.com/mairijutt/PhaseIII/settings/secrets/actions).
Under **Repository secrets**, click **New repository secret** for each value:

| Secret | Value |
| --- | --- |
| `HOSTINGER_FTP_SERVER` | FTP server hostname only, without `ftp://`, `ftps://`, a port, or a folder. |
| `HOSTINGER_FTP_USERNAME` | Exact FTP username from hPanel. |
| `HOSTINGER_FTP_PASSWORD` | Password for that FTP account. |
| `HOSTINGER_FTP_SERVER_DIR` | Destination as seen by the FTP account, ending with `/`. See below. |

Choose the destination by connecting with an FTP client and locating this website's
document root:

- If the FTP account opens directly inside this website's `public_html`, use `./`.
- If the FTP account opens above `public_html`, use `./public_html/`.
- If it opens above multiple domains, use the actual path to this domain, for
  example `./domains/example.com/public_html/`.

FTP paths are relative to the account's visible root; a server filesystem path
such as `/home/u123456789/...` may not be accessible over FTP. Confirm the folder
belongs to the intended domain. Upload the **contents** of `dist/` there, rather
than creating a nested `dist` directory. The current asset paths assume the app
is hosted at the root of a domain or subdomain, such as `https://app.example.com/`.

The default FTP port is `21`. If your host specifies a different port, add a
repository **variable** named `HOSTINGER_FTP_PORT` under the **Variables** tab.
Keep passwords in repository secrets; do not put them in source code or `.env`.
The current app does not require the AI Studio variables in `.env.example` to build.

## 3. Put the workflow on main

Commit these deployment files along with any build fixes, and merge or push that
commit to `main`:

- `.github/workflows/deploy-hostinger.yml`
- `public/.htaccess`
- `DEPLOYMENT.md`

If working on a feature branch, merge it into `main` through your usual review
process. Pushing only to a feature branch will not deploy the website.

Open [GitHub Actions](https://github.com/mairijutt/PhaseIII/actions) and select
**Deploy to Hostinger**. The first push to `main` runs the deployment. After adding
or correcting secrets, use **Run workflow → Branch: main** to retry without another
code change. A manual run on a different branch only checks and builds the app.
Allow Actions in the repository settings if GitHub has disabled workflows.

After a successful upload, visit the domain over HTTPS and refresh the page.
Future pushes and merges to `main` repeat the same process automatically.
This deploys to **Hostinger**, with GitHub Actions running the automation.

## Local verification

Use Node.js 24 and Bun 1.4.5, matching the workflow:

```sh
bun install --frozen-lockfile
bun run lint
bun run build
bun run preview
```

Vite copies `public/.htaccess` into `dist/.htaccess` automatically. It makes
`index.html` the default page, handles client-side routes, and asks browsers to
revalidate the HTML after deployments. Compiled assets and the logo are uploaded
with the build. Source files, `.env`, and `node_modules` are not uploaded.

## Troubleshooting

- **A named secret is missing:** add all four repository secrets, then run the
  workflow again on `main`.
- **Login fails:** verify the FTP account username and its FTP password. The FTP
  password may differ from the hPanel login password.
- **TLS certificate error:** use the server hostname matching the FTPS certificate
  or ask Hostinger to fix the certificate. The workflow requires verified FTPS.
- **The upload succeeds but the old page remains:** confirm the FTP folder is this
  domain's document root and clear any Hostinger/CDN cache. The supplied
  `.htaccess` gives `index.html` priority over `default.php` and `index.php`.
- **JavaScript or CSS returns 404:** confirm the domain serves the same folder
  that received `index.html` and `assets/`. This configuration assumes domain-root
  hosting, rather than a URL such as `example.com/phaseiii/`.

Deployments run one at a time. The FTP action tracks its own uploaded files in
`.ftp-deploy-sync-state.json` and removes obsolete files from previous deployments.
It does not clear the destination folder wholesale. Keep that state file on the
server. FTP uploads update files in place, so deployment is not an atomic release.

## Current app storage

The app stores records, users, sessions, and login checks in the browser's
`localStorage`. Hosting this build preserves that design: records are specific to
each browser and domain, and authentication is enforced by client-side code.
The Laravel package generator in the UI does not make this repository a running
Laravel backend. Shared records and server-enforced access require a separate
backend and database implementation.

References: [Hostinger FTP details](https://www.hostinger.com/support/1714427-how-to-find-ftp-details-on-hostinger-dashboard-at-hostinger/),
[Vite static deployment](https://vite.dev/guide/static-deploy.html),
[FTP deployment action](https://github.com/SamKirkland/FTP-Deploy-Action).
