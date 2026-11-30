import { test } from 'node:test'
import assert from 'node:assert/strict'
import { RULE_DEFS, buildDefaultParams, ruleShortName } from '../src/lib/ruleDefs'
import { RULES } from '../server/game/rules'
import { sanitizeSettings } from '../server/game/settings'

test('ルール定義: クライアントの ID・設定項目・既定値が、サーバーの定義と一致する', () => {
  assert.deepEqual(RULE_DEFS.map(r => r.id).sort(), RULES.map(r => r.id).sort())
  for (const srv of RULES) {
    const cli = RULE_DEFS.find(r => r.id === srv.id)!
    assert.deepEqual(cli.params.map(p => [p.key, p.def]), srv.params.map(p => [p.key, p.def]), srv.id)
  }
})
test('既定の設定値は、サーバーの検証を、そのまま通る(値が丸められない)', () => {
  for (const r of RULE_DEFS) {
    const s = sanitizeSettings({ ruleId: r.id, ruleParams: buildDefaultParams(r.id), questionCount: 10, winnerCount: 1, loserCount: 0, isPublic: false, questionSetId: null })!
    assert.deepEqual(s.ruleParams, buildDefaultParams(r.id), r.id)
  }
})
test('ruleShortName: 未知の ID はそのまま返す', () => {
  assert.equal(ruleShortName('mon'), 'm○n×')
  assert.equal(ruleShortName('zzz'), 'zzz')
})

import fs from 'node:fs'
import path from 'node:path'
const SRC = path.resolve(__dirname, '../src')
const read = (f: string) => fs.readFileSync(path.join(SRC, f), 'utf8')
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F2FF}\u2600-\u27BF\u2B50\u23E9-\u23FF\u231A\u231B\u2190-\u2199\u25AA-\u25CA\u25CC-\u25EE\u25F0-\u25FE\u2139\u2122]/gu

test('ロビー系の画面・部品は絵文字を使わない', () => {
  for (const f of ['pages/LobbyPage.tsx', 'pages/FreeLobbyPage.tsx', 'pages/MatchPage.tsx', 'components/MatchmakingModal.tsx', 'components/ConnectionBanner.tsx', 'lib/ruleDefs.ts'])
    assert.equal([...read(f).matchAll(EMOJI)].length, 0, f)
})
test('回帰ガード: updateSettings は設定 1 つだけを渡す(ルーム ID を渡さない)', () => {
  const s = read('pages/LobbyPage.tsx')
  assert.doesNotMatch(s, /updateSettings\(\s*roomId/)
  assert.match(s, /updateSettings\(merged\)/)
  assert.match(read('context/SocketContext.tsx') + read('hooks/useSocket.ts'), /updateSettings/)
})
test('共有リンク(/?join=ID)を、ホームが受け取って処理する', () => {
  const lobby = read('pages/LobbyPage.tsx')
  const home = read('pages/HomePage.tsx')
  assert.match(lobby, /\/\?join=/)
  assert.match(home, /searchParams\.get\('join'\)/)
  assert.match(home, /joinRoom\(id, user\.name\)/)
  assert.match(home, /\[A-Z0-9\]\{4,12\}/) // 形式を検証してから参加する
})
test('「URLをコピー」はURLを、「IDをコピー」はIDをコピーする', () => {
  assert.match(read('pages/LobbyPage.tsx'), /what === 'id' \? \(roomState\?\.id \?\? ''\) : shareUrl/)
})
test('ダイアログは role と aria-modal を持ち、Esc で閉じられる', () => {
  assert.match(read('components/MatchmakingModal.tsx'), /role="dialog" aria-modal="true"/)
  assert.match(read('components/MatchmakingModal.tsx'), /e\.key === 'Escape'/)
  assert.match(read('pages/LobbyPage.tsx'), /role="alertdialog" aria-modal="true"/)
  assert.match(read('pages/LobbyPage.tsx'), /e\.key === 'Escape'/)
})
test('設定項目は label と関連付けられている(読み上げ・クリック領域)', () => {
  const s = read('pages/LobbyPage.tsx')
  assert.match(s, /<label htmlFor=\{id\}>/)
  assert.match(s, /id="set-rule"/)
  assert.match(s, /aria-expanded=\{showSettings\}/)
})
