# Academy hosting and deployment

Current infrastructure as of 11 November 2026 (Europe/Kyiv). This page supersedes
the host addresses and provisioning status in older deployment notes.

## Server and access

Production and staging run on the Hetzner Ubuntu server **188.245.178.173**.
Connect as **prophoto-admin**, using an authorized SSH key on port **58222**.
Password authentication and direct root SSH are disabled. The administrator has
owner-approved passwordless sudo; application accounts cannot log in by SSH.
The separate `backup-export` account accepts only the backup server's key and
can run only its fixed read-only exporter; see [backup operations](BACKUPS.md).

From the repository root, the checked-in profile uses the pinned public host key:

```sh
ssh -F deploy/ssh-config.example prophoto-new
```

The profile expects the operator's private key at `~/.ssh/id_ed25519`. Supply
`-i /path/to/authorized/key` if needed. No private key is stored in this repository.
The server's Ed25519 fingerprint is
`SHA256:QhovN+kf41tb+n8VmXksvQFyNTC0vfSkQWC0WxfWmEM`. Investigate an unexpected
host-key change; do not disable strict checking. This Windows operator also has
the `ssh prophoto-new` alias in their personal SSH configuration.

UFW permits inbound TCP 58222, 80 and 443. Applications listen on loopback only.
Fail2ban, automatic security updates, AppArmor and bounded persistent journals
are enabled. Automatic reboots are disabled; schedule them for kernel updates.

## Live environments

| Setting                           | Production                                 | Staging                                    |
| --------------------------------- | ------------------------------------------ | ------------------------------------------ |
| Origin                            | https://prophotoacademy.com.ua             | https://staging.prophotoacademy.com.ua     |
| Source branch                     | `codex/photographic-editorial`             | `codex/photographic-editorial`             |
| Account / service                 | `prophotoacademy`                          | `prophotoacademy-staging`                  |
| Loopback port                     | 3140                                       | 3141                                       |
| Release root                      | `/srv/prophotoacademy`                     | `/srv/prophotoacademy-staging`             |
| Runtime configuration             | `/etc/prophotoacademy/runtime.env`         | `/etc/prophotoacademy-staging/runtime.env` |
| Active application SHA            | `0f8d060de8a2c9ff9e4413a6e3589d3677844ad7` | `0f8d060de8a2c9ff9e4413a6e3589d3677844ad7` |
| Previous verified release         | `e3a64a7c3700f134ae73c2ef939749b73e3c77f0` | `f2695fce0700dff99eac5849e0e4a5c9e1b0cceb` |
| Supabase project                  | `bydmqmrbfjufsyhlayku`                     | `jxfyofiqhjmiguujrtdd`                     |
| Sanity project / learning dataset | `sfzp6094` / `learning`                    | `p0dn7nmp` / `learning-staging`            |
| Marketing editor project / dataset | `qy8emt0h` / `production` | `3k86g5dt` / `production` |
| Payment mode                      | `wayforpay`                                | `mock`                                     |

`current` selects the active release under each release root. Exactly the active
build and one previous verified build are retained per environment. A later
documentation commit on a branch does not change the running application SHA.
The default `main` branch is not an automatic production deployment source.
The Studio identity is active on both environments. Production's promotion,
closed course sales, live workshop payments and rollback are recorded in
[the production Studio release](PRODUCTION_STUDIO_RELEASE.md).
Staging's latest designer decisions and build provenance are recorded in
[the reviewed staging release](STUDIO_REVIEW_RELEASE.md). The
[initial final-design release](FINAL_DESIGN_RELEASE.md) remains historical.

Supabase databases, authentication, private storage and Sanity remain in their
existing external projects. Production and staging data and credentials remain
separate. Runtime files are root-owned mode 0600; database connections retain
their restricted runtime roles, session-pooler endpoints and full TLS verification.
The staging startup guard rejects production configuration. Staging sends
`X-Robots-Tag: noindex, nofollow, noarchive`.

Both invitation/email retry timers run on this server only:
`prophotoacademy-email.timer` and `prophotoacademy-staging-email.timer`.
Staging uses its own invitation credential. No production credentials were added
to staging. The exact legacy staging WayForPay callback path continues to route
to production, preserving already-issued payment callbacks.

### Staging visitor routing

Staging page requests from other networks receive a 301 to the same production
HTTPS path and query. The redirect carries `Cache-Control: private, no-store`.
The owner's exact current public IP keeps staging access. The root-owned
`/etc/nginx/prophotoacademy/staging-owner.conf` holds the address as a single
`ADDRESS/PREFIX 1;` entry. Use `/32` for IPv4 or `/128` for IPv6. Update that file
when the owner's public source address changes, run `sudo nginx -t`, reload
nginx and verify both paths. Create the include before restoring the nginx
template to a new host.

The health route, HTTP certificate challenge and historical payment callback
retain their operational routing. Other non-owner write methods receive HTTP 403.
Verify staging application pages and downloads from the allowlisted network.
Use both public hostnames' health endpoints for server-side service checks.

The 2 December 2026 redirect used a graceful nginx reload and retained the prior
configuration under `/var/backups/prophoto-staging-redirect-yf0ma2ud/`. For an
immediate rollback, check that the running configuration matches the release,
restore that backup, run `sudo nginx -t`, then reload nginx. After subsequent
nginx changes, remove only the staging visitor routing rules from the current
configuration and test before reloading.

