import { useEffect, useState } from 'react'
import { apiFetch } from '../../lib/api'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

const GENRES = ['文学','歴史','地理','公民','自然科学','言葉','芸能','スポーツ','漫アゲ','音楽','生活','ノンジャンル']

interface GenreStat { genre: string; correct: number; total: number; rate: number }

export default function GenreRadarTab({ userId }: { userId?: string }) {
  const [stats, setStats] = useState<GenreStat[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const url = userId ? `/api/question-history/genre?userId=${userId}` : '/api/question-history/genre'
    apiFetch(url).then(r => r.ok ? r.json() : []).then(setStats).finally(() => setLoading(false))
  }, [userId])

  if (loading) return <p className="qt-empty" role="status">読み込み中...</p>
  if (stats.every(s => s.total === 0)) return <p className="qt-empty">対戦履歴がありません</p>

  const rawData = GENRES.map(g => {
    const s = stats.find(x => x.genre === g)
    return { genre: g, 正答率: s ? Math.round(s.rate * 100) : 0, 問題数: s?.total ?? 0 }
  }).filter(d => d['問題数'] > 0)
  const data = rawData.length >= 3 ? rawData : [
    ...rawData,
    ...Array.from({ length: 3 - rawData.length }, (_, i) => ({ genre: `　${i}`, 正答率: 0, 問題数: 0 }))
  ]

  return (
    <div className="qt-card">
      <h2 style={{ textAlign: 'center' }}>ジャンル別正答率</h2>
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={data}>
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="genre" tick={{ fill: 'var(--muted)', fontSize: 11 }} />
          <Radar name="正答率" dataKey="正答率" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.3} />
          <Tooltip
            contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
            formatter={(v, _name, entry) => [`${v}% (${(entry.payload as { 問題数: number }).問題数}問)`, '正答率']}
          />
        </RadarChart>
      </ResponsiveContainer>
      <ul className="qt-genres" style={{ listStyle: 'none' }}>
        {rawData.map(d => (
          <li key={d.genre} className="qt-genre">
            <span style={{ color: 'var(--muted)' }}>{d.genre}</span>
            <b>{d['正答率']}%</b>
            <small>({d['問題数']}問)</small>
          </li>
        ))}
      </ul>
    </div>
  )
}
