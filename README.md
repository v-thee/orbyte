# ORBYTE — LAZULI Smart Tumbler

A scroll-driven technopreneurship project website for **ORBYTE**, the team behind **LAZULI Smart Hydration**.

The site presents the team's journey, customer research, product concept, pitch video, and an interactive exploded view of the proposed tumbler.

> LAZULI is a concept product. Features and internal components shown on the site are proposed or illustrative and are not final specifications.

## Highlights

- Scroll-controlled exploded view of the LAZULI tumbler
- GSAP and ScrollTrigger-powered disassembly and reassembly animation
- Interactive component labels and scene navigation
- Team and project information
- Ideation, market analysis, and customer validation PDFs
- Research findings and target persona
- Hydration progress demo
- Responsive navigation and mobile layout
- Product pitch video
- Reduced-motion and image-fallback support

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- GSAP 3.12.5
- GSAP ScrollTrigger 3.12.5
- Google Fonts

No build step or framework is required.

## Project Structure

```text
ORBYTE/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   └── main.js
└── assets/
    ├── Activities/
    │   ├── Assignment4_OrByte_Ideation.pdf
    │   ├── LAZULI_Assignment_7.2_Market_Analysis.docx.pdf
    │   ├── OrByte_CustomerValidation.pdf
    │   ├── FINDINGS.png
    │   ├── Persona.png
    │   └── product pitch.mp4
    ├── components/
    │   ├── part-base.png
    │   ├── part-body.png
    │   ├── part-cap.png
    │   ├── part-disc.png
    │   ├── part-display.png
    │   ├── part-mech.png
    │   ├── part-pcb.png
    │   ├── part-plug.png
    │   └── part-seal.png
    └── images/
        ├── LAZULI.png
        ├── lazuli-exploded.png
        ├── lazuli-mark.png
        └── orbyte-logo.png
```

## Run Locally

Serve the project directory with a local HTTP server. The project must be served over HTTP rather than opened directly with `file://` so that scripts, images, video, and CDN resources can load correctly.

Using Node.js:

```bash
npx serve .
```

Using Python:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` (or the address shown by `npx serve`).

## Page Sections

- **Project** — scroll-driven LAZULI exploded view
- **About** — project overview and interactive hydration demo
- **Team** — the five members of ORBYTE
- **Journey** — ideation, market analysis, validation, findings, and persona
- **Our Product** — proposed LAZULI features and specifications
- **Pitch** — project pitch video

## Team

- Jared Jeffrey Abellera
- Irish Kaye Cuenca
- Christian Paul Mendoza
- Mica Danah Paris
- Theresa Valiente

**Course:** BSIT BA 4103 — Technopreneurship

## Product Concept

LAZULI is presented as a smart tumbler intended to make hydration easier to track. Proposed capabilities include:

- Water intake and remaining-water monitoring
- A temperature display with touch controls
- Weather-based hydration information
- Double-wall vacuum insulation
- A stainless-steel body with blue accents

The exploded-view internals, including the PCB and mechanical elements, are illustrative rather than confirmed manufacturing specifications.

## Credits

- **Team:** ORBYTE
- **Product:** LAZULI
- **Course:** Technopreneurship
- **Section:** BSIT BA 4103
- **Animation:** GSAP and ScrollTrigger
