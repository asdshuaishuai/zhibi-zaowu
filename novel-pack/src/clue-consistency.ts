// 伏笔章号自洽：同一条记录内部的字段不能互相矛盾（与 Rust schema.rs 对齐）。
//
// 真实数据里出现过两种矛盾账（来自手写/导入/模型提案）：
// - resolvedChapter 早于 plantedChapter（先收后埋）
// - lastActionChapter 晚于 resolvedChapter（收了还继续推进）
//
// 这两种都不会让程序崩，只会让"静默/逾期"统计失去意义——所以写路径要拦。
// 读路径不校验：旧书里已有的矛盾不能拦着作者打开书。
// 章号 0 表示未排章，不算矛盾。

/** 返回问题清单（空 = 自洽）。只查章号自洽，不查业务规则。 */
export function clueChapterIssues(clues: unknown[]): string[] {
  const issues: string[] = []
  const ch = (c: any, key: string): number | null => {
    const v = c?.[key]
    return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : null
  }
  clues.forEach((c: any, i: number) => {
    const n = i + 1
    const planted = ch(c, 'plantedChapter')
    const resolved = ch(c, 'resolvedChapter')
    const last = ch(c, 'lastActionChapter')
    if (planted !== null && resolved !== null && resolved < planted) {
      issues.push(`第 ${n} 条的 resolvedChapter（${resolved}）早于 plantedChapter（${planted}）`)
    }
    if (resolved !== null && last !== null && last > resolved) {
      issues.push(`第 ${n} 条已在第 ${resolved} 章收束，却记着第 ${last} 章还有动作（收了的伏笔不该再推进）`)
    }
  })
  return issues
}