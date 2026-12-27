# FiberLearn — Launch Checklist

**Purpose:** Controlled public launch of the educational web product. This checklist is not a production-engineering certification.
**Current main at verification:** `87554c2e42164f5d7aea787a93a3c541c04bebcc`.
**Application code baseline:** `f86b95ba03d72070bc10a82151af457498bff542`.

## A. Before announcing

- [x] Confirm the latest main CI run completed successfully: [run #52070416901](https://github.com/mohamedbensayah/FiberLearn/actions/runs/52070416901) (six jobs).\n- [ ] After this documentation PR is merged, confirm its main push CI is also green.
- [ ] Open the public site on desktop and mobile; verify no blank screens, broken navigation, missing assets or console-blocking errors.
- [ ] Verify Arabic RTL, French and English on the homepage, academy, calculator, Optics Lab, linear designer, branched PON designer and project/report flows.
- [ ] Exercise all three interactive GPON explainers, including keyboard operation and reduced-motion behavior.
- [ ] Check responsive layouts at a narrow phone width and a desktop width.
- [ ] Confirm all displayed optical values include units and distinguish theoretical calculations from synthetic demonstrations.
- [ ] Confirm the privacy/security notice and limitations are visible before users rely on cloud features.
- [ ] Verify support/contact and issue-reporting destinations in the public-facing pages.

## B. Scope and public claims

- [ ] Describe the product as an educational/early-access platform.
- [ ] State explicitly that OTDR/fault scenarios are synthetic and not physical measurements.
- [ ] State that calculations are preliminary educational estimates, not certified engineering acceptance.
- [ ] Describe desktop packages as unsigned preview builds only; do not advertise them as a supported offline desktop product.
- [ ] Do not promise external backup/restore, production-grade account recovery or two-account isolation until their acceptance issues close.

## C. Data and account safety

- [ ] Do not use real subscriber/customer data for launch testing.
- [ ] Use dedicated test accounts and mailboxes only with owner authorization.
- [ ] Complete Issue #7 before promoting cloud projects/accounts beyond early access.
- [ ] Complete Issue #8 before promising disaster recovery or durable external backup.
- [ ] Keep secrets exclusively in service secret storage; never commit credentials or database dumps.
- [ ] Review GitHub Security/Dependabot alerts and main-branch protection in repository settings.

## D. Deployment and release record

- [ ] Confirm the deployment commit and health/readiness endpoints through an authorized, read-only check.
- [ ] Record the exact main SHA, CI run, deployment identifier, health-check result and time in UTC.
- [ ] Confirm rollback target and responsible operator before any production change.
- [ ] Do not run a manual deploy from this checklist. Render access/change is outside this task and requires separate explicit authorization.
- [ ] Create a GitHub Release/tag only after the launch owner approves the exact version, release notes and asset scope.
- [ ] Publish only verified assets; CI artifacts are temporary and unsigned, not equivalent to official signed releases.

## E. Go / no-go

**GO — educational announcement only** when A and B are complete and latest main CI is green. Keep account/cloud capabilities marked early access until Issue #7 closes.

**NO-GO — production engineering platform** until Issues #7 and #8, independent security/accessibility validation, expert optical review and the applicable field-validation gates are complete.

**NO-GO — supported desktop product** until Issue #10's install/lifecycle/security acceptance is complete.

## Open acceptance issues

- [Issue #7 — Authentication and cloud-project acceptance](https://github.com/mohamedbensayah/FiberLearn/issues/7)
- [Issue #8 — Encrypted external backups and restore](https://github.com/mohamedbensayah/FiberLearn/issues/8)
- [Issue #10 — Desktop packaging and lifecycle acceptance](https://github.com/mohamedbensayah/FiberLearn/issues/10)
