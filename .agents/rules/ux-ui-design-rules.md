# Senior Enterprise UX/UI Product Design Rules

This document outlines constraints and design guidelines for creating highly functional, production-ready enterprise interfaces that are clean, professional, and optimized for data density and user utility.

---

## 1. Visual Restraint & Realism (No "Dribbble" Trends)
*   **No Faux Trends:** Do NOT use glassmorphism, excessive neon gradients, neon glows, or floating elements that lack a physical hierarchy.
*   **Purposeful Palette:** Avoid over-saturating colors. Stick to a strict, purposeful color palette consisting of:
    *   1 primary brand color (e.g. standard dark blue or slate).
    *   Standard semantic colors for statuses (Alerts/Errors = soft red, Warnings = soft amber, Success = soft green).
    *   A clean grayscale spectrum.
*   **Canvas vs. Card Layout:** Use a grounded card layout where the main page canvas is a soft, cool light gray (e.g. `#F8FAFC` or `#F3F4F6`) and all data containers and cards are pure white (`#FFFFFF`).
*   **Subtle Shadows:** Drop shadows must be ultra-subtle, realistic, and used ONLY to establish z-index depth hierarchy, never as decoration.

## 2. Functional UX Logic (Form Follows Function)
*   **Data-Appropriate Visualizations:** Do NOT use complex, flashy charts (like 3D graphs, radar charts, or multi-axis circles) if a simple bar, line, or metric-card is faster for a user to read.
*   **Standard Utility Icons:** Do not generate fake "squiggles" or placeholder blobs for icons. Use clean, recognizable standard utility icons (e.g. standard SVG line-art icons).
*   **Interactive Conventions:** Every button, dropdown, tab, and input must follow standard web conventions. Clearly distinguish primary, secondary, and tertiary actions with appropriate colors, borders, and weights.

## 3. Authentic UX Writing (No AI Buzzwords)
*   **No Buzzwords:** Do NOT use AI marketing buzzwords (e.g., "elevate," "synergize," "seamless," "paradigm-shifting," "harness," "empower").
*   **No Placeholders:** Do NOT use 'Lorem Ipsum' or alien text.
*   **Plain English Microcopy:** Write crisp, functional, human-like microcopy. Headers must be direct and plain (e.g., "Revenue by Territory" instead of "Comprehensive Territorial Financial Analytics Overview").

## 4. Code & Architecture (HTML/React/Tailwind)
*   **Semantic HTML:** Write clean, semantic HTML. Do not nest `<div>` tags unnecessarily to avoid "div soup." Use appropriate `<header>`, `<main>`, `<section>`, `<nav>`, `<aside>`, and `<footer>` tags.
*   **Interactive States:** Explicitly code styles for `:hover`, `:focus`, and `:disabled` states for all buttons and inputs.
*   **Resilient UI:** Build with empty states, pagination, search results, and loading states in mind, rather than just the "happy path" of perfect data.

## 5. Analytics Sections: Summary First, Detail on Request (adopted 17 Nov 2026)
Applies to every descriptive analytics section on Overview, Sales Diagnostics, Products and Area Prioritization.
*   **One question per section.** The card title is the question or plain topic (e.g. "Why gross margin moved").
*   **Visible by default, in this order:** a status line (source and coverage), at most one or two sentences of finding, three to four headline numbers, and at most one chart. Nothing else is open on load.
*   **Tables never show by default.** Every table, long breakdown and method note goes in one closed "Details" disclosure at the bottom of its card, with an exact-value table for any chart. Keep element IDs when moving content so renderers and tests still find them.
*   **Findings come from live data.** Generate the sentence from the response; never hard-code numbers. On failure show the unavailable state with no values.
*   **One caveat line.** Coverage, candidate status and "nothing here authorizes a purchase" go in a single short line, not paragraphs.
*   **Plain and short (added 17 Nov 2026).** Title: a plain question or topic, at most six words ("Why margin fell"). Finding: one or two sentences, at most 25 words. Number labels: at most four words. Status: "Live data · period" only; dataset ids, versions and totals go in Details. No jargon on the visible card (mix/rate, CV, HHI, cohort, label); say "buyer shift", "steady", "top 10 share" instead.
*   **Say each thing once per page.** Every measure has one owning card. If another card needs it, link to the owner or put the alternative cut in Details (e.g. margin by product family sits in Details of "Where sales growth came from"; the margin story itself is "Why margin fell").
*   **Enforcement:** `frontend/services/api/descriptive-summary-layout.ts` moves tables and sub-disclosures of descriptive cards into the Details disclosure automatically; new panels need only render a summary and their tables.
