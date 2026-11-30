import { useEffect, useState } from 'react'
import { useSocketContext } from '../context/SocketContext'
import { Icon } from './ui'

export default function ConnectionBanner() {
  const { connected } = useSocketContext()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (connected) { setShow(false); return }
    // 3秒後にのみ表示(一時的な切断は無視)
    const t = setTimeout(() => setShow(true), 3000)
    return () => clearTimeout(t)
  }, [connected])

  if (!show) return null

  return (
    <div className="qs-toast" role="status" aria-live="polite">
      <Icon name="alert" size={16} />接続が切れました — 再接続中...
    </div>
  )
}