## Deployment procedure

Deployment is manual over SSH. At migration, GitHub has no server-deployment
workflow, Actions deployment secrets or deployment variables to retarget. Its
only Actions workflow publishes the separate static GitHub Pages review.
Pushing any application branch does not deploy the server.

1. Select the intended environment and its source branch. Commit and test the
   application using the repository's verification rules. Do not merge staging
   into production as part of an infrastructure change.
2. Connect to `prophoto-new`. Read the installed service and deployment helpers
   before changing them. `/usr/local/sbin/academy-build-production`,
   `/usr/local/sbin/academy-build-staging` and
   `/usr/local/sbin/academy-activate-staging` were retained during migration.
   The legacy ambiguous `academy-build` command refuses to run.
3. Use a clean Git archive of the selected full SHA and Linux-compatible build
   dependencies. Preserve each environment's build-time public configuration;
   a staging build cannot be activated as production unchanged.
   Set `SEO_INDEXABLE=false` in both staging build and runtime configuration so
   it does not advertise a sitemap. Keep `SEO_INDEXABLE=true` on production.
   The staging nginx `X-Robots-Tag` remains in force, including on the separately
   served social-preview gallery.
4. Build and verify a candidate separately from the active release. Activate only
   the intended service, check its database health and affected HTTPS journeys,
   then retain exactly the active and previous verified release. Follow the
   applicable activation and retention rules in
   [staging isolation](STAGING_ISOLATION.md) and
   [production deployment](PRODUCTION_DEPLOYMENT.md).

**Build capacity:** this server has approximately 1 GB RAM and 1 GB swap. The
inherited build helpers allow up to 2200 MB RAM and 1536 MB swap; those limits do
not reserve or provide memory. Do not run a full build alongside both live apps
without a capacity plan. Use an appropriately sized Linux builder with the
correct environment-specific public settings, or arrange more server memory.
The migration copied the existing verified Linux builds without rebuilding them.

Basic read-only checks after deployment:

```sh
sudo systemctl is-active nginx prophotoacademy prophotoacademy-staging
sudo systemctl list-timers 'prophotoacademy*-email.timer' certbot.timer
curl --fail https://prophotoacademy.com.ua/api/health
curl --fail https://staging.prophotoacademy.com.ua/api/health
```

## Editor skill downloads on staging

The staging TLS server serves `/skills/prophoto-editor/` from
`/var/www/prophoto-editor-skill/`. The installation page, npm tarball and ZIP
are reachable from the allowlisted owner network. Editor access uses the
administrator login.

1. Bump the package version for changes to the installer or its payload. Build
   with `pnpm skill:pack` and run `python -B scripts/editor-skill/test_build.py`.
2. Compute the SHA-256 of `.data/editor-skill-release/public/checksums.json`
   locally. Transfer the four public files and the tracked publisher to a private
   staging-host temporary directory. On the host, run
   `python3 publish-editor-skill.py <public-directory> <local-manifest-sha256>`
   with write access to the distribution directory.
3. Run the publisher again with the same two arguments and `--verify-and-prune`.
   It checks the public HTTPS bytes before retaining the current portal and
   one previous verified release. The HTTPS check needs the allowlisted network.
   From a clean user profile on that network, run the exact
   command printed on the installation page and confirm that each agent receives
   the canonical skill. The npm archive for an issued version remains available
   when the installation page advances.

The staging nginx location is recorded in [the environment configuration](../deploy/nginx-environments.conf).
The operator can restore the previous portal by pointing `current` back to its
verified release under `releases/`.

## DNS, certificates and backups

The apex, `www` and `staging` A records all point to `188.245.178.173`, with a
one-hour TTL. `www` redirects to the apex. Existing mail MX/TXT/CNAME records
were preserved. Certificates and their restricted renewal configuration were
transferred; `certbot.timer` renews through the nginx reload hook. Public HTTP
challenges use `/var/www/prophoto-acme`, a root-owned mode 0755 directory outside
the private application roots. Keep this path consistent in nginx and all three
Certbot renewal configurations. HTTP ACME challenges must remain reachable on
port 80. `deploy/nginx-environments.conf` describes the current domain routing;
the original single-environment HTTP/HTTPS templates are historical setup aids.

Old origin **54.39.230.141** now stores encrypted backups. Its nginx, application
services, email timers and certificate timer are stopped and disabled, and its
firewall permits only SSH on TCP 58222. The temporary forwarding configuration
is no longer active, and its real-IP trust entry was removed from the new server.
Do not deploy applications or start duplicate workers on the backup host.

The backup host pulls both environments nightly at 04:00 Europe/Kyiv, including
their Supabase application databases, Auth user exports, private Storage objects
and Sanity content. Retention is 14 daily, 8 weekly and 12 monthly snapshots, with
weekly integrity and database restore checks. Scope, provider limitations,
access controls and recovery instructions are in [backup operations](BACKUPS.md).

Use the previous verified release on the new server for application rollback.
A host recovery requires an explicit restore and health checks before DNS is
changed; the old web services are no longer a live migration fallback. Booking
remains on `46.224.208.120`; its domain-based Academy integration was preserved.
