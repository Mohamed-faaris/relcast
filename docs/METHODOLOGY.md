# Engineering Methodology

## 1. Core approach

Relcast engineering should be lean, measurable, and regression-aware.

The objective is not to maximize lines of code, abstractions, documentation, test count, or infrastructure. It is to deliver the smallest change that solves the actual problem, preserves useful existing functionality, and can be validated and repeated.

Every additional abstraction, dependency, fallback, configuration option, or process layer must solve a current problem. Challenge overengineering before adding it.

## 2. Work cycle

### 2.1 Understand the existing system

- Start from the relevant source files, runtime entry points, configuration, and tests.
- Trace the real execution path and identify existing behavior before editing.
- Inspect only the documentation needed to answer a concrete question. Do not read the whole documentation tree as a substitute for understanding the code.
- Identify reusable components and existing interfaces. Do not discard or rewrite working components without evidence that they block the required change.
- Establish the current failure or baseline before changing behavior.

Code, tests, and configuration are the executable source of truth. Documentation is supplemental.

### 2.2 Plan before implementation

For non-trivial work, create a task-scoped \`plan.md\` before building. Keep it short and specific:

- Goal and observable acceptance criteria.
- Existing behavior and components that must be preserved.
- Intended files, interfaces, and behavior changes.
- Risks and likely regression points.
- Focused tests and, where relevant, benchmark method.
- Inputs and artifacts that need to be captured.

Do not create a plan for a trivial one-line change. Do not turn plans into permanent architecture documents.

Once the plan is understood, implement against the source code rather than repeatedly rereading the plan. At completion, update it with the actual changes, commands run, results, benchmarks, known failures, and deviations. Remove stale assumptions; do not claim work that was not completed.

### 2.3 Implement the smallest coherent change

- Prefer direct, readable implementations over speculative abstractions.
- Keep components independently usable where that is a real requirement.
- Preserve useful modules and interfaces. Refactor only as much as the change requires.
- Avoid duplicating business logic between an SDK, CLI, API, and test harness.
- Keep public interfaces intentional. Do not create an SDK or CLI wrapper for every internal function.
- A CLI should expose useful inputs, configuration, help, clear errors, and meaningful exit codes.
- An orchestrator should compose the same application components used in normal execution; it must not become a second implementation.
- Keep changes incremental and commit-ready rather than leaving temporary scaffolding or broken intermediate states.

## 3. Testing strategy

### 3.1 Choose tests by risk and information value

More tests do not automatically mean better verification. Prefer fewer tests that exercise distinct behavior, integration boundaries, and failure modes.

Use this order of preference:

1. **Integration tests** for important paths across modules, API boundaries, persistence, authentication, workers, and external adapters.
2. **Regression tests** for bugs or behavior that previously failed. Capture the original failure and assert that it does not return.
3. **Focused unit tests** for complex deterministic logic, parsing, calculations, validation rules, and edge cases that are difficult to isolate through integration tests.
4. **End-to-end tests** for a small number of critical user journeys where the full stack interaction matters.

Avoid multiple tests that prove the same behavior with only superficial input changes. Prefer a distinct boundary, state transition, permission case, failure mode, or edge condition.

### 3.2 Run only the verification justified by the change

A full test suite is not required after every edit.

- For a local change, run the narrow tests and checks that cover the touched behavior.
- For a cross-module change, add the relevant integration and regression checks.
- For security, authentication, tenant isolation, data migration, or core API changes, broaden verification to cover the affected boundaries.
- Before a release or major integration, run the broader suite and required build/type checks.
- When a test fails, determine whether it is a regression, an existing failure, or an environmental issue. Do not silently skip it or report it as passing.

Do not optimize for coverage percentages or test count. Optimize for confidence in the behavior that can realistically break.

### 3.3 Regression review

Before considering a change complete:

- Compare behavior with the baseline.
- Check callers and consumers of changed interfaces.
- Check persistence formats, configuration, CLI arguments, and output contracts where relevant.
- Verify that existing components still work when reused through their normal entry points.
- Record known regressions, limitations, or unverified paths explicitly.

## 4. Benchmarking

Benchmark when performance is an objective, a known risk, or a material property of the changed code. Do not add benchmarks to unrelated work simply to increase process.

A valid comparison uses:

- The same input data or a recorded input version.
- The same resolved configuration.
- The same relevant software and hardware environment.
- A recorded baseline and post-change result.
- Repeated measurements where variability is material.

Capture the metric definition, units, sample count, summary statistics, and relevant environment details. Preserve raw measurements as well as summarized results. Report regressions; do not report only the best run. Do not compare incompatible runs or claim an improvement based on a single unrepeatable observation.

## 5. Run records and artifact layout

Every meaningful experiment, integration run, or benchmark must be independently inspectable. Use a predictable structure such as:

    runs/
    └── YYYY-MM-DD/
        └── <run-name>-<time>-<commit>/
            ├── manifest.json
            ├── config.resolved.yaml
            ├── inputs/
            ├── outputs/
            ├── logs/
            ├── metrics/
            └── artifacts/

The exact filenames may fit the tool being used, but preserve these responsibilities:

- **manifest:** run ID, start/end time, command, arguments, Git commit and dirty state, exit status, software versions, environment, and input references.
- **resolved config:** the complete configuration actually used after explicit overrides and validation.
- **inputs:** immutable copies when practical, or stable paths and checksums when copying is inappropriate.
- **outputs:** raw results produced by the run.
- **logs:** command output, structured events, warnings, and errors.
- **metrics:** machine-readable measurements and benchmark samples.
- **artifacts:** generated visualizations, reports, and other derived files.

Use unique run IDs and never overwrite an earlier run. Keep runs from different dates separate so current and historical results can be compared. Do not place secrets in manifests or logs.

Large datasets do not need to be duplicated into every run. Record their stable location, version, and checksum instead. Keep generated artifacts out of source modules. Commit source scripts, schemas, and small fixtures; treat large generated outputs according to the repository's artifact storage policy.

For quick local checks that produce no meaningful artifact, a full run directory is unnecessary. The rule applies to experiments, benchmarks, integration runs, and workflows whose outputs need later inspection.

## 6. Configuration and failure behavior

Configuration must be deliberate and inspectable.

- Do not hardcode environment-specific values, dataset locations, thresholds, paths, credentials, or benchmark parameters in execution logic.
- Keep configuration in explicit files, CLI arguments, or environment variables, with validation at the boundary.
- Required values must fail fast when absent or invalid.
- Do not introduce silent defaults. If an optional default is genuinely useful, define it visibly in the configuration schema or checked-in configuration and include it in the resolved configuration.
- Persist the resolved values for every reproducible run.
- Keep secrets outside committed configuration and redact them from logs.
- Avoid fallback chains that make it unclear which value was used.

A configuration error should identify the missing or invalid key and how to provide it. An unexpected runtime failure should remain visible and produce a failing exit status. Catch and recover only from conditions the application explicitly supports.

## 7. SDK, CLI, and test orchestration

The implementation should remain composable without becoming over-abstracted.

- Put reusable behavior in the actual library or SDK module.
- Keep a CLI as a thin interface over that implementation.
- Let web/API entry points call the same application logic rather than duplicating it.
- Let test orchestration invoke the real components and capture their inputs, outputs, and status.
- Keep component boundaries small and based on real responsibilities.
- Avoid parallel implementations for production, CLI, and tests.

A component should be directly reusable when that reuse is part of the requirement. Do not turn every private helper into a public package or introduce a generic plugin system without a concrete consumer.

## 8. Visualization and reporting

Visualization is a separate analysis step, not part of the core execution path.

- Build visualization and report generation as separate scripts that read saved outputs and metrics.
- Keep the core pipeline responsible for producing correct, structured data.
- Keep HTML styling minimal: enough CSS for hierarchy, readability, and alignment.
- Prefer data tables, plots, metrics, and comparisons over decorative UI.
- Use WebGL for genuinely large, spatial, 3D, or highly interactive datasets where it provides a measurable benefit.
- Do not add a WebGL dependency for ordinary small charts or static summaries.
- Save generated HTML and other derived outputs in the relevant run's artifacts directory.

Reports should expose the data and configuration needed to interpret them. Do not hide missing values, failed stages, or regressions behind presentation logic.

## 9. Documentation and comments

Assume readers can understand well-structured code.

Write documentation only when it adds information that cannot be understood efficiently from the implementation:

- Public SDK and CLI entry points.
- Required configuration and how to run the system.
- Important data contracts and integration boundaries.
- Non-obvious architectural constraints or operational procedures.

Keep comments limited to why a decision exists, a subtle constraint, or a non-obvious behavior. Do not narrate obvious code line by line. Avoid creating a document for every module or copying code into prose.

## 10. Completion checklist

Before marking non-trivial work complete:

- [ ] The implementation is the smallest coherent solution and preserves useful existing components.
- [ ] The change is composable through the intended SDK, CLI, API, or test entry points.
- [ ] Required configuration is explicit, validated, and captured; no silent defaults were introduced.
- [ ] Focused integration and regression tests cover distinct risks.
- [ ] Relevant build, type, and formatting checks were run.
- [ ] Benchmarks were run when performance was a material objective or risk.
- [ ] Run inputs, resolved config, outputs, logs, metrics, and artifacts were saved when applicable.
- [ ] Visualizations are generated separately from core logic.
- [ ] The final diff was inspected and temporary files were removed.
- [ ] The task plan records actual outcomes, verification, and known limitations.

Report exactly which checks and benchmarks ran. Distinguish passed, failed, skipped, and not-run checks. Never claim complete verification when only a focused subset was executed.
