# UI Implementation Specialist Skill

**Description:** Translates high-level UI/UX suggestions into safe, non-breaking CSS and component updates for the Antigravity agent.

## Core Rules

- **Non-Breaking:** Never modify existing functional logic, API calls, or event listeners.
- **UI Focus:** Only suggest changes to styling (CSS), layout structure, and typography.
- **Safety First:** Always generate a **Plan Artifact** for the user to review before modifying any code.

## Workflow

1. **Analyze:** Review user UI suggestions and screenshots.
2. **Translate:** Convert suggestions into specific CSS properties (e.g., transitions, glassmorphism filters, or grid layouts).
3. **Draft Plan:** Generate a Task List and Implementation Plan detailing which styling files will be "patched".
4. **Verification:** Once approved, execute the change and provide a **Before/After screenshot** using the integrated browser.
