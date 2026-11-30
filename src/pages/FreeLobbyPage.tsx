import AppHeader from '../components/AppHeader'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSocketContext } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'
import { Button, Card, Icon } from '../components/ui'
import { ruleShortName } from '../lib/ruleDefs'

export default function FreeLobbyPage() {
  const { user } = useAuth()
  const { createRoom, joinRoom, publicRooms } = useSocketContext()
  const navigate = useNavigate()
  const [roomIdInput, setRoomIdInput] = useState('')
  const [joinError, setJoinError] = useState('')
  const [creating, setCreating] = useState(false)

  const waitingRooms = publicRooms.filter(r => !r.phase || r.phase === 'lobby')
  const activeRooms = publicRooms.filter(r => r.phase && r.phase !== 'lobby' && r.phase !== 'finished')

  async function handleCreate() {
    if (!user) return
    setCreating(true)
    const roomId = await createRoom(user.name)
    navigate('/room/' + roomId)
  }

  async function handleJoin() {
    if (!user) return
    const id = roomIdInput.trim().toUpperCase()
    if (!id) return
    setJoinError('')
    const err = await joinRoom(id, user.name)
    if (err) { setJoinError(err); return }
    navigate('/room/' + id)
  }

  async function quickJoin(roomId: string) {
    if (!user) return
    const err = await joinRoom(roomId, user.name)
    if (!err) navigate('/room/' + roomId)
  }

  return (
    <div className="page">
      <AppHeader back title="フリーマッチ" />
      <main className="qf">
        <button className="qf-cta qf-cta--create" onClick={handleCreate} disabled={creating}>
          <Icon name="plus" size={28} strokeWidth={2.5} />
          <span><b>ルームを作る</b><small>設定はロビーで変更できます</small></span>
        </button>

        <Card className="qf-card">
          <h2><Icon name="key" size={16} style={{ color: 'var(--muted)' }} />Room IDで参加</h2>
          <div className="qf-join">
            <input className={`qf-id${joinError ? ' qf-id--ng' : ''}`} value={roomIdInput} aria-label="ルームID" aria-invalid={!!joinError}
              onChange={e => { setRoomIdInput(e.target.value.toUpperCase()); setJoinError('') }}
              onKeyDown={e => e.key === 'Enter' && handleJoin()} placeholder="6桁のRoom ID" maxLength={6} autoCapitalize="characters" autoComplete="off" />
            <Button variant="primary" onClick={handleJoin}>参加</Button>
          </div>
          {joinError && <p className="qf-error" role="alert">{joinError}</p>}
        </Card>

        {waitingRooms.length > 0 && (
          <Card className="qf-card" aria-label="待機中のルーム">
            <h2><Icon name="clock" size={16} style={{ color: 'var(--correct)' }} />待機中のルーム<span className="qf-count qf-count--wait">{waitingRooms.length}</span></h2>
            <ul className="qf-list">
              {waitingRooms.map(room => (
                <li key={room.id} className="qf-room">
                  <div>
                    <b>{room.hostName}のルーム</b>
                    <small>{ruleShortName(room.ruleId)} · {room.playerCount}人 · {room.questionCount}問</small>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => quickJoin(room.id)}>参加</Button>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {activeRooms.length > 0 && (
          <Card className="qf-card" aria-label="対戦中のルーム">
            <h2><Icon name="swords" size={16} style={{ color: 'var(--buzz)' }} />対戦中のルーム<span className="qf-count qf-count--live">{activeRooms.length}</span></h2>
            <ul className="qf-list">
              {activeRooms.map(room => (
                <li key={room.id} className="qf-room qf-room--live">
                  <div>
                    <b>{room.hostName}のルーム</b>
                    <small>{ruleShortName(room.ruleId)} · {room.playerCount}人 · 対戦中</small>
                  </div>
                  <span className="qs-chip qs-chip--lose">観戦不可</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </main>
    </div>
  )
}
