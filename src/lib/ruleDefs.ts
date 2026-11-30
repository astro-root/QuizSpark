import type { RuleId } from '../types'

/**
 * ルールの表示名と設定項目(クライアント用)。
 * 名前の「m○n×」などは、クイズのルールの正式な表記(絵文字ではない)。<option> の中では SVG が使えないため、文字で持つ。
 * ルール ID・設定項目の key と既定値は server/game/rules.ts と一致していなければならない(tests/lobby.test.ts が検査)。
 */
export interface RuleParamDef { key: string; label: string; def: number }
export interface RuleView { id: RuleId; name: string; short: string; params: RuleParamDef[] }

export const RULE_DEFS: RuleView[] = [
  { id: 'free',     name: 'フリー(制限なし)', short: 'フリー', params: [] },
  { id: 'mon',      name: 'm○n×',            short: 'm○n×', params: [{ key: 'm', label: '勝ち抜け正解数', def: 5 }, { key: 'n', label: '失格誤答数', def: 2 }] },
  { id: 'newyork',  name: 'NewYork',          short: 'ニューヨーク', params: [{ key: 'm', label: '正解加点', def: 1 }, { key: 'n', label: '誤答減点', def: 1 }, { key: 'x', label: '勝ち抜けPt', def: 10 }, { key: 'y', label: '失格Pt', def: -10 }] },
  { id: 'updown',   name: 'Up-Down',          short: 'アップダウン', params: [{ key: 'm', label: '勝ち抜けPt', def: 5 }, { key: 'n', label: '失格誤答数', def: 2 }] },
  { id: 'by',       name: 'by',               short: 'by', params: [{ key: 'm', label: '基準値', def: 5 }, { key: 'n', label: '失格誤答数', def: 3 }] },
  { id: 'freeze',   name: 'Freeze',           short: 'フリーズ', params: [{ key: 'm', label: '勝ち抜け正解数', def: 5 }] },
  { id: 'mon_rest', name: 'm○n休',            short: 'm○n休', params: [{ key: 'm', label: '勝ち抜け正解数', def: 5 }, { key: 'n', label: '誤答休み数', def: 3 }] },
  { id: 'swedish',  name: 'Swedish',          short: 'スウェーデン', params: [{ key: 'm', label: '勝ち抜け/失格基準', def: 10 }] },
  { id: 'divide',   name: 'Divide',           short: 'ディバイド', params: [{ key: 'm', label: '初期Pt', def: 10 }, { key: 'n', label: '正解加点', def: 10 }, { key: 'x', label: '勝ち抜けPt', def: 100 }] },
  { id: 'lucky',    name: 'Lucky Shot',       short: 'ラッキーショット', params: [{ key: 'm', label: '正解最大加点', def: 10 }, { key: 'n', label: '誤答最大減点', def: 10 }, { key: 'x', label: '勝ち抜けPt', def: 100 }, { key: 'y', label: '失格Pt', def: -20 }] },
  { id: 'rensei',   name: '連答付き',          short: '連答付き', params: [{ key: 'm', label: '勝ち抜けPt', def: 5 }, { key: 'n', label: '失格誤答数', def: 2 }] },
  { id: 'rengou',   name: '連誤答付き',        short: '連誤答付き', params: [{ key: 'm', label: '勝ち抜け正解数', def: 5 }, { key: 'n', label: '失格誤答数', def: 3 }] },
  { id: 'combo',    name: 'm hits Combo',     short: 'コンボ', params: [{ key: 'm', label: '勝ち抜けPt', def: 6 }, { key: 'n', label: '失格誤答数', def: 2 }] },
]

export const ruleShortName = (id: string) => RULE_DEFS.find(r => r.id === id)?.short ?? id

export function buildDefaultParams(ruleId: RuleId): Record<string, number> {
  const p: Record<string, number> = {}
  RULE_DEFS.find(r => r.id === ruleId)?.params.forEach(q => { p[q.key] = q.def })
  return p
}
