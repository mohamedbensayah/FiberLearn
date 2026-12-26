# FiberLearn — Technical Specification

**Version:** 1.0-draft  
**Status:** Initial product specification  
**License:** Apache License 2.0

## 1. Product vision

FiberLearn is a multilingual learning, design, calculation, and simulation platform for fiber-optic technologies. It serves students, instructors, technicians, engineers, and training organizations.

It is an educational and engineering-support tool. Simulated outputs must never be represented as field measurements or certified network acceptance results.

## 2. Platforms and languages

- Web application: modern desktop and mobile browsers.
- Desktop application: Tauri v2 wrapper with CI package builds for Linux Debian/AppImage and Windows NSIS/MSI. Packages are unsigned; macOS, notarisation, secure native credential storage, local API lifecycle and clean-machine install/upgrade acceptance are not yet verified.
- Languages: Arabic (`ar`), French (`fr`), English (`en`).
- Arabic must support RTL layout; French and English use LTR.
- All user-facing strings must be externalized; no UI text should be hard-coded in components.

## 3. Technology coverage

### Fiber fundamentals
Optical propagation, refractive index, numerical aperture, single-mode and multimode fiber, attenuation, chromatic dispersion, polarization-mode dispersion, bending loss, reflection, and return loss.

### Components and infrastructure
Fiber cables, connectors, adapters, fusion/mechanical splices, couplers, passive splitters, ODF, OLT, ONU, ONT, optical amplifiers, and measurement instruments.

### Network families
FTTx architectures, point-to-point optical links, PON families (GPON, XG-PON, XGS-PON, EPON), WDM, CWDM, DWDM, and optical transport fundamentals.

### Measurement and engineering
Optical power, insertion loss, link budget, link margin, OTDR trace concepts, event loss, reflectance, and measurement uncertainty.

## 4. Functional modules

1. Learning Center: lessons, glossary, diagrams, quizzes, learning paths.
2. Optical Calculator: link budget, attenuation, power conversion, unit conversion, splitter loss models.
3. Network Designer: linear optical paths and branched PON trees, with feeder/distribution/drop sections, multi-stage splitters, per-ONT budgets, validation, and local JSON save/import/export.
4. Simulation Lab: configurable scenarios and transparent assumptions.
5. Measurement Lab: educational OTDR and power-meter interpretation using synthetic sample data.
6. Reports: export project summary and calculation assumptions to JSON/CSV and browser print/save-to-PDF; a dedicated structured PDF generator remains outstanding.
7. Project Library: cloud-first account-backed projects across authenticated devices; limited Desktop offline workflows are planned.
8. Localization: Arabic, French, English and RTL/LTR behavior.

## 5. Non-functional requirements

- Reproducible calculations with explicit units.
- Domain logic separated from UI and API.
- Input validation and meaningful error messages.
- Automated unit and integration tests.
- Accessible keyboard navigation and readable contrast.
- No telemetry by default.
- No secrets or personal data committed to source control.
- Offline-capable core learning and calculation workflows.
- Import/export formats documented and versioned.

## 6. Engineering integrity

Every engineering model must document:
- equation and unit conventions;
- assumptions and configurable parameters;
- source/reference and version where applicable;
- valid input range;
- uncertainty or known limitations;
- tests against hand-checked reference cases.

A splitter's theoretical division loss and its excess/insertion loss must not be conflated. Connector, splice, fiber, bend, and equipment losses must be modeled as separate terms where the model supports them.

No default threshold should be presented as universally valid across vendors, wavelengths, classes, or standards.

## 7. Security and privacy

- The web client uses Neon Managed Auth for email/password sign-up, sign-in, session restoration, sign-out and email-OTP password recovery.
- FastAPI verifies Neon Auth bearer JWTs with EdDSA/JWKS, requires `exp`, `iss`, `sub` and `aud`, binds issuer/audience to the origin of `NEON_AUTH_BASE_URL`, and scopes PostgreSQL project CRUD and revision history to the verified subject.
- Production two-account acceptance, real-mailbox delivery checks and dedicated SMTP remain outstanding; implemented functionality is not the same as production acceptance. The production Neon Auth trusted origin is configured and email/password OTP recovery is enabled, but the shared Neon sender is not a substitute for verified dedicated production SMTP.
- API binds to loopback by default in desktop mode.
- Validate imported project files and cap file sizes.
- Avoid executing imported content.
- Keep credentials in environment variables or secure OS storage.
- Maintain a private vulnerability-reporting path and a documented security policy.

## 8. Release definition

The public educational release is available with documented limitations. Stronger production acceptance requires all of the following:
- the API and UI start from documented instructions;
- supported calculations have tests and references;
- shipped user-facing flows are available in Arabic, French and English; full string externalization and language-parity validation remain outstanding;
- import/export has schema versioning;
- CI passes;
- licensing and third-party notices are reviewed;
- limitations are clearly disclosed;
- two-account production auth/cloud acceptance, external encrypted backup restore, and real mailbox recovery are verified before any claim of production-data readiness.
