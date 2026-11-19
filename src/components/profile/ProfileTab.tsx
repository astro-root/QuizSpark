import { apiFetch } from '../../lib/api'
import { useNavigate } from 'react-router-dom'
import { useState, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Avatar, Button, Icon } from '../ui'

export default function ProfileTab() {
  const { user, updateProfile, updateAvatar, deleteAvatar, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = !!user?.isAdmin
  const avatarRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(user?.name ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [username, setUsername] = useState(user?.username ?? '')
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)
  const [avatarUploading, setAvatarUploading] = useState(false)

  async function saveProfile() {
    setError(''); setOk(false)
    const err = await updateProfile(name, bio, username)
    if (err) setError(err)
    else { setOk(true); setTimeout(() => setOk(false), 2000) }
  }

  if (!user) return null
  return (
    <div className="qt">
      <button className="qt-avatar" aria-label={avatarUploading ? 'アップロード中' : 'アバター画像を変更'} onClick={() => avatarRef.current?.click()} disabled={avatarUploading}>
        <Avatar name={user.name} src={user.avatarUrl} size={80} />
        <span className="qt-avatar__cam"><Icon name={avatarUploading ? 'hourglass' : 'camera'} size={15} /></span>
      </button>
      {user.avatarUrl && (
        <Button variant="ghost" size="sm" icon="trash" style={{ alignSelf: 'center' }}
          onClick={async () => { if (confirm('アバターを削除しますか？')) await deleteAvatar() }}>アバターを削除</Button>
      )}
      <input ref={avatarRef} type="file" accept="image/*" hidden aria-hidden="true" tabIndex={-1}
        onChange={async e => {
          const file = e.target.files?.[0]; if (!file) return
          setAvatarUploading(true)
          await updateAvatar(file)
          setAvatarUploading(false)
          e.target.value = ''
        }} />

      <div className="qt-card">
        <div className="qt-form-grid">
          <label className="qt-field">
            <span>表示名</span>
            <input className="qt-input" value={name} onChange={e => setName(e.target.value)} autoComplete="nickname" onKeyDown={e => e.key === 'Enter' && saveProfile()} />
          </label>
          <div className="qt-field">
            <label htmlFor="pf-username"><span style={{ display: 'block', marginBottom: 8, fontSize: 11, fontWeight: 700, letterSpacing: 1, color: 'var(--muted)' }}>ユーザーID</span></label>
            <div className="qt-at">
              <span aria-hidden="true">@</span>
              <input id="pf-username" className="qt-input" value={username} onChange={e => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))} placeholder="username" autoComplete="username" />
            </div>
            <p className="qt-hint" style={{ textAlign: 'left', marginTop: 4 }}>3〜20文字、英数字・アンダースコアのみ</p>
          </div>
          <label className="qt-field qt-field--wide">
            <span>Bio</span>
            <textarea className="qt-input" value={bio} onChange={e => setBio(e.target.value)} rows={3} placeholder="自己紹介を書こう" />
          </label>
        </div>
        {error && <p className="qt-msg qt-msg--ng" role="alert">{error}</p>}
        {ok && <p className="qt-msg qt-msg--ok" role="status"><Icon name="check" size={16} />保存しました</p>}
        <Button variant="primary" size="lg" block onClick={saveProfile}>保存する</Button>
      </div>

      <div className="qt-actions">
        <Button icon="help" onClick={() => navigate('/help')}>ヘルプ</Button>
        <Button icon="mail" onClick={() => navigate('/contact')}>お問い合わせ</Button>
      </div>
      {isAdmin && <Button icon="settings" block onClick={() => navigate('/admin')}>管理者</Button>}
      <Button variant="danger" size="lg" block onClick={logout}>ログアウト</Button>
      <Button variant="ghost" block onClick={async () => {
        if (!confirm('アカウントを削除しますか？\nこの操作は取り消せません。すべてのデータが削除されます。')) return
        if (!confirm('本当に削除しますか？')) return
        await apiFetch('/auth/account', { method: 'DELETE' })
        window.location.href = '/'
      }}>アカウントを削除する</Button>
    </div>
  )
}
