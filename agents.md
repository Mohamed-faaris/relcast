# Agent Guidelines

This repository is currently a documentation-only workspace. The product, technical, methodology, UI, QA seed-data, and planning references are maintained under `docs/`.

The detailed workflow is in [docs/METHODOLOGY.md](docs/METHODOLOGY.md).

## Working rules

1. **Read the relevant documentation first.** Since this branch contains documentation only, use the relevant files under `docs/` as the source of truth. Do not assume implementation details that are not documented.
2. **Plan non-trivial documentation work first.** Keep plans concise and task-scoped. Include the goal, constraints, documents to preserve, intended changes, risks, and verification. Update the plan with what actually changed.
3. **Keep the design lean.** Prefer the smallest reliable solution. Avoid speculative abstractions, unnecessary dependencies, generic frameworks, and duplicated layers.
4. **Preserve consistency.** Check related product, technical, UI, methodology, and QA documents before making changes that span multiple areas. Keep terminology and contracts consistent across documents.
5. **Use evidence.** Distinguish documented facts from assumptions and proposals. Do not invent implementation status, test results, benchmarks, or decisions.
6. **Keep requirements explicit.** Record constraints, defaults, configuration, validation rules, and failure behavior clearly. Do not hide behavior behind ambiguous wording or silent assumptions.
7. **Fail clearly.** Identify unresolved questions and missing information instead of filling gaps with unsupported guesses.
8. **Keep documentation focused.** Avoid repeating the same material across files. Put information in its natural document and link to it where needed.
9. **Update related references.** When a decision or contract changes, review and update every affected document, including examples and cross-references.
10. **Leave changes review-ready.** Check the final diff, verify links and terminology, remove temporary material, and state exactly what was and was not verified.

## Priority

When instructions or convenience conflict, prioritize correctness, traceability, consistency, security boundaries, and preservation of existing documented decisions. Do not add complexity merely to make the documentation look more complete.
