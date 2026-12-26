import { useMemo, useState } from 'react';
import { optionOrder } from './quizOrder';
import { normalizeCompletedLessonIds } from './academyProgress';

type Language = 'en' | 'fr' | 'ar';
type Quiz = { q: string; options: string[]; answer: number; why: string };
type Lesson = {
  id: string; title: string; category: string; level: string; minutes: number; intro: string;
  outcomes: string[]; theory: { title: string; body: string }[];
  formulas: { expression: string; variables: string }[];
  example: { title: string; steps: string[]; result: string };
  field: string; pitfalls: string[]; quiz: Quiz[];
};
type Locale = {
  eyebrow: string; subtitle: string; search: string; progress: string; done: string;
  outcomes: string; theory: string; formulas: string; example: string; field: string;
  pitfalls: string; assessment: string; check: string; passed: string; retry: string;
  finish: string; minutes: string; topics: string; noResults: string; note: string; referencesTitle: string;
  references: { label: string; url: string; purpose: string }[];
  lessons: Lesson[];
};

const course: Record<Language, Locale> = {
  en: {
    eyebrow: 'ENGINEERING ACADEMY · FIELD-READY FOUNDATIONS',
    subtitle: 'Technical lessons with outcomes, engineering explanations, equations, worked examples and field practice.',
    search: 'Search lessons', progress: 'COURSE PROGRESS', done: 'completed',
    outcomes: 'LEARNING OUTCOMES', theory: 'ENGINEERING THEORY', formulas: 'EQUATIONS & UNITS',
    example: 'WORKED EXAMPLE', field: 'FIELD APPLICATION', pitfalls: 'COMMON ENGINEERING ERRORS',
    assessment: 'LESSON ASSESSMENT', check: 'Check answers', passed: 'Correct —', retry: 'Review the explanation and try again.',
    finish: 'Complete lesson', minutes: 'min', topics: 'topics', noResults: 'No matching lessons.',
    note: 'Educational estimates only. Real acceptance limits, optical budgets and procedures must come from the project specification, equipment datasheets and applicable standards.',
    referencesTitle: 'STANDARDS & FURTHER READING',
    references: [
      { label: 'ITU-T G.652 (08/2024)', url: 'https://www.itu.int/rec/T-REC-G.652-202408-I/en', purpose: 'Single-mode optical fibre and cable characteristics.' },
      { label: 'ITU-T G.657 (08/2024)', url: 'https://www.itu.int/rec/T-REC-G.657-202408-I/en', purpose: 'Bending-loss-insensitive single-mode fibre.' },
      { label: 'ITU-T G.9807.1 · XGS-PON (Amendment 1, 05/2025)', url: 'https://www.itu.int/ITU-T/recommendations/rec.aspx?lang=en&rec=16365', purpose: '10-Gigabit-capable symmetric passive optical network.' },
      { label: 'IEC 61280-4-2:2024', url: 'https://webstore.iec.ch/en/publication/77134', purpose: 'Installed single-mode cabling attenuation and ORL measurement.' }
    ],
    lessons: [
      {
        id: 'guiding', title: 'Light guiding, refraction and numerical aperture', category: 'Fibre fundamentals', level: 'Foundation', minutes: 18,
        intro: 'An optical fibre is a dielectric waveguide. Its refractive-index profile confines selected optical fields to the core. Total internal reflection is a useful ray model, but it is not a complete description of single-mode propagation.',
        outcomes: ['Apply Snell’s law using angles measured from the normal.', 'Calculate critical angle and ideal step-index numerical aperture.', 'Explain why single-mode fibre is a waveguide, not simply a ray bouncing in glass.'],
        theory: [
          { title: 'Refractive index and refraction', body: 'The refractive index is n = c/v, where c is the speed of light in vacuum and v is phase velocity in the material. At an interface, n₁ sin θ₁ = n₂ sin θ₂. Angles are measured from the normal to the interface. In a conventional step-index fibre, core index n₁ is slightly greater than cladding index n₂.' },
          { title: 'Critical angle and total internal reflection', body: 'A critical angle exists only when light travels from higher index to lower index. At the critical angle the refracted ray is tangent to the boundary; above it, total internal reflection occurs. Inside the core, measured from the normal, θc = asin(n₂/n₁). Correct end-face preparation and launch conditions still matter: TIR does not guarantee every launched ray is guided.' },
          { title: 'Numerical aperture and the waveguide model', body: 'For an ideal step-index fibre in air, NA = √(n₁² − n₂²), describing the acceptance cone in a geometrical-optics approximation. A single-mode fibre is described by supported electromagnetic modes. The ray picture is an intuition aid, not the full model. Actual NA and launch acceptance depend on the fibre specification and measurement method.' }
        ],
        formulas: [
          { expression: 'n = c / v', variables: 'n: dimensionless refractive index; c: m/s in vacuum; v: phase velocity in the material, m/s.' },
          { expression: 'θc = asin(n₂ / n₁)   where n₁ > n₂', variables: 'Critical angle θc is measured inside the higher-index core from the normal.' },
          { expression: 'NA = √(n₁² − n₂²)   (air, ideal step-index)', variables: 'NA is dimensionless; use actual manufacturer data for real fibres.' }
        ],
        example: { title: 'Estimate the acceptance parameter', steps: ['Assume n₁ = 1.4682 and n₂ = 1.4628 at the wavelength of interest.', 'NA = √(1.4682² − 1.4628²).', 'θc = asin(1.4628 / 1.4682).'], result: 'NA ≈ 0.126 and θc ≈ 85.1°. These are illustrative values, not a universal fibre specification.' },
        field: 'Use the datasheet for the specified fibre type and wavelength. Do not infer connector compatibility or test launch conditions from NA alone. For single-mode links, also check mode-field diameter and the prescribed launch/test method.',
        pitfalls: ['Measuring incidence angles from the surface instead of the normal.', 'Applying the critical-angle equation from low index to high index.', 'Explaining all single-mode propagation as a ray repeatedly bouncing at the core boundary.'],
        quiz: [
          { q: 'When can total internal reflection occur at a core–cladding boundary?', options: ['From lower index to higher index at any angle', 'From higher index to lower index, above the critical angle', 'Only when both indices are equal'], answer: 1, why: 'The incident medium must have the higher refractive index and incidence must exceed the critical angle.' },
          { q: 'From which direction are angles measured in Snell’s law?', options: ['From the interface surface', 'From the normal to the interface', 'Always from the fibre axis'], answer: 1, why: 'The standard Snell-law convention measures both angles from the normal.' }
        ]
      },
      {
        id: 'construction', title: 'Fibre construction and transmission regimes', category: 'Fibre fundamentals', level: 'Foundation', minutes: 16,
        intro: 'A fibre cable contains more than glass. Understanding the core, cladding, coatings and cable elements prevents installation damage and incorrect fibre selection.',
        outcomes: ['Identify the optical and mechanical layers of a fibre cable.', 'Differentiate single-mode, multimode, step-index and graded-index fibres.', 'Relate bend sensitivity and fibre category to the installation environment.'],
        theory: [
          { title: 'From glass to cable', body: 'The core carries the guided optical field. The cladding has a lower refractive index and forms part of the waveguide. Primary and secondary polymer coatings protect glass from moisture, abrasion and microbending; they are not the optical cladding. Buffer tubes, strength members, water blocking and the outer jacket provide cable-level protection and tensile performance.' },
          { title: 'Single-mode and multimode', body: 'Single-mode fibre supports one spatial mode over its specified operating range and is used for access and transport links. Multimode fibre supports many modes; modal delay spreads pulses and limits bandwidth-distance performance. Common multimode core diameters include 50 µm and 62.5 µm; conventional fibre cladding is nominally 125 µm. Always verify the cable marking and datasheet.' },
          { title: 'Index profiles and bending', body: 'A step-index profile changes abruptly at the core boundary. In graded-index multimode fibre, the index decreases gradually toward the cladding, reducing modal delay spread. Macro- and microbending can couple guided power into lossy modes. ITU-T G.657 defines bend-loss-insensitive single-mode fibre categories, but minimum bend radii and installation limits still apply.' }
        ],
        formulas: [
          { expression: 'Fibre loss = α × L', variables: 'α: attenuation in dB/km; L: length in km; result in dB.' },
          { expression: 'Installation tension ≤ cable manufacturer rating', variables: 'Mechanical constraint, not an optical formula. Follow the cable datasheet and installation method.' }
        ],
        example: { title: 'Select a fibre family', steps: ['A building backbone requires several hundred metres between equipment rooms.', 'The design specifies multimode transceivers and an OM4-rated installed plant.', 'An outside-plant FTTH feeder is specified for single-mode optics.'], result: 'Use only the fibre category and transceiver type supported by the link design. A connector that physically fits does not prove optical compatibility.' },
        field: 'Before pulling cable, confirm cable type, route, pulling tension, bend radius, crush protection, fire rating and indoor/outdoor transition. Record the exact fibre designation rather than writing only “optical cable”.',
        pitfalls: ['Calling the polymer coating the optical cladding.', 'Mixing single-mode and multimode interfaces because connector shapes match.', 'Assuming bend-insensitive fibre can be bent without limit.'],
        quiz: [
          { q: 'What is the primary optical role of the cladding?', options: ['Provide a lower-index boundary around the core', 'Act as the cable tensile strength member', 'Replace the outer jacket'], answer: 0, why: 'The lower refractive index of the cladding is part of the optical waveguide structure.' },
          { q: 'Why does graded-index multimode fibre reduce modal dispersion?', options: ['It eliminates all reflections', 'It partly compensates longer paths with different propagation speeds', 'It blocks all modes except one'], answer: 1, why: 'The graded profile changes propagation velocity across the core and reduces modal delay spread.' }
        ]
      },
      {
        id: 'power', title: 'Attenuation, dB, dBm and link budgets', category: 'Optical power', level: 'Core engineering', minutes: 22,
        intro: 'A link budget is an accounting model for optical power. Keep ratio units (dB) separate from absolute power units (dBm), and make each loss contribution explicit.',
        outcomes: ['Convert optical power between dBm and mW.', 'Calculate fibre, connector, splice and splitter losses without double-counting.', 'Determine receive power and available design margin.'],
        theory: [
          { title: 'dB is a ratio; dBm is an absolute level', body: 'For optical power, a ratio in decibels is 10 log₁₀(P₂/P₁). Insertion loss is 10 log₁₀(Pin/Pout), so passive loss is normally positive. dBm expresses absolute power relative to 1 mW: 0 dBm = 1 mW; +3 dBm ≈ 2 mW; −10 dBm = 0.1 mW.' },
          { title: 'Build a loss ledger', body: 'For a uniform span, fibre loss is αL. Add each connector, splice, splitter and passive component using values appropriate to wavelength and component. A splitter’s ideal division loss is distinct from excess loss. Add project allowances only when required, and avoid counting the same interface twice.' },
          { title: 'Receive power and margin', body: 'Estimated receive power equals transmitter output power minus total path loss. Available margin is received power minus receiver sensitivity. A positive margin alone does not prove acceptance: compare it with the required margin and verify transmitter limits, receiver overload, wavelength, ageing and repair allowances from the applicable specification.' }
        ],
        formulas: [
          { expression: 'Loss (dB) = 10 log₁₀(Pin / Pout)', variables: 'Pin and Pout must use the same linear power unit.' },
          { expression: 'P(dBm) = 10 log₁₀(P(mW) / 1 mW)', variables: 'P(mW) = 10^[P(dBm)/10].' },
          { expression: 'Prx = Ptx − ΣLossᵢ', variables: 'Losses in dB; Ptx and Prx in dBm.' },
          { expression: 'Margin = Prx − receiver sensitivity', variables: 'Compare available margin with the project-required margin.' }
        ],
        example: { title: 'Calculate a simplified 12 km access link', steps: ['Fibre: 12 km × 0.25 dB/km = 3.00 dB.', 'Two connectors: 2 × 0.30 = 0.60 dB. Four splices: 4 × 0.10 = 0.40 dB.', 'A 1:8 splitter has ideal division loss 10 log₁₀(8) = 9.03 dB; assume 1.20 dB excess loss for this example.', 'Total = 14.23 dB. With Ptx = +3 dBm, Prx ≈ −11.23 dBm.'], result: 'If sensitivity is −27 dBm, arithmetic margin is 15.77 dB. This is a teaching example: use actual component insertion-loss data, optical-class limits and required allowances in a real design.' },
        field: 'Create a row for every span and passive element. Record wavelength, quantity, assumed/guaranteed loss, value source and whether it is typical or maximum. Reconcile the calculated budget with measured end-to-end loss.',
        pitfalls: ['Adding dBm readings as if they were linear powers.', 'Reversing the sign of a passive loss.', 'Adding ideal splitter loss to a datasheet value that already gives total insertion loss.', 'Ignoring receiver overload or required engineering margin.'],
        quiz: [
          { q: 'What does 0 dBm represent?', options: ['0 mW', '1 mW', '1 W'], answer: 1, why: 'dBm is referenced to 1 mW, so 0 dBm corresponds to 1 mW.' },
          { q: 'A path has +2 dBm launch power and 8 dB total loss. What is estimated receive power?', options: ['+10 dBm', '−6 dBm', '−10 dBm'], answer: 1, why: 'Prx = Ptx − loss = +2 − 8 = −6 dBm.' }
        ]
      },
      {
        id: 'dispersion', title: 'Chromatic, modal and polarization-mode dispersion', category: 'Transmission performance', level: 'Core engineering', minutes: 18,
        intro: 'Attenuation reduces power; dispersion spreads a signal in time. Adequate receive power does not guarantee that the receiver can distinguish broadened symbols.',
        outcomes: ['Distinguish chromatic, modal and polarization-mode dispersion.', 'Estimate chromatic pulse broadening from D, source spectral width and distance.', 'Relate dispersion to reach, data rate and source characteristics.'],
        theory: [
          { title: 'Chromatic dispersion', body: 'A real source has finite spectral width. Different wavelengths travel with different group velocities, broadening a pulse. The dispersion coefficient D is commonly specified in ps/(nm·km). For a sufficiently uniform span, a first-order estimate is Δt ≈ |D| × Δλ × L.' },
          { title: 'Modal dispersion', body: 'In multimode fibre, spatial modes can have different group delays. A graded-index profile reduces this spread but does not remove it. The fibre modal-bandwidth specification and transceiver launch conditions matter when checking a multimode channel.' },
          { title: 'Polarization-mode dispersion', body: 'Small birefringence makes two principal polarization modes propagate with slightly different group delays. PMD is stochastic and commonly characterized by differential group delay or a coefficient in ps/√km. It is not a fixed delay that can always be multiplied linearly by length.' }
        ],
        formulas: [
          { expression: 'Δt ≈ |D| × Δλ × L', variables: 'D in ps/(nm·km); Δλ in nm; L in km; Δt in ps. First-order chromatic estimate.' },
          { expression: 'PMD statistical scale ≈ Dₚₘd × √L', variables: 'Dₚₘd commonly in ps/√km; use the applicable system model.' }
        ],
        example: { title: 'Estimate chromatic broadening', steps: ['Assume D = 17 ps/(nm·km).', 'Assume source width Δλ = 0.10 nm and fibre length L = 40 km.', 'Calculate Δt ≈ 17 × 0.10 × 40.'], result: 'The first-order estimate is 68 ps. Compare it with the symbol period and system tolerance; it is not a complete end-to-end impairment analysis.' },
        field: 'For a rate- or distance-dependent fault, record transmitter type and spectrum, wavelength, fibre category, span length, dispersion compensation/equalization and transceiver reach specification. Power readings alone cannot rule out dispersion.',
        pitfalls: ['Using attenuation values to explain pulse broadening.', 'Applying a single-mode chromatic model to multimode fibre without considering modal effects.', 'Treating PMD as fixed and always linear with length.'],
        quiz: [
          { q: 'Which parameters appear in the simple chromatic broadening estimate?', options: ['D × spectral width × length', 'Receiver sensitivity × connector count', 'Splitter ratio divided by wavelength'], answer: 0, why: 'The first-order estimate is Δt ≈ |D| Δλ L.' },
          { q: 'Which mechanism is associated with different spatial modes in multimode fibre?', options: ['Modal dispersion', 'PMD only', 'Connector reflectance'], answer: 0, why: 'Different spatial modes can have different group delays.' }
        ]
      },
      {
        id: 'passives', title: 'Connectors, fusion splices and passive splitters', category: 'Passive components', level: 'Core engineering', minutes: 20,
        intro: 'Passive components often dominate access-network loss variability. Correct identification, inspection, cleaning and datasheet interpretation are essential.',
        outcomes: ['Distinguish insertion loss, reflectance and optical return loss (ORL).', 'Explain UPC/APC differences and safe mating practice.', 'Calculate ideal splitter division loss and interpret excess loss.'],
        theory: [
          { title: 'Connector interfaces and end-face care', body: 'Insertion loss is the reduction in transmitted power through a mated connection. Reflectance describes light reflected at an interface; ORL is the ratio of launched to total returned power, so a larger positive ORL means less returned light. UPC and APC have different polish geometries and should not be mated together. Inspect, clean and reinspect with suitable tools before connection.' },
          { title: 'Fusion splices', body: 'A fusion splice aligns and fuses prepared glass ends. Loss depends on lateral/angular offset, core geometry, cleanliness, cleave quality and fibre pair. A splicer estimate is not a substitute for link-level verification. Bidirectional OTDR analysis can reduce apparent gain/loss bias when assessing splice loss.' },
          { title: 'Splitter division and excess loss', body: 'An ideal 1:N splitter divides power equally, with theoretical loss 10 log₁₀(N) dB per output. Real devices have excess loss, port non-uniformity and wavelength dependence. A datasheet may specify total insertion loss per port; do not add ideal division loss again if that value already includes it.' }
        ],
        formulas: [
          { expression: 'Ideal split loss = 10 log₁₀(N) dB', variables: 'N is the number of nominally equal output ports.' },
          { expression: 'ORL (dB) = 10 log₁₀(Pforward / Preturned)', variables: 'Higher positive ORL indicates a lower returned-power fraction.' },
          { expression: 'Excess loss = total insertion loss − ideal division loss', variables: 'Use only with consistent reference planes and test conditions.' }
        ],
        example: { title: 'Interpret a 1:16 splitter value', steps: ['Ideal division loss: 10 log₁₀(16) = 12.04 dB.', 'Assume a hypothetical total insertion-loss reading of 13.20 dB on one port.', 'Subtract the ideal term only if the measured number is total insertion loss under matching wavelength/reference conditions.'], result: 'Illustrative excess loss is 1.16 dB. Real acceptance uses the guaranteed per-port specification and required test method.' },
        field: 'Keep dust caps on unused ports. Never inspect a connector connected to active equipment or look into a fibre. Use a suitable optical power detector to verify absence of hazardous light before inspection. Record connector type and port identity.',
        pitfalls: ['Mating APC to UPC.', 'Confusing reflectance, ORL and insertion loss.', 'Counting ideal splitter loss twice.', 'Treating a splicer estimate as certified end-to-end attenuation.'],
        quiz: [
          { q: 'What does a higher positive ORL value indicate?', options: ['More power is reflected', 'Less power is returned', 'Higher fibre attenuation per kilometre'], answer: 1, why: 'A higher positive ORL means a lower returned-power fraction.' },
          { q: 'What is the ideal division loss of a 1:8 splitter?', options: ['3.01 dB', '9.03 dB', '18.00 dB'], answer: 1, why: '10 log₁₀(8) ≈ 9.03 dB.' }
        ]
      },
      {
        id: 'pon', title: 'PON architecture and FTTH design', category: 'Access networks', level: 'Applied engineering', minutes: 22,
        intro: 'A passive optical network shares an optical distribution network between an OLT and multiple ONTs/ONUs. Split ratio, reach, wavelength plan and optical class must be designed together.',
        outcomes: ['Describe OLT, ODN and ONT/ONU roles.', 'Compare centralized and cascaded splitting.', 'Perform a simplified FTTH budget and identify specification-dependent checks.'],
        theory: [
          { title: 'Network building blocks', body: 'The OLT is at the provider side. The optical distribution network (ODN) includes feeder, distribution and drop fibre, connectors, splices and passive splitters. The ONT/ONU terminates the access link. Splitters do not regenerate signals: they divide downstream optical power and combine upstream paths.' },
          { title: 'Split architecture and wavelength plan', body: 'A centralized design uses a primary split point; a cascaded design has multiple splitter stages. Cascading may improve distribution flexibility but adds loss and operational complexity. GPON and XGS-PON have defined wavelength plans and optical interface classes. Confirm the applicable ITU-T recommendation and vendor interoperability; a matching connector does not prove compatibility.' },
          { title: 'A budget is necessary, not sufficient', body: 'Sum fibre attenuation, connector and splice losses, total splitter insertion loss and required allowances. Check both directions where transmitter powers and receiver sensitivities differ. Confirm minimum/maximum optical levels, optical path loss class, reach, coexistence, ORL and operational margin from the current project specification.' }
        ],
        formulas: [
          { expression: 'Total ODN loss = fibre + connectors + splices + splitters + specified allowances', variables: 'Use route quantities and guaranteed component values.' },
          { expression: 'Prx = Ptx − ODN loss; Margin = Prx − sensitivity', variables: 'Calculate each direction and wavelength independently where required.' }
        ],
        example: { title: 'Illustrative 1:32 FTTH path', steps: ['Fibre: 20 km × 0.25 dB/km = 5.00 dB.', 'Assume splitter total insertion loss = 16.55 dB; division and excess are already included.', 'Assume connectors = 0.80 dB and splices = 0.50 dB; total = 22.85 dB.', 'With Ptx = +5 dBm, estimated Prx = −17.85 dBm.'], result: 'Against an assumed −28 dBm sensitivity, arithmetic margin is 10.15 dB. This does not declare GPON/XGS-PON compliance; use actual class, wavelength, overload and guaranteed-loss limits.' },
        field: 'Maintain an as-designed/as-built ODN record: splitter location and port, split ratio, cable/fibre IDs, splice closures, connector interfaces, route length, calculated loss and measured loss. Label both ends consistently.',
        pitfalls: ['Adding theoretical split loss to a datasheet total insertion-loss value.', 'Checking downstream only and omitting upstream budget.', 'Treating arithmetic margin as proof of optical-class compliance.', 'Ignoring wavelength coexistence and maximum receive power.'],
        quiz: [
          { q: 'Which element is part of the ODN?', options: ['Passive splitters and outside-plant fibre', 'Only OLT software', 'The customer Ethernet application'], answer: 0, why: 'The ODN is the passive optical path between the OLT and ONT/ONU.' },
          { q: 'A splitter datasheet gives total insertion loss. What should you do?', options: ['Always add ideal split loss again', 'Use the total value under its stated conditions', 'Ignore it and use only the ideal formula'], answer: 1, why: 'A total insertion-loss value normally includes division and excess contributions; read the datasheet definition.' }
        ]
      },
      {
        id: 'measurement', title: 'Optical source, power meter and insertion-loss testing', category: 'Measurements', level: 'Applied engineering', minutes: 19,
        intro: 'A light source and calibrated power meter measure end-to-end optical loss. An OTDR locates and characterizes events; it does not replace an insertion-loss test.',
        outcomes: ['Distinguish absolute power from insertion loss.', 'Explain a reference measurement and why test cords matter.', 'Choose wavelength, reference plane and documentation for a test.'],
        theory: [
          { title: 'Power versus loss', body: 'An optical power meter reports absolute power, commonly in dBm or mW. Insertion loss is a relative measurement in dB between a reference condition and the link under test. A source provides a stable signal at the specified wavelength. Cleanliness, mating, adapters and source stability affect uncertainty.' },
          { title: 'Reference method', body: 'Establish the reference using the test method and cord arrangement required by the project. A one-cord reference is common for installed cabling, but the reference plane and setup must match the applicable procedure. Verify test cords and fibre type; do not casually change the setup after zeroing.' },
          { title: 'Wavelength and direction', body: 'Test at the wavelength(s) required by the system and acceptance specification. IEC 61280-4-2 addresses attenuation and ORL measurements for installed single-mode cabling. Some projects require multiple wavelengths or both directions. Record instrument, calibration status, cords, reference method, wavelength, link ID and result.' }
        ],
        formulas: [
          { expression: 'Insertion loss (dB) = Pref(dBm) − Ptest(dBm)', variables: 'Use the same wavelength, setup and reference plane.' },
          { expression: 'Power ratio = 10^[ΔdB / 10]', variables: 'A 3.01 dB loss corresponds to approximately half the optical power.' }
        ],
        example: { title: 'Calculate measured insertion loss', steps: ['A stable source measures −3.0 dBm under the established reference condition.', 'With the link inserted, the meter reads −18.4 dBm.', 'Loss = −3.0 − (−18.4).'], result: 'Measured insertion loss is 15.4 dB. Compare it with the project limit for that link and method; do not compare it blindly with an OTDR event-loss number.' },
        field: 'Inspect-clean-inspect accessible end faces, verify fibre and wavelength, check calibration, establish the reference, measure and save results. Use an appropriate detector to confirm no hazardous light before inspection.',
        pitfalls: ['Reporting a dBm power reading as insertion loss.', 'Changing test cords after setting the reference.', 'Using a wavelength that does not match the specification.', 'Using only an OTDR trace for end-to-end insertion-loss acceptance.'],
        quiz: [
          { q: 'Which instrument pair normally measures end-to-end insertion loss?', options: ['Optical source and optical power meter', 'OTDR only', 'Visual fault locator only'], answer: 0, why: 'A source and meter compare output power with a defined reference to determine link loss.' },
          { q: 'What does a dBm reading represent?', options: ['Relative insertion loss', 'Absolute optical power relative to 1 mW', 'Fibre length'], answer: 1, why: 'dBm is an absolute power level referenced to 1 mW.' }
        ]
      },
      {
        id: 'otdr', title: 'OTDR traces, event analysis and dead zones', category: 'Measurements', level: 'Advanced practice', minutes: 24,
        intro: 'An OTDR sends optical pulses and measures returned Rayleigh backscatter and Fresnel reflections versus time. It estimates event distance and loss from the trace.',
        outcomes: ['Calculate distance from round-trip time and group index.', 'Explain pulse-width trade-offs and event/attenuation dead zones.', 'Recognize reflective events, non-reflective losses, gainers and ghost events.'],
        theory: [
          { title: 'Distance from round-trip time', body: 'The instrument measures round-trip delay. Distance is d = c × t / (2ng), using the group index configured for the fibre. The factor two accounts for travel to the event and back. A wrong group-index setting creates a proportional distance error.' },
          { title: 'Pulse width, range and dead zones', body: 'A wider pulse carries more energy and generally improves dynamic range, but broadens events and increases dead zones. A narrower pulse improves spatial resolution but may reduce range. Event dead zone concerns resolving an event after a strong reflection; attenuation dead zone concerns measuring the backscatter level after it.' },
          { title: 'Reading a trace', body: 'A reflective event creates a Fresnel peak, often at a connector or open end. A non-reflective event may be a splice or bend. A gainer can appear when backscatter coefficients differ across joined fibres; it is not a real optical amplifier. Ghosts are artifacts from multiple reflections. Launch and receive fibres help characterize the first and last connectors outside instrument dead zones.' }
        ],
        formulas: [
          { expression: 'd = c × t / (2ng)', variables: 'd in m; c ≈ 3.00 × 10⁸ m/s; t is round-trip time in s; ng is group index.' },
          { expression: 'Δd ≈ c × Δt / (2ng)', variables: 'Approximate timing-related distance interval; actual resolution also depends on pulse shape and processing.' }
        ],
        example: { title: 'Locate a reflective event', steps: ['Measured round-trip delay t = 50 μs.', 'Configured group index ng = 1.468.', 'd = 3.00 × 10⁸ × 50 × 10⁻⁶ / (2 × 1.468).'], result: 'Estimated event distance is about 5.11 km. Confirm group index and use launch/receive fibres and appropriate pulse settings before interpreting a real trace.' },
        field: 'Save the native OTDR trace, not only a screenshot. Record wavelength, range, pulse width, averaging time, group index, launch/receive cord lengths and event table. Follow the specified bidirectional procedure for critical splice-loss assessment.',
        pitfalls: ['Forgetting the round-trip factor of two.', 'Using a pulse so wide that nearby events merge.', 'Interpreting a gainer as real negative physical loss or an amplifier.', 'Calling every reflection peak a connector without checking location and setup.'],
        quiz: [
          { q: 'Why is round-trip time divided by two in the OTDR distance equation?', options: ['The pulse travels to the event and back', 'The group index is counted twice', 'The OTDR measures only half the pulse'], answer: 0, why: 'The measured delay includes both the outward and return paths.' },
          { q: 'What is the usual trade-off when pulse width increases?', options: ['Better spatial resolution and less range', 'More energy/range but larger dead zones and poorer event separation', 'No change to the trace'], answer: 1, why: 'A wider pulse improves returned energy but spreads event responses in time.' }
        ]
      },
      {
        id: 'troubleshooting', title: 'Fault isolation, acceptance and reporting', category: 'Field operations', level: 'Advanced practice', minutes: 20,
        intro: 'A reliable fault process starts with safety and a known-good measurement setup, then narrows the possible causes systematically. Never replace a measurement with a guess based on one trace feature.',
        outcomes: ['Use a repeatable sequence to isolate low-power or high-loss conditions.', 'Match likely fault signatures to suitable inspection and measurement tools.', 'Produce an auditable as-built test record.'],
        theory: [
          { title: 'Start with simple, likely causes', body: 'Confirm service state, wavelength, port, transceiver compatibility and power-meter setup. Inspect, clean and reinspect accessible connections. Check patching, polarity and known-good reference cords. Contamination can create loss and reflection; a sharp bend can create wavelength-dependent attenuation; a poor splice may create non-reflective loss.' },
          { title: 'Use the correct tool for the question', body: 'Use a source and power meter/OLTS to measure end-to-end loss. Use an OTDR to locate events and characterize the route. A visual fault locator is only for suitable continuity checks and needs strict safety controls. Correlate power readings, OTDR traces, route records and physical inspection.' },
          { title: 'Acceptance and evidence', body: 'Define acceptance criteria before testing: link IDs, wavelengths, reference method, maximum insertion loss, ORL where required, directionality, uncertainty and required files. Preserve native instrument data, calibration details, fibre/port IDs, event tables, corrective actions and retest results.' }
        ],
        formulas: [
          { expression: 'Measured margin = measured Prx − receiver sensitivity', variables: 'Use actual equipment limits at the correct wavelength and direction.' },
          { expression: 'Test deviation = measured loss − acceptance limit', variables: 'A positive deviation means measured loss exceeds the limit.' }
        ],
        example: { title: 'Investigate a low receive-power alarm', steps: ['Verify OLT/ONT optical interface and meter wavelength.', 'Measure receive power and inspect-clean-inspect patch connections.', 'If end-to-end loss remains high, run OTDR from both ends where practical, using launch and receive fibres.', 'Compare event locations with splice closures and route records; repair the physical cause and retest.'], result: 'Close the fault only when service is restored and required power/loss tests pass. Attach before/after readings and native OTDR files to the ticket.' },
        field: 'Checklist: safety verification → identify circuit and wavelength → verify test setup/reference → inspect and clean → end-to-end power/loss test → OTDR localization if needed → repair → retest → update as-built records.',
        pitfalls: ['Looking into a fibre to check whether light is present.', 'Assuming OTDR event loss equals end-to-end insertion loss.', 'Replacing a splitter before verifying the measurement setup.', 'Closing a fault without saving raw measurement files and recording the repair.'],
        quiz: [
          { q: 'Which test directly measures end-to-end installed-link insertion loss?', options: ['Source and power meter / OLTS', 'OTDR event table only', 'Visual inspection only'], answer: 0, why: 'An OLTS/source-and-meter measurement directly evaluates end-to-end attenuation using the prescribed reference method.' },
          { q: 'How should you check whether a fibre may contain optical power before inspection?', options: ['Look into the connector briefly', 'Use a suitable optical detector and safety procedure', 'Touch the end face'], answer: 1, why: 'Never look into a fibre; use an appropriate detector and follow site laser-safety procedures.' }
        ]
      }
    ]
  },
  fr: {
    eyebrow: 'ACADÉMIE D’INGÉNIERIE · FONDAMENTAUX DE TERRAIN',
    subtitle: 'Cours techniques avec objectifs, théorie, équations, exemples résolus et applications terrain.',
    search: 'Rechercher une leçon', progress: 'PROGRESSION DU COURS', done: 'terminées',
    outcomes: 'OBJECTIFS PÉDAGOGIQUES', theory: 'THÉORIE D’INGÉNIERIE', formulas: 'ÉQUATIONS ET UNITÉS',
    example: 'EXEMPLE RÉSOLU', field: 'APPLICATION TERRAIN', pitfalls: 'ERREURS TECHNIQUES FRÉQUENTES',
    assessment: 'ÉVALUATION DE LA LEÇON', check: 'Vérifier les réponses', passed: 'Correct —', retry: 'Relisez l’explication puis réessayez.',
    finish: 'Valider la leçon', minutes: 'min', topics: 'thèmes', noResults: 'Aucune leçon correspondante.',
    note: 'Estimations pédagogiques uniquement. Les seuils de réception, budgets optiques et procédures réels doivent provenir des spécifications du projet, des fiches fabricants et des normes applicables.',
    referencesTitle: 'NORMES ET DOCUMENTATION',
    references: [
      { label: 'ITU-T G.652 (08/2024)', url: 'https://www.itu.int/rec/T-REC-G.652-202408-I/en', purpose: 'Caractéristiques des fibres et câbles optiques monomodes.' },
      { label: 'ITU-T G.657 (08/2024)', url: 'https://www.itu.int/rec/T-REC-G.657-202408-I/en', purpose: 'Fibre monomode insensible aux pertes par courbure.' },
      { label: 'ITU-T G.9807.1 · XGS-PON (Amendement 1, 05/2025)', url: 'https://www.itu.int/ITU-T/recommendations/rec.aspx?lang=en&rec=16365', purpose: 'Réseau optique passif symétrique à 10 Gbit/s.' },
      { label: 'IEC 61280-4-2:2024', url: 'https://webstore.iec.ch/en/publication/77134', purpose: 'Mesure de l’atténuation et de l’ORL des installations monomodes.' }
    ],
    lessons: [
      {
        id: 'guiding', title: 'Guidage de la lumière, réfraction et ouverture numérique', category: 'Fondamentaux fibre', level: 'Fondation', minutes: 18,
        intro: 'Une fibre optique est un guide d’onde diélectrique. Le profil d’indice confine certains champs optiques dans le cœur. La réflexion totale interne est un modèle géométrique utile, mais ne décrit pas complètement la propagation monomode.',
        outcomes: ['Appliquer Snell-Descartes avec des angles mesurés par rapport à la normale.', 'Calculer l’angle critique et l’ouverture numérique idéale d’une fibre à saut d’indice.', 'Expliquer pourquoi une fibre monomode est un guide d’onde et non un simple rayon rebondissant dans le verre.'],
        theory: [
          { title: 'Indice de réfraction et réfraction', body: 'L’indice est n = c/v, où c est la vitesse de la lumière dans le vide et v la vitesse de phase dans le matériau. À une interface, n₁ sin θ₁ = n₂ sin θ₂. Les angles sont mesurés depuis la normale à l’interface. Dans une fibre classique à saut d’indice, l’indice du cœur n₁ est légèrement supérieur à celui de la gaine n₂.' },
          { title: 'Angle critique et réflexion totale interne', body: 'Un angle critique existe uniquement lorsque la lumière passe d’un milieu d’indice élevé vers un milieu d’indice plus faible. À l’angle critique, le rayon réfracté est tangent à l’interface ; au-delà, il y a réflexion totale interne. θc = asin(n₂/n₁), avec n₁ > n₂. Cette condition ne garantit pas que tout lancement optique sera guidé.' },
          { title: 'Ouverture numérique et modèle du guide', body: 'Pour une fibre idéale à saut d’indice dans l’air, NA = √(n₁² − n₂²), approximation géométrique du cône d’acceptance. Une fibre monomode se décrit par ses modes électromagnétiques. Le dessin de rayons aide à l’intuition, mais n’est pas le modèle complet. Utilisez les données et méthodes de mesure du fabricant.' }
        ],
        formulas: [
          { expression: 'n = c / v', variables: 'n : indice sans dimension ; c : m/s dans le vide ; v : vitesse de phase dans le matériau, en m/s.' },
          { expression: 'θc = asin(n₂ / n₁), avec n₁ > n₂', variables: 'Angle critique θc mesuré dans le milieu d’indice élevé, depuis la normale.' },
          { expression: 'NA = √(n₁² − n₂²) (air, fibre idéale à saut d’indice)', variables: 'NA est sans dimension ; pour une fibre réelle, utiliser sa fiche technique.' }
        ],
        example: { title: 'Estimer les paramètres d’acceptance', steps: ['Supposer n₁ = 1,4682 et n₂ = 1,4628 à la longueur d’onde étudiée.', 'Calculer NA = √(1,4682² − 1,4628²).', 'Calculer θc = asin(1,4628 / 1,4682).'], result: 'NA ≈ 0,126 et θc ≈ 85,1°. Valeurs illustratives, non universelles.' },
        field: 'Consulter la fiche de la fibre et la longueur d’onde spécifiées. Ne déduisez pas la compatibilité des connecteurs ni la méthode de lancement de la seule NA. En monomode, vérifier aussi le diamètre de champ modal et la méthode de test prescrite.',
        pitfalls: ['Mesurer l’angle d’incidence depuis la surface plutôt que depuis la normale.', 'Appliquer l’équation de l’angle critique du faible indice vers le fort indice.', 'Décrire toute propagation monomode comme un rayon qui rebondit sur la frontière cœur-gaine.'],
        quiz: [
          { q: 'Quand la réflexion totale interne est-elle possible à l’interface cœur-gaine ?', options: ['Du faible indice vers le fort indice, quel que soit l’angle', 'Du fort indice vers le faible indice, au-delà de l’angle critique', 'Uniquement si les deux indices sont égaux'], answer: 1, why: 'Le milieu incident doit avoir l’indice le plus élevé et l’angle d’incidence doit dépasser l’angle critique.' },
          { q: 'Depuis quelle direction mesure-t-on les angles dans Snell-Descartes ?', options: ['Depuis la surface de séparation', 'Depuis la normale à l’interface', 'Toujours depuis l’axe de la fibre'], answer: 1, why: 'La convention standard mesure les angles depuis la normale.' }
        ]
      },
      {
        id: 'construction', title: 'Constitution de la fibre et régimes de transmission', category: 'Fondamentaux fibre', level: 'Fondation', minutes: 16,
        intro: 'Un câble optique ne se limite pas au verre. La distinction entre cœur, gaine, revêtements et éléments de câble évite les dommages à la pose et les mauvais choix de fibre.',
        outcomes: ['Identifier les couches optiques et mécaniques d’un câble.', 'Distinguer monomode, multimode, saut d’indice et gradient d’indice.', 'Relier la sensibilité aux courbures et la catégorie de fibre à l’environnement de pose.'],
        theory: [
          { title: 'Du verre au câble', body: 'Le cœur transporte le champ optique guidé. La gaine possède un indice plus faible et participe au guide d’onde. Les revêtements polymères primaire et secondaire protègent le verre contre l’humidité, l’abrasion et les microcourbures ; ils ne sont pas la gaine optique. Les tubes, éléments de renfort, matériaux hydrofuges et gaine extérieure assurent la protection mécanique.' },
          { title: 'Monomode et multimode', body: 'La fibre monomode prend en charge un mode spatial dans sa plage spécifiée et sert aux réseaux d’accès et de transport. La multimode prend en charge plusieurs modes ; leurs retards limitent la bande passante-distance. Les diamètres de cœur multimode courants sont 50 µm et 62,5 µm ; la gaine est nominalement de 125 µm. Vérifiez toujours marquage et fiche technique.' },
          { title: 'Profils d’indice et courbure', body: 'Le profil à saut d’indice change brusquement à la limite du cœur. En multimode à gradient d’indice, l’indice diminue progressivement vers la gaine, ce qui réduit l’étalement modal. Les macro- et microcourbures peuvent transférer de la puissance vers des modes dissipatifs. ITU-T G.657 définit des catégories monomodes insensibles aux courbures, sans supprimer les rayons minimaux de pose.' }
        ],
        formulas: [
          { expression: 'Perte fibre = α × L', variables: 'α : atténuation en dB/km ; L : longueur en km ; résultat en dB.' },
          { expression: 'Tension de tirage ≤ limite du fabricant', variables: 'Contrainte mécanique : respecter la fiche câble et la méthode de pose.' }
        ],
        example: { title: 'Choisir une famille de fibre', steps: ['Une liaison de bâtiment relie deux locaux sur plusieurs centaines de mètres.', 'Le projet spécifie des émetteurs-récepteurs multimodes et une installation OM4.', 'Un feeder FTTH extérieur est spécifié en monomode.'], result: 'Respecter la catégorie de fibre et le type d’optique prévus. Une fiche de connecteur compatible mécaniquement ne prouve pas la compatibilité optique.' },
        field: 'Avant le tirage, vérifier le type de câble, le cheminement, la tension, le rayon de courbure, la protection contre l’écrasement, le classement feu et la transition intérieur/extérieur. Relever la désignation complète de la fibre.',
        pitfalls: ['Confondre le revêtement polymère et la gaine optique.', 'Mélanger interfaces monomodes et multimodes parce que les connecteurs s’emboîtent.', 'Supposer qu’une fibre insensible aux courbures peut être pliée sans limite.'],
        quiz: [
          { q: 'Quel est le rôle optique principal de la gaine ?', options: ['Former une limite d’indice plus faible autour du cœur', 'Supporter la traction du câble', 'Remplacer la gaine extérieure'], answer: 0, why: 'L’indice plus faible de la gaine participe à la structure du guide d’onde.' },
          { q: 'Pourquoi la fibre multimode à gradient réduit-elle la dispersion modale ?', options: ['Elle supprime toutes les réflexions', 'Elle compense partiellement les trajets plus longs par des vitesses différentes', 'Elle bloque tous les modes sauf un'], answer: 1, why: 'Le profil graduel modifie la vitesse de propagation dans le cœur et réduit l’écart de retard modal.' }
        ]
      },
      {
        id: 'power', title: 'Atténuation, dB, dBm et bilan optique', category: 'Puissance optique', level: 'Ingénierie essentielle', minutes: 22,
        intro: 'Le bilan optique comptabilise la puissance. Il faut distinguer les unités de rapport (dB) des niveaux absolus (dBm) et détailler chaque contribution de perte.',
        outcomes: ['Convertir la puissance optique entre dBm et mW.', 'Calculer les pertes de fibre, connecteurs, épissures et diviseurs sans double comptage.', 'Déterminer la puissance reçue et la marge de conception disponible.'],
        theory: [
          { title: 'Le dB est un rapport, le dBm un niveau', body: 'Pour une puissance optique, le rapport en décibels vaut 10 log₁₀(P₂/P₁). La perte d’insertion vaut 10 log₁₀(Pentrée/Psortie), donc une perte passive est normalement positive. Le dBm exprime une puissance absolue par rapport à 1 mW : 0 dBm = 1 mW ; +3 dBm ≈ 2 mW ; −10 dBm = 0,1 mW.' },
          { title: 'Construire le registre des pertes', body: 'Sur une portée uniforme, la perte fibre vaut αL. Ajouter chaque connecteur, épissure, diviseur et composant passif selon la longueur d’onde et les données du composant. La division idéale d’un diviseur se distingue de sa perte excédentaire. Éviter de compter deux fois la même interface.' },
          { title: 'Puissance reçue et marge', body: 'La puissance estimée au récepteur vaut puissance émise moins la somme des pertes. La marge disponible est la puissance reçue moins la sensibilité du récepteur, en utilisant les limites de l’équipement au débit et à la longueur d’onde concernés. Une marge positive ne remplace pas les règles de conception du réseau.' }
        ],
        formulas: [
          { expression: 'Perte (dB) = 10 log₁₀(Pentrée / Psortie)', variables: 'Les deux puissances doivent être dans la même unité linéaire.' },
          { expression: 'P(dBm) = 10 log₁₀(P(mW) / 1 mW)', variables: 'dBm : niveau absolu référencé à 1 mW ; dB : rapport entre deux puissances.' },
          { expression: 'Prx = Ptx − Σ pertes ; marge = Prx − sensibilité', variables: 'Ptx et Prx en dBm ; pertes, sensibilité et marge en dB/dBm selon le calcul.' }
        ],
        example: { title: 'Calculer un budget FTTH pédagogique', steps: ['Ptx = −2 dBm ; fibre 10 km à 0,25 dB/km : 2,50 dB.', 'Quatre connecteurs à 0,30 dB : 1,20 dB ; six épissures à 0,10 dB : 0,60 dB.', 'Diviseur idéal 1:8 : 10 log₁₀(8) ≈ 9,03 dB ; ajouter 1,5 dB excédentaire selon cette hypothèse.', 'Autres pertes : 0,5 dB ; total = 15,33 dB.'], result: 'Prx estimée = −17,33 dBm. Pour une sensibilité illustrative de −27 dBm, la marge est 9,67 dB. Utiliser les pertes réelles de la fiche du diviseur et vérifier qu’elles n’incluent pas déjà la division idéale.' },
        field: 'Construire une feuille de calcul avec nombre, valeur unitaire, longueur d’onde, source et tolérance pour chaque élément. Distinguer valeurs typiques et maximales. Réserver la marge conformément au cahier des charges et au budget optique de l’équipement.',
        pitfalls: ['Additionner des dBm comme s’il s’agissait de pertes en dB.', 'Soustraire deux fois la perte idéale du diviseur lorsque la fiche donne déjà la perte d’insertion totale.', 'Utiliser une perte catalogue typique comme limite d’acceptation garantie.'],
        quiz: [
          { q: 'Que représente le dBm ?', options: ['Un rapport entre deux niveaux', 'Une puissance absolue référencée à 1 mW', 'Une longueur de fibre'], answer: 1, why: 'Le dBm est un niveau absolu de puissance référencé à 1 milliwatt.' },
          { q: 'Quelle est la perte de division idéale d’un diviseur 1:8 ?', options: ['Environ 3 dB', 'Environ 9,03 dB', 'Environ 18 dB'], answer: 1, why: '10 log₁₀(8) donne environ 9,03 dB, avant la perte excédentaire réelle.' }
        ]
      },
      {
        id: 'dispersion', title: 'Dispersion chromatique, modale et PMD', category: 'Transmission', level: 'Ingénierie essentielle', minutes: 18,
        intro: 'La dispersion élargit les impulsions au cours de la propagation. Elle peut limiter le débit ou la distance même lorsque le niveau optique reçu reste suffisant.',
        outcomes: ['Distinguer dispersion chromatique, modale et dispersion du mode de polarisation.', 'Estimer l’élargissement chromatique avec D, Δλ et L.', 'Expliquer pourquoi les effets varient avec la fibre, la source et le débit.'],
        theory: [
          { title: 'Dispersion chromatique', body: 'Les différentes longueurs d’onde d’une source ne se propagent pas exactement au même délai. Le paramètre D s’exprime en ps/(nm·km). L’effet dépend de la largeur spectrale de la source et de la longueur du lien. Les fiches fibre précisent D(λ), souvent avec une zone de dispersion faible.' },
          { title: 'Dispersion modale', body: 'Dans une fibre multimode, différents modes peuvent suivre des trajets et des vitesses de groupe différents. L’écart de temps entre modes élargit les impulsions. Un profil à gradient d’indice réduit cet écart par rapport à un profil à saut d’indice, mais ne rend pas la dispersion nulle.' },
          { title: 'PMD et marge système', body: 'La dispersion du mode de polarisation provient notamment de la biréfringence et de perturbations le long de la fibre. Elle est généralement décrite statistiquement ; une grandeur courante est le coefficient PMD en ps/√km. L’analyse système doit intégrer transceiver, débit, codage, longueur d’onde et pénalités autorisées.' }
        ],
        formulas: [
          { expression: 'Δt ≈ |D| × Δλ × L', variables: 'D : ps/(nm·km) ; Δλ : largeur spectrale en nm ; L : km ; Δt : ps.' },
          { expression: 'Échelle PMD typique ∝ Dpmd × √L', variables: 'Dpmd en ps/√km ; approximation statistique, pas une prédiction exacte pour chaque liaison.' }
        ],
        example: { title: 'Estimer l’élargissement chromatique', steps: ['Supposer |D| = 17 ps/(nm·km), Δλ = 0,1 nm et L = 40 km.', 'Δt ≈ 17 × 0,1 × 40.', 'Comparer le résultat à la tolérance de dispersion de l’émetteur-récepteur.'], result: 'Δt ≈ 68 ps. Ce calcul simplifié ne remplace pas l’analyse de pénalité système, du chirp et du spectre réel de la source.' },
        field: 'Pour une liaison à haut débit, vérifier les limites de dispersion du transceiver, la fenêtre de longueur d’onde, la longueur et le type de fibre. Ne pas diagnostiquer une erreur BER par la seule puissance reçue.',
        pitfalls: ['Confondre atténuation de puissance et étalement temporel.', 'Appliquer un coefficient D à une longueur d’onde différente sans vérifier la courbe.', 'Traiter la PMD comme une constante déterministe identique sur toutes les fibres.'],
        quiz: [
          { q: 'Quelle grandeur intervient directement dans une estimation simple de dispersion chromatique ?', options: ['La largeur spectrale Δλ', 'Le nombre de connecteurs uniquement', 'La couleur de la gaine extérieure'], answer: 0, why: 'L’approximation Δt ≈ |D|ΔλL utilise la dispersion, la largeur spectrale et la longueur.' },
          { q: 'Quel effet est associé aux différences de délai entre modes dans une fibre multimode ?', options: ['Dispersion modale', 'Réflectance du connecteur', 'Perte de retour optique uniquement'], answer: 0, why: 'Les différents modes arrivent à des instants différents et élargissent l’impulsion.' }
        ]
      },
      {
        id: 'passives', title: 'Connecteurs, épissures et composants passifs', category: 'Composants', level: 'Ingénierie essentielle', minutes: 20,
        intro: 'Les interfaces sont des points sensibles de la liaison. Leur état, leur géométrie et leur méthode d’assemblage influencent la perte d’insertion et les réflexions.',
        outcomes: ['Différencier UPC et APC et reconnaître leurs usages.', 'Expliquer perte d’insertion, réflectance et ORL.', 'Appliquer une séquence inspection-nettoyage-inspection avant connexion.'],
        theory: [
          { title: 'Géométrie des connecteurs et faces terminales', body: 'Un connecteur UPC présente une face polie avec contact physique convexe. Un APC possède une face inclinée pour réduire la lumière réfléchie vers la source. Les interfaces UPC et APC ne doivent pas être accouplées entre elles. Une contamination microscopique ou une rayure peut dégrader la perte et provoquer des dommages.' },
          { title: 'Perte d’insertion, réflectance et ORL', body: 'La perte d’insertion quantifie la puissance perdue à travers un composant. La réflectance décrit la part réfléchie à une interface donnée. L’ORL caractérise la puissance totale renvoyée vers la source sur une liaison ou un composant, selon la méthode. Une valeur ORL plus positive en dB indique généralement moins de lumière retournée ; ne pas confondre ORL et réflectance.' },
          { title: 'Épissures par fusion', body: 'Une soudeuse aligne les fibres et fusionne leurs extrémités. La perte dépend de l’alignement, de la préparation, du clivage, du type de fibre et des paramètres de fusion. L’estimation de la soudeuse n’est pas une mesure indépendante de la perte réelle du lien. Protéger la soudure par un manchon et respecter le rayon de courbure.' }
        ],
        formulas: [
          { expression: 'Perte d’insertion = 10 log₁₀(Pentrée / Psortie)', variables: 'En dB ; déterminer la référence et la méthode de mesure.' },
          { expression: 'ORL = 10 log₁₀(Pincident / Pretourné)', variables: 'En dB ; une valeur plus élevée signifie une puissance retournée plus faible.' }
        ],
        example: { title: 'Diagnostiquer une interface instable', steps: ['Une liaison présente une perte variable après reconnexion.', 'Inspecter les deux faces avec un microscope adapté ; ne jamais regarder dans la fibre.', 'Nettoyer avec un outil compatible et inspecter à nouveau.', 'Reconnecter sans mélanger APC et UPC, puis refaire une mesure avec la même référence.'], result: 'Une mesure stable après nettoyage suggère une contamination. Consigner les résultats avant/après et remplacer tout connecteur endommagé.' },
        field: 'Appliquer la règle inspecter-nettoyer-réinspecter. Utiliser les capuchons anti-poussière, distinguer les types de polissage, éviter de toucher la face terminale et documenter les remplacements. Pour la fusion : nettoyer, cliver, aligner, souder et protéger selon la procédure du fabricant.',
        pitfalls: ['Accoupler un connecteur APC à un UPC.', 'Nettoyer sans inspection préalable ni contrôle après nettoyage.', 'Considérer l’estimation de perte de la soudeuse comme une mesure de réception.', 'Confondre réflectance d’un événement et ORL de la liaison entière.'],
        quiz: [
          { q: 'Peut-on accoupler directement une interface APC avec UPC ?', options: ['Oui, si les connecteurs s’emboîtent', 'Non, les géométries de faces diffèrent', 'Uniquement sur fibre multimode'], answer: 1, why: 'Les faces inclinées APC et polies UPC ne sont pas conçues pour être accouplées.' },
          { q: 'Que signifie généralement un ORL plus élevé en dB ?', options: ['Davantage de puissance réfléchie', 'Moins de puissance renvoyée vers la source', 'Plus de longueur de fibre'], answer: 1, why: 'L’ORL est un rapport incident/retourné : une valeur plus élevée indique moins de puissance retournée.' }
        ]
      },
      {
        id: 'pon', title: 'Architecture PON, ODN et diviseurs optiques', category: 'Réseaux d’accès', level: 'Ingénierie essentielle', minutes: 19,
        intro: 'Un réseau PON partage une infrastructure optique passive entre un terminal central et plusieurs abonnés. La topologie et le ratio de division déterminent une part importante du budget optique.',
        outcomes: ['Décrire les rôles OLT, ODN, ONU/ONT et feeder/distribution/drop.', 'Calculer la division idéale d’un diviseur 1:N.', 'Comparer topologies en étage et diviseur unique en tenant compte des pertes et de la maintenance.'],
        theory: [
          { title: 'Fonctions des éléments PON', body: 'L’OLT se trouve côté central et contrôle l’accès optique. L’ODN est le réseau passif comprenant fibres, connecteurs, épissures, répartiteurs et boîtiers. L’ONT/ONU termine la liaison chez l’abonné. Le feeder relie le central au point de distribution ; distribution et drop prolongent le chemin vers les locaux.' },
          { title: 'Diviseurs et pertes réelles', body: 'Un diviseur idéal partage la puissance également entre N sorties : la division minimale est 10 log₁₀(N). Le composant réel présente une perte excédentaire et une uniformité de sorties limitée. Les pertes garanties doivent être prises dans la fiche du composant au nombre de ports et à la longueur d’onde concernés.' },
          { title: 'Conception de la topologie', body: 'Un diviseur centralisé simplifie parfois l’accès et la gestion des ports, tandis que des divisions en cascade peuvent mieux s’adapter à la densité et au phasage. Chaque étage ajoute interfaces, points de panne et contraintes de budget. La conception prend en compte portée, ratio total, évolutivité, réparabilité, droits de passage et règles opérateur.' }
        ],
        formulas: [
          { expression: 'Perte idéale de division = 10 log₁₀(N)', variables: 'N : nombre de sorties ; perte en dB, sans excès ni connectique.' },
          { expression: 'Perte totale diviseur = valeur d’insertion fabricant', variables: 'Ne pas additionner encore la division idéale si la valeur fabricant l’inclut déjà.' }
        ],
        example: { title: 'Comparer deux niveaux de division', steps: ['Pour 1:4 : 10 log₁₀(4) ≈ 6,02 dB.', 'Pour 1:16 : 10 log₁₀(16) ≈ 12,04 dB.', 'Une architecture en cascade 1:4 puis 1:4 a une division idéale combinée d’environ 12,04 dB.'], result: 'La cascade n’élimine pas la perte de division ; elle ajoute aussi des interfaces et des pertes excédentaires réelles. Utiliser les limites d’insertion du composant retenu.' },
        field: 'Dessiner le chemin depuis le port OLT jusqu’à l’ONT avec chaque diviseur, port, connecteur et épissure identifié. Vérifier le ratio total, l’affectation des sorties, l’étiquetage et la possibilité d’isoler un abonné sans perturber les autres.',
        pitfalls: ['Ne compter que le premier diviseur et oublier les étages suivants.', 'Traiter la perte idéale comme la perte réelle garantie.', 'Confondre un ratio de ports avec un niveau de puissance en dBm.', 'Oublier l’impact opérationnel d’un boîtier ou d’un point de division inaccessible.'],
        quiz: [
          { q: 'Quelle est la perte de division idéale approximative d’un 1:16 ?', options: ['6,02 dB', '12,04 dB', '16 dB'], answer: 1, why: '10 log₁₀(16) ≈ 12,04 dB.' },
          { q: 'Que comprend l’ODN ?', options: ['Uniquement l’OLT', 'L’infrastructure passive entre l’OLT et l’ONT', 'Le serveur d’authentification uniquement'], answer: 1, why: 'L’ODN regroupe fibres, épissures, connecteurs, diviseurs et éléments passifs du chemin.' }
        ]
      },
      {
        id: 'measurement', title: 'Mesures optiques, OLTS et puissance reçue', category: 'Mesures', level: 'Ingénierie terrain', minutes: 20,
        intro: 'La réception d’une liaison doit s’appuyer sur une méthode de référence définie. Le mesureur de puissance, la source et l’OLTS répondent à des questions différentes de celles de l’OTDR.',
        outcomes: ['Distinguer mesure de puissance et mesure de perte d’insertion.', 'Expliquer les méthodes de référence et l’importance des cordons de test.', 'Préparer un protocole de réception reproductible avec longueur d’onde et sens de mesure.'],
        theory: [
          { title: 'Puissance absolue et perte de liaison', body: 'Un mesureur lit un niveau optique absolu en dBm. Pour mesurer la perte d’insertion, une source stable et un mesureur comparent le niveau reçu à une référence configurée selon une méthode définie (par exemple une, deux ou trois références cordon selon la norme/procédure). Le résultat dépend fortement des cordons, adaptateurs et de la propreté des faces.' },
          { title: 'Longueur d’onde et sens', body: 'La perte de fibre et de composants dépend de la longueur d’onde. Tester à la ou aux longueurs d’onde prescrites et dans les directions requises par le cahier des charges. Un niveau reçu sur le réseau en service ne prouve pas à lui seul que la perte d’insertion est conforme.' },
          { title: 'Traçabilité et incertitude', body: 'Une mesure défendable exige l’identification de la liaison, instrument, date, opérateur, longueur d’onde, méthode de référence, cordons, sens, état de calibration et résultats bruts. Les incertitudes et la répétabilité doivent être considérées lorsque le résultat est proche de la limite.' }
        ],
        formulas: [
          { expression: 'Perte mesurée (dB) = niveau de référence (dBm) − niveau reçu (dBm)', variables: 'Même longueur d’onde et même configuration de référence.' },
          { expression: 'P(mW) = 10^(P(dBm)/10)', variables: 'Conversion d’un niveau dBm en puissance mW.' }
        ],
        example: { title: 'Interpréter un essai de perte', steps: ['Le niveau de référence est établi à −2,00 dBm avec la méthode prescrite.', 'La puissance reçue après insertion du lien est −4,35 dBm.', 'La perte mesurée vaut −2,00 − (−4,35).'], result: 'Perte = 2,35 dB. Comparer cette valeur à la limite approuvée pour le circuit, la longueur d’onde et la méthode de référence utilisés.' },
        field: 'Avant la mesure : inspecter les faces, stabiliser et vérifier la source, régler la longueur d’onde, établir la référence, ne pas débrancher les cordons de référence sans recommencer la méthode si la procédure l’exige, puis sauvegarder les résultats.',
        pitfalls: ['Confondre puissance reçue en dBm et perte d’insertion en dB.', 'Changer la référence ou un cordon sans le noter.', 'Comparer une mesure à une limite définie pour une autre longueur d’onde ou méthode.', 'Oublier les fichiers natifs ou les informations de calibration.'],
        quiz: [
          { q: 'Quel équipement mesure directement la perte d’insertion de bout en bout ?', options: ['Source optique et mesureur / OLTS', 'Table OTDR seule', 'Inspection visuelle seule'], answer: 0, why: 'L’OLTS compare le lien à une référence selon une méthode de test définie.' },
          { q: 'Pourquoi la méthode de référence doit-elle être documentée ?', options: ['Elle influence le résultat de perte mesuré', 'Elle change la couleur de la fibre', 'Elle détermine le numéro de série du câble'], answer: 0, why: 'Le nombre de cordons et la référence configurée influencent les interfaces incluses dans la mesure.' }
        ]
      },
      {
        id: 'otdr', title: 'OTDR : traces, événements et zones mortes', category: 'Mesures', level: 'Ingénierie terrain', minutes: 24,
        intro: 'L’OTDR injecte une impulsion et observe la lumière rétrodiffusée et réfléchie. Il aide à localiser les événements, mais ne remplace pas le test de perte d’insertion de bout en bout.',
        outcomes: ['Expliquer l’estimation de distance à partir du temps aller-retour.', 'Interpréter événements réfléchissants et non réfléchissants.', 'Choisir largeur d’impulsion et fibres de lancement/réception en fonction du lien.'],
        theory: [
          { title: 'Principe et distance', body: 'L’OTDR mesure la lumière retournée en fonction du temps après l’émission. Comme le trajet est aller-retour, la distance estimée vaut d = c·t/(2ng), où ng est l’indice de groupe configuré. Une erreur d’indice ou de longueur d’onde fausse l’échelle de distance.' },
          { title: 'Événements et zones mortes', body: 'Un connecteur peut créer une réflexion Fresnel et une perte ; une épissure crée souvent un événement non réfléchissant. La zone morte événementielle suit une forte réflexion ; la zone morte d’atténuation décrit la distance avant que la trace revienne à la mesure de perte de fond. Les définitions et résultats dépendent de l’instrument.' },
          { title: 'Largeur d’impulsion et fibres de lancement', body: 'Une impulsion courte améliore la résolution spatiale mais réduit souvent la dynamique. Une impulsion longue augmente l’énergie et la portée, mais élargit les événements et les zones mortes. Une fibre de lancement et, lorsque requis, une fibre de réception permettent de caractériser les connecteurs d’extrémité. Tester depuis l’autre sens peut révéler des différences de mesure d’événement.' }
        ],
        formulas: [
          { expression: 'd = c × t / (2 × ng)', variables: 'd en m ; c ≈ 3×10⁸ m/s ; t en s aller-retour ; ng sans dimension.' },
          { expression: 'Perte d’événement ≠ perte d’insertion de bout en bout', variables: 'La perte OTDR localise des contributions ; OLTS/source-mesureur évalue la liaison complète.' }
        ],
        example: { title: 'Localiser un événement OTDR', steps: ['Une réflexion apparaît après un délai aller-retour t = 100 µs.', 'Supposer ng = 1,468 et c = 3×10⁸ m/s.', 'd = 3×10⁸ × 100×10⁻⁶ / (2×1,468).'], result: 'Distance ≈ 10,22 km. Le résultat est une estimation dépendant de ng, des paramètres et de l’identification correcte de l’événement.' },
        field: 'Sélectionner la plage et l’impulsion selon la longueur et la résolution demandée. Vérifier l’indice, la longueur d’onde, le lancement, les connecteurs, la saturation et l’orientation. Sauvegarder trace native, table d’événements et paramètres instrumentaux.',
        pitfalls: ['Utiliser d = ct sans diviser par deux.', 'Prendre un gain apparent (gainer) pour un amplificateur réel.', 'Ignorer les fantômes et réflexions multiples.', 'Déduire la perte totale de la seule somme de la table d’événements OTDR.'],
        quiz: [
          { q: 'Pourquoi le calcul de distance OTDR contient-il le facteur 2 ?', options: ['L’impulsion fait un aller-retour', 'Le cœur possède deux couches', 'La longueur d’onde est doublée'], answer: 0, why: 'L’OTDR mesure le délai aller-retour entre l’émission et le retour de lumière.' },
          { q: 'Que permet une fibre de lancement ?', options: ['Caractériser le connecteur proche de l’OTDR', 'Augmenter la puissance de l’OLT', 'Supprimer toute dispersion'], answer: 0, why: 'Elle éloigne le connecteur proche de la zone morte et permet de mesurer son événement.' }
        ]
      },
      {
        id: 'troubleshooting', title: 'Diagnostic de pannes et réception de chantier', category: 'Exploitation', level: 'Ingénierie terrain', minutes: 22,
        intro: 'Un diagnostic efficace part de symptômes vérifiés, choisit l’instrument adapté et conserve les preuves. La recherche de panne et l’acceptation d’une liaison sont deux tâches liées, mais distinctes.',
        outcomes: ['Suivre une séquence répétable pour isoler une faible puissance ou une perte excessive.', 'Associer les signatures probables aux outils d’inspection et de mesure adaptés.', 'Produire un dossier de test de fin de travaux traçable.'],
        theory: [
          { title: 'Commencer par les causes simples et probables', body: 'Confirmer l’état du service, la longueur d’onde, le port, la compatibilité du transceiver et le réglage du mesureur. Inspecter, nettoyer puis réinspecter les connexions accessibles. Vérifier le brassage, la polarité et les cordons de référence. Une contamination peut produire perte et réflexion ; une courbure serrée peut produire une atténuation dépendante de la longueur d’onde ; une mauvaise épissure peut être non réfléchissante.' },
          { title: 'Choisir l’instrument selon la question', body: 'Utiliser une source et un mesureur/OLTS pour mesurer la perte de bout en bout. Utiliser un OTDR pour localiser les événements et caractériser le parcours. Un localisateur visuel convient seulement aux contrôles de continuité adaptés et exige des précautions de sécurité. Corréler puissance, traces OTDR, inspection physique et plans.' },
          { title: 'Réception et éléments de preuve', body: 'Définir les critères d’acceptation avant le test : identifiants de liaison, longueurs d’onde, méthode de référence, perte maximale, ORL si requis, directions, incertitude et fichiers attendus. Conserver les données natives, calibration, identifiants fibre/port, tables d’événements, corrections et résultats de retest.' }
        ],
        formulas: [
          { expression: 'Marge mesurée = Prx mesurée − sensibilité récepteur', variables: 'Utiliser les limites réelles de l’équipement à la bonne longueur d’onde et dans le bon sens.' },
          { expression: 'Écart au seuil = perte mesurée − limite d’acceptation', variables: 'Un écart positif signifie que la perte mesurée dépasse la limite.' }
        ],
        example: { title: 'Analyser une alarme de puissance reçue faible', steps: ['Vérifier l’interface optique OLT/ONT et la longueur d’onde du mesureur.', 'Mesurer la puissance et appliquer inspection-nettoyage-inspection aux cordons accessibles.', 'Si la perte bout en bout reste élevée, effectuer une mesure OTDR depuis les deux côtés lorsque possible, avec fibres de lancement et de réception.', 'Comparer les positions d’événements aux boîtiers et plans ; corriger puis retester.'], result: 'Clore l’incident seulement après rétablissement du service et réussite des essais requis. Joindre les mesures avant/après et les fichiers OTDR natifs au ticket.' },
        field: 'Séquence : sécurité → identification circuit/longueur d’onde → vérification référence → inspection/nettoyage → mesure de perte de bout en bout → localisation OTDR si nécessaire → réparation → retest → mise à jour des plans de récolement.',
        pitfalls: ['Regarder dans une fibre pour vérifier la présence de lumière.', 'Assimiler la perte d’événement OTDR à la perte d’insertion totale.', 'Remplacer un diviseur avant d’avoir vérifié le montage de mesure.', 'Clore un incident sans conserver les fichiers bruts et la description de la réparation.'],
        quiz: [
          { q: 'Quel essai mesure directement la perte d’insertion d’une liaison installée ?', options: ['Source et mesureur / OLTS', 'Table d’événements OTDR seule', 'Inspection visuelle seule'], answer: 0, why: 'L’OLTS mesure l’atténuation de bout en bout avec la méthode de référence prescrite.' },
          { q: 'Comment vérifier qu’une fibre peut contenir de la puissance optique avant inspection ?', options: ['Regarder brièvement dans le connecteur', 'Utiliser un détecteur optique adapté et la procédure de sécurité', 'Toucher la face terminale'], answer: 1, why: 'Ne jamais regarder dans une fibre ; utiliser un détecteur approprié et les consignes de sécurité laser.' }
        ]
      }
    ]
  },
  ar: {
    eyebrow: 'أكاديمية الهندسة · أساسيات جاهزة للعمل الميداني',
    subtitle: 'دروس تقنية بأهداف تعليمية وشرح هندسي ومعادلات وأمثلة محلولة وتطبيقات ميدانية.',
    search: 'ابحث في الدروس', progress: 'تقدم المسار التعليمي', done: 'مكتملة',
    outcomes: 'مخرجات التعلم', theory: 'النظرية الهندسية', formulas: 'المعادلات والوحدات',
    example: 'مثال تطبيقي محلول', field: 'التطبيق الميداني', pitfalls: 'أخطاء هندسية شائعة',
    assessment: 'تقييم الدرس', check: 'تحقق من الإجابات', passed: 'صحيح —', retry: 'راجع التفسير ثم حاول مرة أخرى.',
    finish: 'إكمال الدرس', minutes: 'دقيقة', topics: 'موضوعات', noResults: 'لا توجد دروس مطابقة.',
    note: 'هذه تقديرات تعليمية فقط. يجب أخذ حدود القبول وميزانيات القدرة وإجراءات العمل الفعلية من مواصفات المشروع ونشرات الأجهزة والمعايير السارية.',
    referencesTitle: 'المعايير والمراجع الفنية',
    references: [
      { label: 'ITU-T G.652 (08/2024)', url: 'https://www.itu.int/rec/T-REC-G.652-202408-I/en', purpose: 'خصائص الألياف والكابلات الضوئية أحادية النمط.' },
      { label: 'ITU-T G.657 (08/2024)', url: 'https://www.itu.int/rec/T-REC-G.657-202408-I/en', purpose: 'الألياف أحادية النمط المقاومة لفقد الانحناء.' },
      { label: 'ITU-T G.9807.1 · XGS-PON (التعديل 1، 05/2025)', url: 'https://www.itu.int/ITU-T/recommendations/rec.aspx?lang=en&rec=16365', purpose: 'شبكة ضوئية سلبية متناظرة بسرعة 10 غيغابت.' },
      { label: 'IEC 61280-4-2:2024', url: 'https://webstore.iec.ch/en/publication/77134', purpose: 'قياس التوهين وORL في تمديدات الألياف أحادية النمط.' }
    ],
    lessons: [
      {
        id: 'guiding', title: 'توجيه الضوء والانكسار والفتحة العددية', category: 'أساسيات الألياف', level: 'تأسيسي', minutes: 18,
        intro: 'الليف البصري موجّه موجي عازل؛ إذ يحصر توزيع معامل الانكسار بعض الحقول الضوئية داخل القلب. يمثل الانعكاس الكلي الداخلي نموذجاً هندسياً مفيداً، لكنه لا يصف وحده الانتشار في الليف أحادي النمط.',
        outcomes: ['تطبيق قانون سنيل مع قياس الزوايا من العمود على السطح.', 'حساب الزاوية الحرجة والفتحة العددية المثالية لليف ذي القفزة في معامل الانكسار.', 'تفسير كون الليف أحادي النمط موجهاً موجياً وليس مجرد شعاع يرتد داخل الزجاج.'],
        theory: [
          { title: 'معامل الانكسار والانكسار', body: 'معامل الانكسار n = c/v؛ حيث c سرعة الضوء في الفراغ وv سرعة الطور في المادة. عند الحد الفاصل: n₁ sin θ₁ = n₂ sin θ₂. تقاس الزوايا من العمود على السطح الفاصل، وليس من السطح نفسه. في الليف التقليدي ذي القفزة يكون معامل انكسار القلب n₁ أعلى قليلاً من معامل انكسار الكسوة n₂.' },
          { title: 'الزاوية الحرجة والانعكاس الكلي الداخلي', body: 'توجد زاوية حرجة عندما ينتقل الضوء من وسط ذي معامل انكسار أعلى إلى وسط أقل. عند الزاوية الحرجة يسير الشعاع المنكسر بمحاذاة الحد الفاصل؛ وفوقها يحدث الانعكاس الكلي الداخلي. وتحسب داخل الوسط الأعلى معاملًا من العمود: θc = asin(n₂/n₁)، بشرط n₁ > n₂. ومع ذلك لا يعني هذا أن كل ضوء مطلق داخل الليف سيصبح نمطاً موجهاً.' },
          { title: 'الفتحة العددية ونموذج الموجّه', body: 'لليف مثالي ذي قفزة في الهواء: NA = √(n₁² − n₂²)، وهي تقريب هندسي لمخروط القبول. يوصف الليف أحادي النمط بالأنماط الكهرومغناطيسية التي يستطيع دعمها. يفيد رسم الأشعة في الفهم الأولي لكنه ليس النموذج الفيزيائي الكامل. يجب اعتماد بيانات الليف وطريقة القياس المحددتين من المصنع.' }
        ],
        formulas: [
          { expression: 'n = c / v', variables: 'n معامل بلا وحدة؛ c بوحدة m/s في الفراغ؛ v سرعة الطور في المادة بوحدة m/s.' },
          { expression: 'θc = asin(n₂ / n₁) حيث n₁ > n₂', variables: 'تقاس الزاوية الحرجة θc داخل الوسط ذي معامل الانكسار الأعلى انطلاقاً من العمود.' },
          { expression: 'NA = √(n₁² − n₂²) (في الهواء، ليف مثالي)', variables: 'الفتحة العددية بلا وحدة؛ استخدم بيانات الشركة المصنعة للألياف الحقيقية.' }
        ],
        example: { title: 'تقدير معلمات القبول', steps: ['افترض n₁ = 1.4682 وn₂ = 1.4628 عند الطول الموجي المطلوب.', 'احسب NA = √(1.4682² − 1.4628²).', 'احسب θc = asin(1.4628 / 1.4682).'], result: 'تكون NA ≈ 0.126 وθc ≈ 85.1°. هذه قيم توضيحية وليست مواصفة موحدة لجميع الألياف.' },
        field: 'ارجع إلى نشرة الليف ونطاق الطول الموجي المعتمد. لا تستنتج توافق الموصلات أو شروط إطلاق الضوء من الفتحة العددية وحدها. في الألياف أحادية النمط راجع أيضاً قطر المجال النمطي وطريقة الاختبار المحددة.',
        pitfalls: ['قياس زاوية السقوط من سطح الحد الفاصل بدلاً من العمود عليه.', 'تطبيق معادلة الزاوية الحرجة عند الانتقال من معامل أقل إلى معامل أعلى.', 'شرح الانتشار أحادي النمط بالكامل على أنه شعاع يرتد مراراً عن حد القلب والكسوة.'],
        quiz: [
          { q: 'متى يمكن أن يحدث الانعكاس الكلي الداخلي عند حد القلب والكسوة؟', options: ['من معامل أقل إلى أعلى عند أي زاوية', 'من معامل أعلى إلى أقل وبزاوية أكبر من الحرجة', 'فقط عندما يتساوى المعاملان'], answer: 1, why: 'يجب أن يكون الوسط الساقط أعلى معامل انكسار وأن تتجاوز زاوية السقوط الزاوية الحرجة.' },
          { q: 'من أي اتجاه تقاس الزوايا في قانون سنيل؟', options: ['من سطح الحد الفاصل', 'من العمود على الحد الفاصل', 'دائماً من محور الليف'], answer: 1, why: 'الاتفاقية القياسية تقيس زوايا السقوط والانكسار من العمود على السطح.' }
        ]
      },
      {
        id: 'construction', title: 'تركيب الليف وأنماط الإرسال', category: 'أساسيات الألياف', level: 'تأسيسي', minutes: 16,
        intro: 'يتكون كابل الألياف من أكثر من الزجاج. ويساعد فهم القلب والكسوة والطلاءات وبنية الكابل على تجنب التلف أثناء التركيب واختيار نوع الليف الصحيح.',
        outcomes: ['تمييز الطبقات البصرية والميكانيكية في الكابل.', 'التمييز بين أحادي النمط ومتعدد الأنماط، وبين القفزة والتدرج في معامل الانكسار.', 'ربط حساسية الانحناء وفئة الليف ببيئة التركيب.'],
        theory: [
          { title: 'من الزجاج إلى الكابل', body: 'يحمل القلب المجال الضوئي الموجّه، والكسوة ذات معامل الانكسار الأقل تشكل جزءاً من الموجّه. تحمي الطلاءات البوليمرية الأولية والثانوية الزجاج من الرطوبة والاحتكاك والانحناءات الدقيقة، لكنها ليست الكسوة البصرية. أما الأنابيب وعناصر التقوية ومواد منع الماء والغلاف الخارجي فتؤمن الحماية الميكانيكية ومقاومة الشد.' },
          { title: 'أحادي النمط ومتعدد الأنماط', body: 'يدعم الليف أحادي النمط نمطاً مكانياً واحداً ضمن مجال التشغيل المحدد، ويستخدم في شبكات النفاذ والنقل. أما متعدد الأنماط فيدعم عدة أنماط؛ ويؤدي اختلاف زمن وصولها إلى تحديد أداء عرض النطاق مقابل المسافة. أقطار القلب الشائعة في متعدد الأنماط 50 و62.5 ميكرومتر، والكسوة الاسمية 125 ميكرومتراً. تحقق دائماً من تعليمات الكابل ونشرته.' },
          { title: 'توزيع معامل الانكسار والانحناء', body: 'يتغير معامل الانكسار بشكل مفاجئ في ليف القفزة، بينما ينخفض تدريجياً باتجاه الكسوة في ليف التدرج متعدد الأنماط لتقليل التشتت النمطي. قد تحول الانحناءات الكبيرة أو الدقيقة القدرة إلى أنماط مفقودة. تحدد ITU‑T G.657 فئات من الألياف أحادية النمط الأقل حساسية للانحناء، لكنها لا تلغي حدود أنصاف أقطار الانحناء.' }
        ],
        formulas: [
          { expression: 'فقد الليف = α × L', variables: 'α التوهين بوحدة dB/km؛ وL الطول بالكيلومتر؛ والنتيجة dB.' },
          { expression: 'شد السحب ≤ حد الشركة المصنعة', variables: 'قيد ميكانيكي، وليس معادلة بصرية. اتبع نشرة الكابل وطريقة التركيب.' }
        ],
        example: { title: 'اختيار عائلة الليف المناسبة', steps: ['يربط مسار داخل مبنى بين غرفتين للمعدات لمسافة عدة مئات من الأمتار.', 'يشترط التصميم وحدات إرسال واستقبال متعددة الأنماط وكابلاً من فئة OM4.', 'يشترط مسار تغذية FTTH خارجياً أليافاً أحادية النمط.'], result: 'استخدم فئة الليف ونوع الوحدات الضوئية اللذين يحددهما التصميم. كون الموصلين قابلين للتركيب ميكانيكياً لا يثبت التوافق البصري.' },
        field: 'قبل سحب الكابل، تحقق من نوعه ومساره وشد السحب ونصف قطر الانحناء والحماية من السحق وتصنيف مقاومة الحريق والانتقال بين الداخل والخارج. سجل تسمية الليف الكاملة لا عبارة «كابل ضوئي» فقط.',
        pitfalls: ['اعتبار الطلاء البوليمري هو الكسوة البصرية.', 'خلط واجهات أحادية ومتعددة الأنماط لأن أشكال الموصلات متشابهة.', 'افتراض أن الليف المقاوم للانحناء يمكن ثنيه بلا حد.'],
        quiz: [
          { q: 'ما الدور البصري الأساسي للكسوة؟', options: ['تكوين حد ذي معامل انكسار أقل حول القلب', 'توفير عنصر الشد للكابل', 'استبدال الغلاف الخارجي'], answer: 0, why: 'انخفاض معامل انكسار الكسوة جزء أساسي من بنية الموجّه البصري.' },
          { q: 'لماذا يقلل الليف متعدد الأنماط متدرج المعامل التشتت النمطي؟', options: ['لأنه يلغي جميع الانعكاسات', 'لأنه يعوض جزئياً المسارات الأطول باختلاف سرعة الانتشار', 'لأنه يمنع جميع الأنماط عدا نمط واحد'], answer: 1, why: 'يغير التدرج سرعة الانتشار عبر القلب فيحد من اختلاف أزمنة وصول الأنماط.' }
        ]
      },
      {
        id: 'power', title: 'التوهين و dB و dBm وميزانية القدرة', category: 'القدرة الضوئية', level: 'هندسي أساسي', minutes: 22,
        intro: 'ميزانية الوصلة هي حساب لمستويات القدرة الضوئية. يجب فصل وحدات النسبة dB عن القدرة المطلقة dBm، وإظهار كل عنصر من عناصر الفقد بصورة مستقلة.',
        outcomes: ['تحويل القدرة الضوئية بين dBm وmW.', 'حساب فقد الليف والموصلات واللحامات والمقسم دون تكرار الحساب.', 'تحديد قدرة الاستقبال وهامش التصميم المتاح.'],
        theory: [
          { title: 'dB نسبة وdBm مستوى مطلق', body: 'نسبة القدرة بالديسيبل تساوي 10 log₁₀(P₂/P₁). وفقد الإدخال يساوي 10 log₁₀(Pin/Pout)، لذا يكون الفقد السلبي موجباً عادة. أما dBm فيقيس قدرة مطلقة نسبةً إلى 1 mW: ‏0 dBm = 1 mW، و+3 dBm ≈ 2 mW، و−10 dBm = 0.1 mW.' },
          { title: 'إنشاء سجل واضح للفواقد', body: 'في مقطع ليف متجانس يكون فقد الليف αL. أضف فقد كل موصل ولحام ومقسم ومكوّن سلبي من القيم المناسبة للطول الموجي والمكوّن. يجب فصل فقد التقسيم المثالي عن الفقد الزائد للمقسم. تجنب احتساب الواجهة نفسها مرتين.' },
          { title: 'قدرة الاستقبال وهامش الوصلة', body: 'قدرة الاستقبال المقدرة تساوي قدرة الإرسال مطروحاً منها مجموع الفواقد. والهامش المتاح يساوي قدرة الاستقبال ناقص حساسية المستقبل، مع استخدام حدود الجهاز الفعلية عند معدل البيانات والطول الموجي المحددين. لا يغني الهامش الموجب عن قواعد التصميم المعتمدة.' }
        ],
        formulas: [
          { expression: 'الفقد (dB) = 10 log₁₀(Pin / Pout)', variables: 'يجب التعبير عن القدرتين بالوحدة الخطية نفسها.' },
          { expression: 'P(dBm) = 10 log₁₀(P(mW) / 1 mW)', variables: 'dBm مستوى مطلق مرجعه 1 mW؛ أما dB فهي نسبة بين قدرتين.' },
          { expression: 'Prx = Ptx − مجموع الفواقد؛ الهامش = Prx − الحساسية', variables: 'Ptx وPrx بوحدة dBm؛ وتعبّر الفواقد والهامش بالديسيبل.' }
        ],
        example: { title: 'حساب ميزانية FTTH تعليمية', steps: ['قدرة الإرسال −2 dBm؛ ليف بطول 10 km وتوهين 0.25 dB/km: الفقد 2.50 dB.', 'أربعة موصلات × 0.30 dB: الفقد 1.20 dB؛ وستة لحامات × 0.10 dB: الفقد 0.60 dB.', 'مقسم مثالي 1:8: ‏10 log₁₀(8) ≈ 9.03 dB؛ أضف 1.5 dB للفقد الزائد وفق هذا الافتراض.', 'فواقد أخرى 0.5 dB؛ المجموع 15.33 dB.'], result: 'قدرة الاستقبال المقدرة −17.33 dBm. عند افتراض حساسية −27 dBm يكون الهامش 9.67 dB. استخدم فقد الإدخال الحقيقي للمقسم وتحقق مما إذا كانت النشرة تتضمن فقد التقسيم بالفعل.' },
        field: 'أنشئ جدولاً يضم العدد والقيمة الفردية والطول الموجي والمصدر وسماحية كل عنصر. افصل بين القيم النموذجية والقصوى. خصص هامش التصميم وفق مواصفات المشروع وميزانية الأجهزة.',
        pitfalls: ['جمع قيم dBm كما لو كانت فواقد dB.', 'طرح فقد التقسيم المثالي مرتين عندما تعطي نشرة المقسم فقد الإدخال الكلي.', 'اعتبار القيمة النموذجية في النشرة حداً مضموناً للقبول.'],
        quiz: [
          { q: 'ماذا تمثل وحدة dBm؟', options: ['نسبة بين مستويين', 'قدرة مطلقة مرجعها 1 mW', 'طول الليف'], answer: 1, why: 'dBm هي وحدة مستوى قدرة مطلق مرجعه ملي واط واحد.' },
          { q: 'ما فقد التقسيم المثالي التقريبي لمقسم 1:8؟', options: ['3 dB تقريباً', '9.03 dB تقريباً', '18 dB تقريباً'], answer: 1, why: 'حساب 10 log₁₀(8) يعطي نحو 9.03 dB قبل إضافة الفقد الزائد الفعلي.' }
        ]
      },
      {
        id: 'dispersion', title: 'التشتت اللوني والنمطي وتشتت الاستقطاب PMD', category: 'الإرسال', level: 'هندسي أساسي', minutes: 18,
        intro: 'يوسع التشتت النبضات الضوئية أثناء انتقالها. وقد يحد من معدل البيانات أو طول المسار حتى عندما تكون القدرة الضوئية المستقبلة كافية.',
        outcomes: ['التمييز بين التشتت اللوني والنمطي وتشتت نمط الاستقطاب.', 'تقدير التوسع الزمني اللوني باستخدام D وΔλ وL.', 'شرح اختلاف الأثر حسب الليف والمصدر ومعدل البيانات.'],
        theory: [
          { title: 'التشتت اللوني', body: 'لا تنتقل الأطوال الموجية المختلفة في المصدر بزمن متطابق تماماً. يعبر عن معامل التشتت D بوحدة ps/(nm·km). ويتوقف الأثر على عرض طيف المصدر وطول الوصلة. تحدد نشرات الألياف D(λ) مقابل الطول الموجي، وغالباً منطقة ذات تشتت منخفض.' },
          { title: 'التشتت النمطي', body: 'في الألياف متعددة الأنماط تسلك الأنماط المختلفة مسارات وسرعات مجموعة مختلفة. يؤدي فرق زمن الوصول إلى توسيع النبضة. يقلل معامل الانكسار المتدرج هذا الفرق مقارنة بليف القفزة، لكنه لا يجعل التشتت صفراً.' },
          { title: 'PMD وهامش النظام', body: 'ينشأ تشتت نمط الاستقطاب عن الازدواجية الانكسارية واضطرابات الليف على امتداده. ويوصف إحصائياً غالباً؛ ومن معاييره معامل PMD بوحدة ps/√km. يجب أن يأخذ تحليل النظام بالاعتبار وحدة الإرسال والاستقبال ومعدل البيانات والترميز والطول الموجي والعقوبات المسموحة.' }
        ],
        formulas: [
          { expression: 'Δt ≈ |D| × Δλ × L', variables: 'D بوحدة ps/(nm·km)؛ وΔλ بوحدة nm؛ وL بالكيلومتر؛ وΔt بوحدة ps.' },
          { expression: 'مقياس PMD تقريبي ∝ Dpmd × √L', variables: 'Dpmd بوحدة ps/√km؛ وهو تقريب إحصائي لا تنبؤ دقيق لكل وصلة.' }
        ],
        example: { title: 'تقدير التوسع الزمني اللوني', steps: ['افترض |D| = 17 ps/(nm·km)، وΔλ = 0.1 nm، وL = 40 km.', 'احسب Δt ≈ 17 × 0.1 × 40.', 'قارن الناتج بحدود تحمل التشتت في وحدة الإرسال والاستقبال.'], result: 'Δt ≈ 68 ps. هذا حساب مبسط ولا يغني عن تحليل عقوبة النظام والـchirp والطيف الحقيقي للمصدر.' },
        field: 'في الوصلات عالية السرعة، تحقق من حدود التشتت في وحدة الإرسال والاستقبال ونافذة الطول الموجي وطول الليف ونوعه. لا تشخص أخطاء BER من قدرة الاستقبال وحدها.',
        pitfalls: ['الخلط بين توهين القدرة واتساع النبضة زمنياً.', 'استخدام معامل D عند طول موجي مختلف دون مراجعة المنحنى.', 'اعتبار PMD قيمة حتمية ثابتة لجميع الألياف.'],
        quiz: [
          { q: 'ما الكمية التي تدخل مباشرة في تقدير مبسط للتشتت اللوني؟', options: ['عرض الطيف Δλ', 'عدد الموصلات فقط', 'لون الغلاف الخارجي'], answer: 0, why: 'العلاقة Δt ≈ |D|ΔλL تستخدم معامل التشتت وعرض الطيف وطول الليف.' },
          { q: 'ما الأثر الناتج عن اختلاف أزمنة انتقال الأنماط في الليف متعدد الأنماط؟', options: ['التشتت النمطي', 'انعكاسية الموصل', 'فقد العودة فقط'], answer: 0, why: 'تصل الأنماط في أوقات مختلفة فتتسع النبضة الضوئية.' }
        ]
      },
      {
        id: 'passives', title: 'الموصلات واللحامات والمكونات السلبية', category: 'المكونات', level: 'هندسي أساسي', minutes: 20,
        intro: 'تعد نقاط الربط من أكثر أجزاء المسار حساسية. تؤثر حالة الوجه النهائي وهندسته وطريقة الوصل في فقد الإدخال والانعكاسات.',
        outcomes: ['التمييز بين UPC وAPC وفهم استخدام كل منهما.', 'شرح فقد الإدخال والانعكاسية وفقد العودة البصري ORL.', 'تطبيق تسلسل الفحص والتنظيف وإعادة الفحص قبل التوصيل.'],
        theory: [
          { title: 'هندسة الموصلات والوجوه النهائية', body: 'يمتلك UPC وجهاً مصقولاً محدباً للتلامس الفيزيائي، بينما يمتلك APC وجهاً مائلاً يقلل الضوء المنعكس نحو المصدر. لا ينبغي وصل APC مباشرة مع UPC. قد يؤدي التلوث المجهري أو الخدش إلى زيادة الفقد والانعكاس أو إتلاف الطرف المقابل.' },
          { title: 'فقد الإدخال والانعكاسية وORL', body: 'يقيس فقد الإدخال القدرة التي تضيع عند عبور مكوّن. وتصف الانعكاسية الجزء المنعكس من واجهة معينة. أما ORL فيصف القدرة الكلية العائدة إلى المصدر على امتداد وصلة أو مكوّن وفق طريقة القياس. تشير قيمة ORL الأعلى موجباً بالديسيبل عادة إلى ضوء مرتد أقل؛ ولا تخلط بين ORL وانعكاسية حدث منفرد.' },
          { title: 'اللحام بالاندماج', body: 'تحاذي آلة اللحام الليفين ثم تدمج طرفيهما. يعتمد الفقد على المحاذاة والتحضير والقطع ونوع الليف وإعدادات الآلة. تقدير الآلة ليس قياساً مستقلاً لفقد الوصلة الحقيقي. يجب حماية اللحام بغطاء مناسب واحترام نصف قطر الانحناء.' }
        ],
        formulas: [
          { expression: 'فقد الإدخال = 10 log₁₀(Pin / Pout)', variables: 'بوحدة dB؛ يجب تحديد المرجع وطريقة القياس.' },
          { expression: 'ORL = 10 log₁₀(Pincident / Preturned)', variables: 'بوحدة dB؛ القيمة الأعلى تعني قدرة مرتدة أقل إلى المصدر.' }
        ],
        example: { title: 'تشخيص واجهة ضوئية غير مستقرة', steps: ['تظهر في الوصلة خسارة متغيرة بعد إعادة التوصيل.', 'افحص وجهي الموصل بمجهر مناسب؛ لا تنظر مطلقاً داخل الليف.', 'نظف بأداة متوافقة ثم أعد الفحص.', 'أعد التوصيل دون خلط APC وUPC، وكرر القياس بالمرجع نفسه.'], result: 'استقرار القياس بعد التنظيف يرجح وجود تلوث. سجّل النتائج قبل التنظيف وبعده واستبدل أي موصل متضرر.' },
        field: 'اتبع قاعدة افحص ثم نظف ثم أعد الفحص. استخدم أغطية الحماية، وميز أنواع الصقل، وتجنب لمس الوجه النهائي، ووثق الاستبدال. في اللحام: نظف واقطع وحاذِ والحم واحمِ وفق إجراءات المصنع.',
        pitfalls: ['وصل APC مباشرة مع UPC.', 'التنظيف دون فحص قبل التنظيف أو بعده.', 'اعتبار تقدير آلة اللحام قياس قبول نهائياً.', 'الخلط بين انعكاسية حدث واحد وORL للوصلة كاملة.'],
        quiz: [
          { q: 'هل يمكن وصل واجهة APC مع UPC مباشرة؟', options: ['نعم، إذا أمكن تركيب الموصلين', 'لا، لأن هندسة وجهيهما مختلفة', 'فقط في الألياف متعددة الأنماط'], answer: 1, why: 'الوجه المائل في APC والوجه المصقول في UPC غير مصممين للتزاوج المباشر.' },
          { q: 'ماذا تعني عادة قيمة ORL أعلى بالديسيبل؟', options: ['قدرة منعكسة أكبر', 'قدرة مرتدة أقل إلى المصدر', 'طول ليف أكبر'], answer: 1, why: 'ORL نسبة بين القدرة الساقطة والقدرة المرتدة؛ والقيمة الأكبر تعني ضوءاً مرتداً أقل.' }
        ]
      },
      {
        id: 'pon', title: 'بنية PON وشبكة ODN والمقسمات الضوئية', category: 'شبكات النفاذ', level: 'هندسي أساسي', minutes: 19,
        intro: 'تشارك شبكة PON بنية ضوئية سلبية بين طرف مركزي وعدة مشتركين. ويحدد شكل الشبكة ونسبة التقسيم جزءاً كبيراً من ميزانية القدرة.',
        outcomes: ['شرح وظائف OLT وODN وONU/ONT ومسارات التغذية والتوزيع والاشتراك.', 'حساب الفقد المثالي لمقسم 1:N.', 'مقارنة التقسيم المركزي والمتسلسل مع مراعاة الفقد والصيانة.'],
        theory: [
          { title: 'وظائف عناصر PON', body: 'يوجد OLT في الطرف المركزي ويتحكم في النفاذ البصري. أما ODN فهي الشبكة السلبية التي تضم الألياف والموصلات واللحامات والمقسمات والعلب. وينهي ONT/ONU الوصلة لدى المشترك. يربط مسار التغذية المركز بنقطة التوزيع، ثم تمتد مسارات التوزيع والاشتراك إلى المباني.' },
          { title: 'المقسمات وفواقدها الفعلية', body: 'يقسم المقسم المثالي القدرة بالتساوي على N مخارج، ويكون فقد التقسيم الأدنى 10 log₁₀(N). أما المكوّن الحقيقي فله فقد زائد وعدم تجانس بين المخارج. يجب استخدام الفواقد المضمونة في نشرة المكوّن عند عدد المخارج والطول الموجي المقصودين.' },
          { title: 'تصميم البنية', body: 'قد يسهل المقسم المركزي إدارة المنافذ، بينما تناسب المقسمات المتسلسلة كثافة المشتركين ومراحل تنفيذ الشبكة في بعض الحالات. يضيف كل مستوى واجهات ونقاط أعطال وقيود ميزانية. راعِ المدى ونسبة التقسيم الكلية والتوسع وسهولة الإصلاح والمسارات ومتطلبات المشغل.' }
        ],
        formulas: [
          { expression: 'فقد التقسيم المثالي = 10 log₁₀(N)', variables: 'N عدد المخارج؛ الفقد بالديسيبل دون احتساب الفقد الزائد أو الموصلات.' },
          { expression: 'فقد المقسم الكلي = قيمة فقد الإدخال من نشرة المصنع', variables: 'لا تضف فقد التقسيم المثالي مرة أخرى إذا كانت قيمة المصنع تشمله.' }
        ],
        example: { title: 'مقارنة مستويين للتقسيم', steps: ['للمقسم 1:4: ‏10 log₁₀(4) ≈ 6.02 dB.', 'للمقسم 1:16: ‏10 log₁₀(16) ≈ 12.04 dB.', 'التقسيم المتسلسل 1:4 ثم 1:4 يعطي فقد تقسيم مثالياً إجمالياً نحو 12.04 dB.'], result: 'لا يلغي التقسيم المتسلسل فقد التقسيم، كما يضيف واجهات وفواقد زائدة فعلية. استخدم قيمة الحد الأقصى لفقد الإدخال للمكوّن المختار.' },
        field: 'ارسم المسار من منفذ OLT إلى ONT مع تسمية كل مقسم ومنفذ وموصل ولحام. تحقق من النسبة الكلية وتعيين المخارج والملصقات وإمكانية عزل مشترك دون تعطيل الآخرين.',
        pitfalls: ['احتساب المقسم الأول وإهمال المستويات التالية.', 'اعتبار فقد التقسيم النظري هو القيمة الفعلية المضمونة.', 'الخلط بين نسبة المنافذ وقدرة الاستقبال بوحدة dBm.', 'تجاهل أثر صعوبة الوصول إلى علبة التوزيع على أعمال الصيانة.'],
        quiz: [
          { q: 'ما الفقد المثالي التقريبي لمقسم 1:16؟', options: ['6.02 dB', '12.04 dB', '16 dB'], answer: 1, why: 'يعطي 10 log₁₀(16) نحو 12.04 dB.' },
          { q: 'ماذا تتضمن شبكة ODN؟', options: ['جهاز OLT فقط', 'البنية السلبية بين OLT وONT', 'خادم المصادقة فقط'], answer: 1, why: 'تشمل ODN الألياف واللحامات والموصلات والمقسمات ومكونات المسار السلبية.' }
        ]
      },
      {
        id: 'measurement', title: 'القياسات الضوئية وOLTS وقدرة الاستقبال', category: 'القياسات', level: 'هندسة ميدانية', minutes: 20,
        intro: 'يجب أن يعتمد قبول الوصلة على طريقة مرجعية محددة. ويجيب مقياس القدرة والمصدر وOLTS عن أسئلة مختلفة عن تلك التي يجيب عنها جهاز OTDR.',
        outcomes: ['التمييز بين قياس القدرة المطلقة وقياس فقد الإدخال.', 'شرح طرق المرجعية وأهمية أسلاك الاختبار.', 'إعداد إجراء قبول قابل للتكرار يحدد الطول الموجي واتجاه القياس.'],
        theory: [
          { title: 'القدرة المطلقة وفقد الوصلة', body: 'يعرض مقياس القدرة مستوى مطلقاً بوحدة dBm. ولقياس فقد الإدخال تستخدم وحدة مصدر مستقرة مع مقياس للمقارنة بين مستوى الاستقبال والمرجع الذي تم ضبطه وفق طريقة محددة. تتأثر النتيجة بأسلاك الاختبار والمحولات ونظافة الوجوه النهائية.' },
          { title: 'الطول الموجي واتجاه القياس', body: 'يعتمد فقد الألياف والمكونات على الطول الموجي. نفذ الاختبار على الأطوال الموجية والاتجاهات التي يحددها المشروع. قراءة القدرة على شبكة عاملة لا تثبت بمفردها مطابقة فقد الإدخال.' },
          { title: 'التوثيق وعدم اليقين', body: 'يتطلب القياس القابل للتدقيق تعريف الوصلة والجهاز والتاريخ والفني والطول الموجي وطريقة المرجع وأسلاك الاختبار والاتجاه وحالة المعايرة والنتائج الخام. يجب مراعاة عدم اليقين وقابلية التكرار إذا كانت النتيجة قريبة من الحد.' }
        ],
        formulas: [
          { expression: 'الفقد المقاس (dB) = مستوى المرجع (dBm) − الاستقبال (dBm)', variables: 'يجب استخدام الطول الموجي نفسه وإعداد المرجع نفسه.' },
          { expression: 'P(mW) = 10^(P(dBm)/10)', variables: 'تحويل مستوى القدرة من dBm إلى mW.' }
        ],
        example: { title: 'تفسير اختبار فقد الإدخال', steps: ['ضبط مستوى المرجع عند −2.00 dBm وفق الطريقة المحددة.', 'كانت القدرة المستقبلة بعد إدخال الوصلة −4.35 dBm.', 'الفقد المقاس = −2.00 − (−4.35).'], result: 'الفقد = 2.35 dB. قارن هذه القيمة بحد القبول المعتمد للدائرة والطول الموجي وطريقة المرجع المستخدمة.' },
        field: 'قبل القياس: افحص الوجوه النهائية، وثبت المصدر وتحقق منه، واضبط الطول الموجي، وأنشئ المرجع، ولا تفصل أسلاك المرجع دون إعادة ضبطه إذا كانت الإجراءات تشترط ذلك، ثم احفظ النتائج.',
        pitfalls: ['الخلط بين قدرة الاستقبال dBm وفقد الإدخال dB.', 'تغيير المرجع أو سلك الاختبار دون توثيق ذلك.', 'مقارنة القياس بحد محدد لطول موجي أو طريقة مختلفة.', 'إهمال ملفات القياس الأصلية ومعلومات المعايرة.'],
        quiz: [
          { q: 'ما الجهاز الذي يقيس مباشرة فقد الإدخال من طرف إلى طرف؟', options: ['مصدر ضوئي ومقياس قدرة / OLTS', 'جدول أحداث OTDR وحده', 'الفحص البصري وحده'], answer: 0, why: 'يقارن OLTS فقد الوصلة بمرجع وفق طريقة اختبار محددة.' },
          { q: 'لماذا يجب توثيق طريقة المرجع؟', options: ['لأنها تؤثر في قيمة الفقد المقاسة', 'لأنها تغير لون الليف', 'لأنها تحدد الرقم التسلسلي للكابل'], answer: 0, why: 'يؤثر عدد أسلاك الاختبار وإعداد المرجع في الواجهات التي يشملها القياس.' }
        ]
      },
      {
        id: 'otdr', title: 'جهاز OTDR والمنحنيات والأحداث والمناطق العمياء', category: 'القياسات', level: 'هندسة ميدانية', minutes: 24,
        intro: 'يرسل OTDR نبضة ضوئية ويراقب الضوء المرتد والمتشتت. ويساعد في تحديد مواقع الأحداث، لكنه لا يحل محل اختبار فقد الإدخال من طرف إلى طرف.',
        outcomes: ['شرح حساب المسافة من زمن الرحلة ذهاباً وإياباً.', 'تفسير الأحداث الانعكاسية وغير الانعكاسية.', 'اختيار عرض النبضة وألياف الإطلاق والاستقبال وفق طول الوصلة.'],
        theory: [
          { title: 'المبدأ وحساب المسافة', body: 'يقيس OTDR الضوء العائد مع الزمن بعد إرسال النبضة. ولأن المسار ذهاب وإياب، فإن المسافة المقدرة d = c·t/(2ng)، حيث ng معامل مجموعة السرعة الذي يضبطه الفني. يؤدي ضبط معامل غير صحيح إلى خطأ في مقياس المسافة.' },
          { title: 'الأحداث والمناطق العمياء', body: 'قد يسبب الموصل انعكاس فرينل وفقداً، بينما يظهر اللحام غالباً كحدث غير انعكاسي. تقع المنطقة العمياء الحدثية بعد انعكاس قوي، أما منطقة التوهين العمياء فهي المسافة اللازمة لعودة المنحنى إلى قياس الفقد الخلفي. تعتمد التعريفات والقيم على الجهاز.' },
          { title: 'عرض النبضة وألياف الإطلاق', body: 'يحسن عرض النبضة القصير الدقة المكانية لكنه غالباً يقلل المجال الديناميكي. أما النبضة الطويلة فترفع الطاقة والمدى لكنها توسع الأحداث والمناطق العمياء. تسمح ليفة الإطلاق، وليفة الاستقبال عند الحاجة، بتوصيف موصلات طرفي الوصلة. وقد يكشف القياس من الاتجاه الآخر عن اختلافات في تقدير فقد الأحداث.' }
        ],
        formulas: [
          { expression: 'd = c × t / (2 × ng)', variables: 'd بالمتر؛ c ≈ 3×10⁸ m/s؛ t زمن الذهاب والإياب بالثانية؛ ng بلا وحدة.' },
          { expression: 'فقد الحدث في OTDR لا يساوي فقد الإدخال الكلي بالضرورة', variables: 'يحدد OTDR مواقع الأحداث؛ بينما يقيس OLTS أو المصدر ومقياس القدرة فقد الوصلة كاملة.' }
        ],
        example: { title: 'تحديد موقع حدث في OTDR', steps: ['ظهر انعكاس بعد زمن ذهاب وإياب t = 100 µs.', 'افترض ng = 1.468 وc = 3×10⁸ m/s.', 'احسب d = 3×10⁸ × 100×10⁻⁶ / (2×1.468).'], result: 'المسافة ≈ 10.22 km. وهي قيمة تقديرية تعتمد على معامل المجموعة والطول الموجي والإعدادات والتعرف الصحيح على الحدث.' },
        field: 'حدد المدى وعرض النبضة وفق طول المسار والدقة المطلوبة. تحقق من المعامل والطول الموجي وألياف الإطلاق والموصلات والتشبع واتجاه القياس. احفظ ملف المنحنى الأصلي وجدول الأحداث ومعلمات الجهاز.',
        pitfalls: ['استخدام d = ct دون القسمة على اثنين.', 'اعتبار الارتفاع الظاهري في المنحنى مضخماً حقيقياً.', 'تجاهل الأشباح والانعكاسات المتعددة.', 'استنتاج الفقد الكلي من جمع جدول أحداث OTDR وحده.'],
        quiz: [
          { q: 'لماذا يتضمن حساب مسافة OTDR العامل 2؟', options: ['لأن النبضة تسير ذهاباً وإياباً', 'لأن القلب يتكون من طبقتين', 'لأن الطول الموجي يتضاعف'], answer: 0, why: 'يقيس الجهاز زمن انتقال النبضة من الإرسال حتى عودة الضوء.' },
          { q: 'ما فائدة ليفة الإطلاق؟', options: ['تمكين توصيف الموصل القريب من OTDR', 'زيادة قدرة OLT', 'إلغاء جميع أنواع التشتت'], answer: 0, why: 'تنقل موصل البداية بعيداً عن المنطقة العمياء وتسمح بقياس حدثه.' }
        ]
      },
      {
        id: 'troubleshooting', title: 'تشخيص الأعطال وقبول الأعمال الميدانية', category: 'التشغيل والصيانة', level: 'هندسة ميدانية', minutes: 22,
        intro: 'يبدأ التشخيص الفعال بأعراض تم التحقق منها، ثم يختار أداة القياس المناسبة ويحفظ الأدلة. استكشاف العطل وقبول الوصلة مهمتان مترابطتان لكنهما ليستا الشيء نفسه.',
        outcomes: ['اتباع تسلسل قابل للتكرار لعزل ضعف القدرة أو ارتفاع الفقد.', 'ربط علامات العطل المحتملة بأدوات الفحص والقياس المناسبة.', 'إعداد ملف قبول نهائي قابل للمراجعة والتتبع.'],
        theory: [
          { title: 'ابدأ بالأسباب البسيطة والمرجحة', body: 'تحقق من حالة الخدمة والطول الموجي والمنفذ وتوافق وحدة الإرسال والاستقبال وإعداد مقياس القدرة. افحص الوصلات المتاحة ونظفها ثم أعد فحصها. تحقق من التوصيلات والقطبية وأسلاك المرجع. قد يسبب التلوث فقداً وانعكاساً، وقد يسبب الانحناء الحاد توهيناً يعتمد على الطول الموجي، بينما قد يظهر اللحام السيئ كفقد غير انعكاسي.' },
          { title: 'اختر الجهاز حسب سؤال القياس', body: 'استخدم مصدراً ومقياس قدرة أو OLTS لقياس الفقد من طرف إلى طرف. استخدم OTDR لتحديد مواقع الأحداث وتوصيف المسار. لا يستخدم محدد العطل المرئي إلا لفحوص الاستمرارية المناسبة مع قواعد سلامة صارمة. اربط قراءات القدرة ومنحنيات OTDR والسجلات والفحص المادي.' },
          { title: 'القبول والأدلة', body: 'حدد معايير القبول قبل الاختبار: معرفات المسارات والأطوال الموجية وطريقة المرجع والفقد الأقصى وORL عند طلبه والاتجاهات وعدم اليقين والملفات المطلوبة. احتفظ ببيانات الأجهزة الأصلية ومعلومات المعايرة ومعرفات الألياف والمنافذ وجداول الأحداث والإصلاحات ونتائج إعادة الاختبار.' }
        ],
        formulas: [
          { expression: 'الهامش المقاس = Prx المقاسة − حساسية المستقبل', variables: 'استخدم حدود الجهاز الفعلية عند الطول الموجي والاتجاه الصحيحين.' },
          { expression: 'الفرق عن حد القبول = الفقد المقاس − حد القبول', variables: 'القيمة الموجبة تعني أن الفقد المقاس يتجاوز الحد المسموح.' }
        ],
        example: { title: 'تحليل إنذار انخفاض قدرة الاستقبال', steps: ['تحقق من الواجهة الضوئية لـ OLT/ONT والطول الموجي لمقياس القدرة.', 'قس القدرة وافحص الوصلات ونظفها ثم أعد فحصها.', 'إذا بقي الفقد مرتفعاً من طرف إلى طرف، نفذ قياس OTDR من الجهتين متى أمكن مع ألياف الإطلاق والاستقبال.', 'قارن مواقع الأحداث بصناديق اللحام وسجلات المسار؛ أصلح السبب المادي وأعد الاختبار.'], result: 'لا تغلق العطل إلا بعد استعادة الخدمة واجتياز الاختبارات المطلوبة. أرفق القراءات قبل الإصلاح وبعده وملفات OTDR الأصلية بالتذكرة.' },
        field: 'تسلسل العمل: التحقق من السلامة ← تحديد الدائرة والطول الموجي ← التحقق من المرجع ← الفحص والتنظيف ← اختبار القدرة والفقد من طرف إلى طرف ← تحديد الموقع بـ OTDR عند الحاجة ← الإصلاح ← إعادة الاختبار ← تحديث مخططات التنفيذ.',
        pitfalls: ['النظر داخل الليف للتحقق من وجود ضوء.', 'اعتبار فقد حدث OTDR مساوياً لفقد الإدخال الكلي.', 'استبدال المقسم قبل التحقق من إعداد القياس.', 'إغلاق العطل دون حفظ ملفات القياس الخام وتوثيق الإصلاح.'],
        quiz: [
          { q: 'أي اختبار يقيس مباشرة فقد الإدخال للوصلة المركبة من طرف إلى طرف؟', options: ['مصدر ضوئي ومقياس قدرة / OLTS', 'جدول أحداث OTDR فقط', 'الفحص البصري فقط'], answer: 0, why: 'يقيم OLTS توهين الوصلة كاملة باستخدام طريقة المرجع المحددة.' },
          { q: 'كيف تتحقق من احتمال وجود قدرة ضوئية في الليف قبل فحصه؟', options: ['النظر سريعاً داخل الموصل', 'استخدام كاشف بصري مناسب وإجراء السلامة', 'لمس الوجه النهائي'], answer: 1, why: 'لا تنظر مطلقاً داخل الليف؛ استخدم كاشفاً مناسباً واتبع إجراءات سلامة الليزر.' }
        ]
      }
    ]
  }
};

