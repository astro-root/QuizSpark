import AppHeader from '../components/AppHeader'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSocketContext } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'
import MatchmakingModal from '../components/MatchmakingModal'
import { Button, Card, Icon } from '../components/ui'

export default function MatchPage() {
  const { createRoom, joinRoom, connected } = useSocketContext()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'create' | 'join'>('create')
  const [name, setName] = useState(user?.name ?? '')
  const [roomId, setRoomId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showMatchmaking, setShowMatchmaking] = useState(false)

  async function handleCreate() {
    const n = name.trim(); if (!n) { setError('名前を入力してください'); return }
    setLoading(true); setError('')
    const id = await createRoom(n); navigate('/room/' + id)
  }
  async function handleJoin() {
    const n = name.trim(), rid = roomId.trim().toUpperCase()
    if (!n) { setError('名前を入力してください'); return }
    if (!rid) { setError('ルームIDを入力してください'); return }
    setLoading(true); setError('')
    const err = await joinRoom(rid, n)
    if (err) { setError(err); setLoading(false) } else navigate('/room/' + rid)
  }

  return (
    <div className="page">
      <AppHeader title="対戦" />
      <main className="qf">
        <button className="qf-cta qf-cta--random" onClick={() => setShowMatchmaking(true)}>
          <Icon name="dice" size={30} />
          <span><b>ランダムマッチ</b><small>5○2× · 30問 · 自動マッチング</small></span>
        </button>

        <Card className="qf-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ marginBottom: 0 }}><Icon name="home" size={18} />フリーマッチ</h2>

          <label className="qf-field">
            <span>ニックネーム</span>
            <input className="qf-input" value={name} onChange={e => setName(e.target.value)} maxLength={12} placeholder="名前を入力" autoComplete="nickname"
              onKeyDown={e => e.key === 'Enter' && (tab === 'create' ? handleCreate() : handleJoin())} />
          </label>

          <div className="qf-tabs" role="tablist" aria-label="ルームの作成と参加">
            <button role="tab" data-tab="create" aria-selected={tab === 'create'} onClick={() => { setTab('create'); setError('') }}><Icon name="plus" size={16} />ルーム作成</button>
            <button role="tab" data-tab="join" aria-selected={tab === 'join'} onClick={() => { setTab('join'); setError('') }}><Icon name="arrow-right" size={16} />ルーム参加</button>
          </div>

          {tab === 'join' && (
            <label className="qf-field">
              <span>ルームID</span>
              <input className="qf-input qf-input--code" value={roomId} onChange={e => setRoomId(e.target.value.toUpperCase())} maxLength={6} placeholder="XXXXXX" autoCapitalize="characters" autoComplete="off"
                onKeyDown={e => e.key === 'Enter' && handleJoin()} />
              <p className="qt-hint" style={{ textAlign: 'left', marginTop: 6 }}>0・O・1・I・L は使用していません</p>
            </label>
          )}

          {error && <p className="qt-msg qt-msg--ng" role="alert" style={{ marginBottom: 0 }}>{error}</p>}

          <Button variant={tab === 'create' ? 'primary' : 'buzz'} size="lg" block disabled={loading || !connected}
            icon={tab === 'create' ? 'zap' : 'arrow-right'} onClick={tab === 'create' ? handleCreate : handleJoin}>
            {tab === 'create' ? 'ルームを作成' : '入室する'}
          </Button>
          {!connected && <p className="qt-hint" role="status">サーバーに接続中です...</p>}
        </Card>
      </main>

      {showMatchmaking && <MatchmakingModal onClose={() => setShowMatchmaking(false)} />}
    </div>
  )
}
