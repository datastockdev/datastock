---
license: cc-by-4.0
language:
- en
pretty_name: "Datastock: nurse license transfer rules by US state"
tags:
- nursing
- licensure
- nurse-licensure-compact
- government
- united-states
- military-spouse
size_categories:
- n<1K
configs:
- config_name: default
  data_files: nurse-license-transfer.csv
---
# Datastock: nurse license transfer rules by US state

Part of [Datastock](https://datastock.dev), a reference data warehouse for AI: public facts that are hard to find in one place, cleaned, labeled and shelved, each with its receipt (official source and date checked).

## What's in this shelf
What a licensed RN or LPN/LVN needs to practice in another US state, for all 50 states and DC:
Nurse Licensure Compact status, licensure by endorsement steps, fees, temporary licenses, fingerprint and background checks, processing times, continuing education, renewal cycle and military spouse provisions.

- Every value has the URL of the official board of nursing page (or NCSBN or state law page) it came from, and the date it was checked.
- Every value is labeled `confirmed` or `not_confirmed`. Values that could not be confirmed on an official page are left blank with the reason, never guessed.
- Version 2026-12-18 (all values checked December 18, 2026).

## Files
- `nurse-license-transfer.csv`: one row per jurisdiction, with a `_source` column for every field.
- `nurse-license-transfer.json`: full records with sources, steps, labels and unconfirmed fields, plus national rules (Nursys verification fee, federal military spouse license portability under 50 U.S.C. 4025a, compact membership count).
- `llc-fees-deadlines.csv` and `llc-fees-deadlines.json`: LLC filing fees and annual deadlines for all 50 states and DC (formation fee, annual report fee and due date, state LLC or franchise tax, publication, registered agent, late penalties), each value with its official source. Pages: https://datastock.dev/llc-fees-deadlines/
- `new-resident-vehicle-license.csv` and `.json`: what a new resident must do with their driver's license and car in each of the 50 states and DC (deadlines, tests, fees, inspections, tax on a car already owned), each value with its official source. Pages: https://datastock.dev/new-resident-vehicle-license/
- `sales-tax-holidays.csv` and `.json`: sales tax holidays for each of the 50 states and DC (2026 and 2027 dates, items and price caps, other holidays, local taxes), each value with its official source. Pages: https://datastock.dev/sales-tax-holidays/
- `teacher-license-transfer.csv` and `.json`: what a licensed K-12 teacher needs to teach in each of the 50 states and DC (compact status, pathway, tests, fees, background checks, temporary certificates, military spouse provisions), each value with its official source. Pages: https://datastock.dev/teacher-license-transfer/
- `state-minimum-wage.csv` and `.json`: the minimum wage in each of the 50 states and DC (December 2026 rate, January 1, 2027 rate, other 2027 changes, tipped and youth wages, how the rate is set, local minimum wages), each value with its official source. Pages: https://datastock.dev/state-minimum-wage/
- `changes.json`: every value that changed at a recheck, with old value, new value, date and source. Page: https://datastock.dev/changes/
- `shelves.json`: index of every shelf and its fields.
- `mcp/`: the Datastock MCP server (endpoint https://mcp.datastock.dev/mcp, listed in the official MCP Registry as dev.datastock/datastock).
- `catalog.json`: the Datastock catalog in the DCAT-US format data.gov uses.

Human-readable pages, one per state: https://datastock.dev/nurse-license-transfer/

## License and use
CC BY 4.0. Reuse freely with a link to https://datastock.dev. This is a summary of public board pages, not legal advice. Rules and fees change; confirm with the board before applying.
