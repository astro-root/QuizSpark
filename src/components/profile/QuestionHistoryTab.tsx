import { apiFetch } from '../../lib/api'
import { useState, useEffect } from 'react'
import QuestionReportModal from '../QuestionReportModal'
import { Button, Icon } from '../ui'

interface QH { id: string; text: string; answer: string; userAnswer: string; isCorrect: boolean; playedAt: string; questionId?: number }

export default function QuestionHistoryTab() {
  const [list, setList] = useState<QH[]>([])
  const [loaded, setLoaded] = useState(false)
  const [reportTarget, setReportTarget] = useState<{ id: number; text: string } | null>(null)

  useEffect(() => {
    apiFetch('/api/question-history/me').then(r => r.ok ? r.json() : []).then(d => { setList(d); setLoaded(true) }).catch(() => setLoaded(true))
  }, [])

  if (!loaded) return <p className="qt-empty" role="status">読み込み中...</p>
  return (
    <>
      <div className="qt">
        <p className="qt-hint">直近10問の解答履歴</p>
        {list.length === 0 && <p className="qt-empty">履歴がありません。ランダムマッチで問題に答えると記録されます。</p>}
        {list.map(q => (
          <article key={q.id} className={`qt-q ${q.isCorrect ? 'qt-q--ok' : 'qt-q--ng'}`}>
            <Icon className="qt-q__mark" name={q.isCorrect ? 'circle' : 'x'} size={22} strokeWidth={2.4} label={q.isCorrect ? '正解' : '不正解'} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p className="qt-q__text">{q.text}</p>
              <dl>
                <dt>正解</dt><dd className="qt-win">{q.answer}</dd>
                {!q.isCorrect && q.userAnswer && <><dt>解答</dt><dd className="qt-lose">{q.userAnswer}</dd></>}
              </dl>
              <div className="qt-q__foot">
                <span>{new Date(q.playedAt).toLocaleDateString('ja-JP')} {new Date(q.playedAt).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}</span>
                {q.questionId && (
                  <Button variant="ghost" size="sm" icon="flag" onClick={() => setReportTarget({ id: q.questionId!, text: q.text })}>報告</Button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {reportTarget && <QuestionReportModal questionId={reportTarget.id} questionText={reportTarget.text} onClose={() => setReportTarget(null)} />}
    </>
  )
}
