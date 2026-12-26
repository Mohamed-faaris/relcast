# Agent Guidelines

This repository is developed with a lean, evidence-driven engineering approach. Prefer the smallest reliable solution that preserves useful work and remains easy to compose, test, operate, and commit.

The detailed workflow is in [docs/METHODOLOGY.md](docs/METHODOLOGY.md).

## Working rules

1. **Inspect code before documentation.** Start with relevant implementation, configuration, entry points, and tests. Do not read every document by default. Treat code and executable behavior as the current truth; consult focused documentation when it answers a real question.
2. **Plan non-trivial work first.** Write a concise task-scoped \`plan.md\` before implementation. Include the goal, constraints, components to preserve, intended changes, risks, and verification. After the work, update it with what actually changed and the evidence. A plan is a scope checkpoint, not long-term technical documentation; do not keep rereading it once the implementation path is clear.
3. **Keep the design lean.** Prefer fewer moving parts and direct code. Avoid speculative abstractions, unnecessary dependencies, generic frameworks, and duplicated layers. Preserve working components unless there is a concrete reason to replace them.
4. **Make components composable.** Keep reusable logic accessible through a clear module or SDK interface. Where a workflow benefits from a CLI, make it genuinely usable; keep the CLI thin and have it call the same implementation as the SDK. Test orchestration should compose the real components rather than reimplement them.
5. **Test for information, not volume.** Prefer a small number of high-signal integration and regression tests covering distinct behavior and failure modes. Add unit tests for complex logic or important boundaries. Do not add repetitive tests or chase test count. Run the relevant subset for routine changes; run broad suites for cross-cutting changes, release checks, or when risk justifies them.
6. **Benchmark when performance matters.** Measure a baseline and compare using the same inputs, configuration, and environment. Save the measurements and report regressions as well as improvements. Do not claim a performance gain without comparable evidence.
7. **Make runs reproducible.** Save run inputs or stable input references, outputs, logs, artifacts, metrics, and the fully resolved configuration in a clearly named run directory. Include the code revision and environment details. Never mix runs or silently overwrite results.
8. **Keep configuration explicit.** Do not hardcode environment- or experiment-specific settings. Do not hide behavior behind silent defaults or broad fallbacks. Validate required configuration at startup and fail with a useful error. Any allowed default must be explicit, visible, and included in the resolved configuration saved for the run.
9. **Fail clearly.** Avoid catch-all error handling and fallback behavior that conceals broken assumptions. Handle expected recoverable conditions deliberately; surface unexpected failures with context and a non-zero exit status.
10. **Separate visualization from core logic.** Generate reports and visualizations with separate scripts that consume saved run outputs. Keep HTML CSS minimal and the presentation data-driven. Use WebGL when it materially helps with large, spatial, or interactive data, not as decoration.
11. **Write less, make it readable.** Prefer clear names and straightforward control flow. Comments should explain non-obvious decisions or constraints, not restate code. Document public SDK/CLI usage, configuration, and genuinely non-obvious contracts; avoid documentation that repeats the implementation.
12. **Leave work commit-ready.** Run the relevant formatter, type checks, tests, and benchmark checks; inspect the final diff; remove temporary files; and record exactly what was and was not verified.

## Priority

When instructions or convenience conflict, prioritize correctness, reproducibility, clear failure behavior, tenant/security boundaries, and preserving existing working functionality. Do not add complexity merely to make the architecture look more complete.
