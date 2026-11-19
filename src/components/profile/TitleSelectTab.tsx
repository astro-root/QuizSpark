import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { TITLES, getUnlockedTitles, getTitleById } from '../../lib/titles'
import { apiFetch } from '../../lib/api'
import { Button, Icon, type IconName } from '../ui'

type UpdateProfileWithTitle = (name: string, bio?: string, username?: string, titleId?: string) => Promise<unknown>

export default function TitleSelectTab({ stats }: { stats: { rate: number; total: number; wins: number; correct: number } }) {
  const { user, updateProfile } = useAuth()
  const unlocked = getUnlockedTitles(stats)
  const current = getTitleById(user?.titleId)
  const [selected, setSelected] = useState(current.id)
  const [saving, setSaving] = useState(false)
  const [ok, setOk] = useState(false)

  async function save() {
    setSaving(true)
    await apiFetch('/auth/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: user!.name, titleId: selected }) })
    await (updateProfile as unknown as UpdateProfileWithTitle)(user!.name, user!.bio, user!.username, selected)
    setSaving(false); setOk(true); setTimeout(() => setOk(false), 2000)
  }

  const categories: Array<{ key: 'rank' | 'achievement' | 'fun'; label: string; icon: IconName }> = [
    { key: 'rank', label: '段位', icon: 'trophy' },
    { key: 'achievement', label: '実績', icon: 'star' },
    { key: 'fun', label: 'ネタ', icon: 'smile' },
  ]

  return (
    <div className="qt" style={{ gap: 20 }}>
      <div className="qt-card qt-cur">
        <small>現在の称号</small>
        <b>{current.label}</b>
      </div>

      {categories.map(cat => (
        <section key={cat.key} aria-labelledby={`cat-${cat.key}`}>
          <h2 className="qt-cat" id={`cat-${cat.key}`}><Icon name={cat.icon} size={14} />{cat.label}</h2>
          <div className="qt-titles qt" role="radiogroup" aria-labelledby={`cat-${cat.key}`} style={{ gap: 8 }}>
            {TITLES.filter(t => t.category === cat.key).map(t => {
              const isUnlocked = unlocked.some(u => u.id === t.id)
              const isSelected = selected === t.id
              return (
                <button key={t.id} role="radio" aria-checked={isSelected} disabled={!isUnlocked} className="qt-title" onClick={() => setSelected(t.id)}>
                  <span><b>{t.label}</b><small>{t.description}</small></span>
                  {isSelected && <Icon name="check" size={18} strokeWidth={2.8} label="選択中" />}
                  {!isUnlocked && <Icon name="lock" size={16} label="未解放" />}
                </button>
              )
            })}
          </div>
        </section>
      ))}

      <Button variant="primary" size="lg" block onClick={save} disabled={saving}>
        {ok ? <><Icon name="check" size={18} />保存しました</> : saving ? '保存中...' : '称号を設定する'}
      </Button>
    </div>
  )
}
