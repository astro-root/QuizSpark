import { apiFetch } from '../../lib/api'
import { useState, useEffect } from 'react'
import { Button, Icon, ProgressBar } from '../ui'

interface Stats { total: number; wins: number; winRate: number; totalCorrect: number; totalWrong: number }
// 注意: 以前は、TypeScript 標準の Record と同じ名前の型を宣言していて、それが型エラーの原因だった
interface BattleRow { id: string; result: string; ruleId: string; playerCount: number; isMatchmaking?: boolean; playedAt: string; correct: number; wrong: number }

const RULE_NAMES: Record<string, string> = {
  free: 'フリー', newyork: 'ニューヨーク', updown: 'アップダウン', by: 'BY', freeze: 'フリーズ',
  swedish: 'スウェーデン', divide: 'ディバイド', lucky: 'ラッキー', rensei: '連勝', rengou: '連合', combo: 'コンボ',
}

/** ルール名。mon だけは名前自体に丸とバツの記号が含まれるので、文字ではなく SVG で描く。 */
function RuleName({ ruleId, isMatchmaking }: { ruleId: string; isMatchmaking?: boolean }) {
  if (isMatchmaking) return <>ランダムマッチ</>
  if (ruleId === 'mon') return <span aria-label="mon">m<Icon name="circle" size={13} />n<Icon name="x" size={13} /></span>
  return <>{RULE_NAMES[ruleId] ?? ruleId.toUpperCase()}</>
}

export default function RecordsTab() {
  const [stats, setStats] = useState<Stats>({ total: 0, wins: 0, winRate: 0, totalCorrect: 0, totalWrong: 0 })
  const [records, setRecords] = useState<BattleRow[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => { fetchRecords() }, [])

  async function fetchRecords() {
    const r = await apiFetch('/api/records/me')
    if (r.ok) { const d = await r.json(); setStats(d.stats); setRecords(d.records) }
    setLoaded(true)
  }

  if (!loaded) return <p className="qt-empty" role="status">読み込み中...</p>
  const answered = stats.totalCorrect + stats.totalWrong

  return (
    <div className="qt">
      <div className="qt-card">
        <div className="qt-stats">
          <div><b>{stats.total}</b><small>対戦数</small></div>
          <div><b className="qt-win">{stats.wins}</b><small>勝利数</small></div>
          <div><b style={{ color: 'var(--accent3)' }}>{stats.winRate}%</b><small>勝率</small></div>
        </div>
        {answered > 0 && (
          <>
            <div className="qt-bar"><span>{stats.totalCorrect}問正解</span><span>{stats.totalWrong}問誤答</span></div>
            <ProgressBar value={(stats.totalCorrect / answered) * 100} label="正答率" />
          </>
        )}
      </div>

      <div className="qt-card">
        <h2>対戦履歴</h2>
        <ul className="qt-list">
          {records.map(r => (
            <li key={r.id} className={`qt-row${r.result === 'WIN' ? ' qt-row--win' : r.result === 'LOSE' ? ' qt-row--lose' : ''}`}>
              <span className="qt-row__icon">
                <Icon name={r.result === 'WIN' ? 'medal' : r.result === 'LOSE' ? 'skull' : 'gamepad'} size={22} />
              </span>
              <div className="qt-row__main">
                <b><RuleName ruleId={r.ruleId} isMatchmaking={r.isMatchmaking} /></b>
                <small>{r.playerCount}人 · {new Date(r.playedAt).toLocaleDateString('ja-JP')}</small>
              </div>
              <div className="qt-row__side">
                <b className={r.result === 'WIN' ? 'qt-win' : r.result === 'LOSE' ? 'qt-lose' : ''}>{r.result === 'WIN' ? '勝利' : r.result === 'LOSE' ? '失格' : '終了'}</b>
                <small><span className="qs-sr">正解</span>{r.correct}<Icon name="circle" size={11} /> <span className="qs-sr">誤答</span>{r.wrong}<Icon name="x" size={11} /></small>
              </div>
            </li>
          ))}
          {records.length === 0 && <li className="qt-empty">対戦履歴がありません</li>}
        </ul>
      </div>

      <Button variant="danger" size="lg" block onClick={async () => {
        if (!confirm('戦績をすべてリセットしますか？この操作は取り消せません')) return
        await apiFetch('/api/records/me', { method: 'DELETE' })
        fetchRecords()
      }}>戦績をリセット</Button>
    </div>
  )
}
