# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-30 · 首页检测是一张正面照加固定比例规则，不是六题问答。vision-analyze 不可用，检测走 tool_specs（face-shape-score），在浏览器完成，照片不上传。收费保留。 — why: 站长要求保留收费并换实现。现站仍是问答（ev_047）。对手已用照片给出同样六种脸型（ev_082、ev_083）。 (from run_cff1ec98-f73-design)

## Open issues
- 2026-12-30 · 设计阶段无法绘制首页首屏：云端浏览器按业主设置关闭，render_draft 返回 owner_browser_unavailable。契约已通过 check_design，工程师按文档里的镜面校准卡实现。 — why: 本轮 render_draft 与上一轮同一错误。平台明示 carry on with check_design and look_at_reference。 (from run_cff1ec98-f73-design)
- 2026-12-24 · 本站设计阶段的 render_draft/渲染类工作因业主关闭 Cloudflare 浏览器费用不可用（owner_browser_unavailable:cloud_browser_held）；以 check_design + 自查完成交付，勿再为渲染重复花费回合。 — why: Turn 1/2 两次 render_draft 均以同一错误失败；平台明示 carry on with check_design and look_at_reference。 (from run_674a177e-64e-design)

## Lessons
- 2026-12-30 · 本站设计阶段的渲染因业主关闭云端浏览器而不可用，以 check_design 与自查交付，不要为渲染重复花费回合。 — why: 站点记忆已记录 owner_browser_unavailable:cloud_browser_held，上一轮两次渲染都以同一错误失败。 (from run_cff1ec98-f73-design)