type AnswerMap = Record<string, (number | undefined)[]>;
const STORAGE_KEY = 'fiberlearn.academy.progress.v1';

function readProgress(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const knownLessonIds = course.en.lessons.map((lesson) => lesson.id);
    return normalizeCompletedLessonIds(value, knownLessonIds);
  } catch {
    return [];
  }
}

export default function LearningAcademy({ language }: { language: Language }) {
  const locale = course[language];
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(course[language].lessons[0].id);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [completed, setCompleted] = useState<string[]>(readProgress);
  const lessons = useMemo(() => locale.lessons.filter((lesson) => `${lesson.title} ${lesson.category} ${lesson.intro}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [locale.lessons, query]);
  const active = locale.lessons.find((lesson) => lesson.id === activeId) ?? locale.lessons[0];
  const currentAnswers = answers[active.id] ?? [];
  const isCorrect = active.quiz.every((item, index) => currentAnswers[index] === item.answer);
  const hasAllAnswers = active.quiz.every((_, index) => currentAnswers[index] !== undefined);
  const percentage = Math.round((completed.length / locale.lessons.length) * 100);

  function chooseLesson(id: string) {
    setActiveId(id);
  }

  function chooseAnswer(questionIndex: number, optionIndex: number) {
    setAnswers((current) => ({ ...current, [active.id]: active.quiz.map((_, index) => index === questionIndex ? optionIndex : current[active.id]?.[index]) }));
    setChecked((current) => ({ ...current, [active.id]: false }));
  }

  function markComplete() {
    if (!hasAllAnswers || !isCorrect) {
      setChecked((current) => ({ ...current, [active.id]: true }));
      return;
    }
    setCompleted((current) => {
      const next = current.includes(active.id) ? current : [...current, active.id];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Browser storage is optional. */ }
      return next;
    });
  }

  const passed = checked[active.id] && hasAllAnswers && isCorrect;
  const attempted = checked[active.id] && (!hasAllAnswers || !isCorrect);

  return (
    <section className="academy" dir={language === 'ar' ? 'rtl' : 'ltr'} aria-label={locale.eyebrow}>
      <header className="academy-header">
        <div className="academy-kicker">{locale.eyebrow}</div>
        <p>{locale.subtitle}</p>
        <div className="academy-progress-head"><span>{locale.progress}</span><strong>{completed.length}/{locale.lessons.length} · {percentage}%</strong></div>
        <div className="academy-progress-track" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${percentage}%` }} /></div>
      </header>

      <div className="academy-layout">
        <aside className="academy-sidebar">
          <label className="academy-search"><span className="sr-only">{locale.search}</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={locale.search} /></label>
          <div className="academy-course-count">{locale.lessons.length} {locale.topics}</div>
          <nav className="academy-lesson-list" aria-label={locale.eyebrow}>
            {lessons.map((lesson) => (
              <button key={lesson.id} type="button" className={`academy-lesson-link ${active.id === lesson.id ? 'active' : ''}`} onClick={() => chooseLesson(lesson.id)} aria-current={active.id === lesson.id ? 'step' : undefined}>
                <span className="academy-lesson-number">{String(locale.lessons.findIndex((item) => item.id === lesson.id) + 1).padStart(2, '0')}</span>
                <span className="academy-lesson-link-copy"><strong>{lesson.title}</strong><small>{lesson.category} · {lesson.minutes} {locale.minutes}</small></span>
                {completed.includes(lesson.id) && <span className="academy-done" aria-label={locale.done}>✓</span>}
              </button>
            ))}
            {lessons.length === 0 && <p className="academy-empty">{locale.noResults}</p>}
          </nav>
        </aside>

        <article className="academy-content">
          <div className="academy-lesson-meta"><span>{active.category}</span><span>{active.level}</span><span>{active.minutes} {locale.minutes}</span></div>
          <h2>{active.title}</h2>
          <p className="academy-intro">{active.intro}</p>

          <section className="academy-section">
            <h3>{locale.outcomes}</h3>
            <ul className="academy-outcomes">{active.outcomes.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>

          <section className="academy-section">
            <h3>{locale.theory}</h3>
            <div className="academy-theory">{active.theory.map((item, index) => <section key={item.title}><span className="academy-section-number">0{index + 1}</span><div><h4>{item.title}</h4><p>{item.body}</p></div></section>)}</div>
          </section>

          <section className="academy-section">
            <h3>{locale.formulas}</h3>
            <div className="academy-formulas">{active.formulas.map((item) => <div key={item.expression}><code>{item.expression}</code><p>{item.variables}</p></div>)}</div>
          </section>

          <section className="academy-section academy-example">
            <h3>{locale.example}</h3>
            <h4>{active.example.title}</h4>
            <ol>{active.example.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <p className="academy-result">{active.example.result}</p>
          </section>

          <section className="academy-section academy-field">
            <h3>{locale.field}</h3>
            <p>{active.field}</p>
          </section>

          <section className="academy-section academy-pitfalls">
            <h3>{locale.pitfalls}</h3>
            <ul>{active.pitfalls.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>

          <section className="academy-section academy-assessment">
            <h3>{locale.assessment}</h3>
            {active.quiz.map((question, questionIndex) => (
              <fieldset className="academy-question" key={question.q}>
                <legend><span>{String(questionIndex + 1).padStart(2, '0')}</span>{question.q}</legend>
                <div className="academy-options">{optionOrder(`${active.id}-${questionIndex}`, question.options.length).map((optionIndex) => { const option = question.options[optionIndex]; return <label key={option}><input type="radio" name={`academy-${active.id}-${questionIndex}`} checked={currentAnswers[questionIndex] === optionIndex} onChange={() => chooseAnswer(questionIndex, optionIndex)} /><span>{option}</span></label>; })}</div>
                {checked[active.id] && <p className={`academy-explanation ${currentAnswers[questionIndex] === question.answer ? 'good' : 'bad'}`}>{currentAnswers[questionIndex] === question.answer ? locale.passed : locale.retry} {question.why}</p>}
              </fieldset>
            ))}
            <div className="academy-assessment-actions"><button type="button" className="workspace-button primary" disabled={!hasAllAnswers} onClick={() => setChecked((current) => ({ ...current, [active.id]: true }))}>{locale.check}</button><button type="button" className="workspace-button secondary" disabled={!checked[active.id] || !hasAllAnswers || !isCorrect} onClick={markComplete}>{locale.finish}</button>{completed.includes(active.id) && <span className="academy-completed-label">✓ {locale.done}</span>}</div>
            {attempted && <p className="academy-retry-note">{locale.retry}</p>}
            {passed && <p className="academy-pass-note">{locale.passed} {locale.finish}</p>}
          </section>
          <section className="academy-section academy-references">
            <h3>{locale.referencesTitle}</h3>
            <div>{locale.references.map((reference) => <a key={reference.label} href={reference.url} target="_blank" rel="noreferrer"><strong>{reference.label}</strong><span>{reference.purpose}</span></a>)}</div>
          </section>
          <p className="academy-note">{locale.note}</p>
        </article>
      </div>
    </section>
  );
}
