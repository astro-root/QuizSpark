import { useEffect, useState } from 'react'
import { useSocketContext } from '../context/SocketContext'
import { useNavigate } from 'react-router-dom'
import { Button, Icon } from './ui'

interface Props { onClose: () => void }

export default function MatchmakingModal({ onClose }: Props) {
  const { socket } = useSocketContext()
  const navigate = useNavigate()
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!socket) return
    socket.emit('join-queue')
    const onMatchFound = (roomId: string) => {
      onClose()
      navigate(`/room/${roomId}/game`)
    }
    socket.on('match-found', onMatchFound)
    return () => {
      socket.off('match-found', onMatchFound)
      socket.emit('leave-queue')
    }
  }, [socket])

  useEffect(() => {
    const t = setInterval(() => setElapsed(e => e + 1), 1000)
    return () => clearInterval(t)
  }, [])

  function cancel() {
    socket?.emit('leave-queue')
    onClose()
  }

  // Esc でキャンセル
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') cancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [socket])

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  return (
    <div className="qm qm--center">
      <div className="qm__box" role="dialog" aria-modal="true" aria-labelledby="mm-title">
        <span className="qm__spinner" aria-hidden="true"><Icon name="zap" size={56} strokeWidth={1.8} /></span>
        <h2 id="mm-title" style={{ fontSize: 22 }}>対戦相手を探しています</h2>
        <p>5○2× 30問形式</p>
        <p className="qm__timer" role="timer" aria-label={`待機時間 ${mm}分${ss}秒`}>{mm}:{ss}</p>
        <p style={{ fontSize: 12 }}>マッチ成立後、3秒で自動スタート</p>
        <Button variant="danger" size="lg" autoFocus onClick={cancel}>キャンセル</Button>
      </div>
    </div>
  )
}
