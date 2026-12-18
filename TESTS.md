# Tests & Verification Checklist

## Automated Checks Run
- `npx tsc --noEmit` — TypeScript type check (0 errors)
- `npm run lint` — ESLint check (0 errors after lazy `localStorage` state initialization)
- `npm run dev` — Local Next.js Turbopack dev server verification

## Manual Functional Test Cases
1. **Default Baseline Calculation**: Load app with default `Support Chat Bot` line; confirm current spend, optimised spend, annual savings, and lever bars render without `NaN`.
2. **Multi-Line Add / Remove**: Click `+ Add workload line`, edit tokens/model on line 2, confirm portfolio totals update; verify `Remove` works when >1 line exists.
3. **Quality Gating**: Switch quality requirement between `Must stay frontier`, `Good enough is fine`, and `Cheapest that works`; confirm recommended model respects task scores.
4. **Zero / Negative Input Guard**: Enter `0` or negative values for requests/tokens; confirm engine clamps to `0` safely.
5. **Reload Persistence**: Modify a workload line, refresh browser (`F5`), confirm `meterline_workloads_v1` restores state cleanly.
6. **Band Messaging**: Test high-spend workload (`>$1,000/mo` savings CTA) and low-spend/lean workload (`<$50/mo` already-efficient note)