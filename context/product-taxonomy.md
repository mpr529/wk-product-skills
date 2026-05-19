---
owner: Product CoE
contributors: Laura Ward
effective: FY2026
next_review: Q1 2027 planning cycle
last_updated: 2026-05-16
---

# Product Taxonomy

This file maps Workiva's product and engineering organization by capability area. It is intended to help AI tools understand what Workiva builds and where — useful when generating discovery artifacts, scoping work, or identifying which part of the product a problem belongs to.

Skills that reference this file: any skill that requires scoping work to a solution area or platform capability.

**What's not here:** For current staffing, see the [internal taxonomy wiki](https://wiki.atl.workiva.net/spaces/ENG/pages/508331192/Product+and+Technology+Taxonomy).

---

## Taxonomy Overview

The product and engineering organization is structured in six tiers:

| Tier | Pillars |
|---|---|
| **Solutions** | GRC, Sustainability (ESG + Carbon), Regulated Reporting (aka Financial Reporting) |
| **Products** | Reports & Productivity, Data Management, Automation & Connectivity |
| **Frameworks** | Frontend Frameworks, Developer Platform, Platform Administration |
| **Data** | Data Platform, Intelligence |
| **Platform Operations** | Infrastructure Engineering, Build/Test/Release, Observability, Site Reliability Engineering, Software Support Engineering, Database Administration |

---

## Solutions

Domain-specific products organized by the three customer verticals. Each solution area maps to a set of customer workflows and regulatory contexts.

### Regulated Reporting (aka Financial Reporting)

Serves accounting and finance teams responsible for regulated external reporting.

**Workflows covered:** SEC reporting (10-K, 10-Q, 8-K), ESEF and iXBRL reporting, Section 16 filings, multi-entity financial reporting, annual and interim financial reporting, capital markets transactions, internal management reporting, XBRL tagging, and digital reporting.

---

### GRC (Governance, Risk & Compliance)

Serves internal audit, risk, and compliance teams responsible for controls, assurance, and enterprise risk programs.

**Workflows covered:** Internal audit management, SOX/ICFR compliance, controls management, enterprise risk management, operational risk management, IT risk and compliance, policies and procedures, sustainability risk and assurance, evidence collection, remediation tracking, risk assessments, and certifications.

---

### Sustainability (ESG + Carbon)

Serves sustainability, ESG, and carbon teams responsible for mandatory and voluntary disclosure programs.

**Workflows covered:** Double materiality assessment, sustainability and carbon data collection, carbon accounting and management (Workiva Carbon), regulatory framework mapping (CSRD, ISSB, SEC climate, ESRS), sustainability program management, assured integrated reporting, strategy reporting, and stakeholder communication.

---

## Products

Cross-cutting capabilities available across all three solution domains.

**Reports & Productivity** — the core authoring surface: documents, spreadsheets, presentations, collaboration tools, and translation support. This is the layer all solution workflows are built on — linked data, narrative, numbers, all connected.

**Data Management** — data modeling and extensibility, data sharing, and data transformation capabilities that product teams build on to connect reports to source systems.

**Automation & Connectivity** — data pipeline integrations to 100+ enterprise systems, workflow process automation, scripting, and task management infrastructure.

---

## Frameworks

The shared platform infrastructure that all product areas depend on.

**Frontend Frameworks** — the Spark component library, design system, and shared UI infrastructure.

**Developer Platform** — authentication, identity lifecycle, and the developer tools and services that product teams build on.

**Platform Administration** — workspace and tenant administration, provisioning, and platform-level configuration.

---

## Data

Capabilities that ingest, model, transform, and expose data across the platform.

**Data Platform** — ingestion from enterprise systems (ERP, HRIS, FP&A, CRM, EHS, EPM), data modeling and transformation, business intelligence, and the Wdata structured data layer that powers linked data across reports.

**Intelligence** — foundation model integration, agentic workflow infrastructure, AI feature surfaces and in-product UX, applied ML science, AI quality evaluation and governance, and the search layer that grounds AI responses in customer data.

---

## Platform Operations

Infrastructure and reliability capabilities that keep the platform running.

**Infrastructure Engineering** — cloud infrastructure, networking, and compute provisioning.

**Build, Test, Release** — CI/CD pipelines, build systems, and release management infrastructure.

**Observability** — monitoring, logging, tracing, and alerting across all platform services.

**Site Reliability Engineering** — availability, incident response, and production health.

**Software Support Engineering** — escalation support and production issue triage.

**Database Administration** — database provisioning, performance, migrations, and data operations.
