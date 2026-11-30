import { apiFetch } from '../lib/api'
import AppHeader from '../components/AppHeader'
import { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useSocketContext } from '../context/SocketContext'
import RoomChat from '../components/RoomChat'
import { Avatar, Button, Card, Chip, Icon } from '../components/ui'
import { RULE_DEFS, buildDefaultParams } from '../lib/ruleDefs'
import type { GameSettings, RuleId } from '../types'

export default function LobbyPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const { roomState, myId, startGame, updateSettings, syncState } = useSocketContext()
  const navigate = useNavigate()
  const [local, setLocal] = useState<GameSettings>({ ruleId: 'mon', ruleParams: { m: 5, n: 2 }, questionCount: 10, winnerCount: 1, loserCount: 0, isPublic: false, questionSetId: null })
  const [synced, setSynced] = useState(false)
  const [copied, setCopied] = useState<'id' | 'url' | null>(null)
  const [showPublicWarn, setShowPublicWarn] = useState(false)
  const [showSettings, setShowSettings] = useState(true)
  const [sets, setSets] = useState<{ id: string; name: string; _count: { items: number } }[]>([])

  useEffect(() => {
    if (roomId) syncState(roomId)
  }, [roomId])

  useEffect(() => {
    apiFetch('/api/question-sets').then(r => r.ok ? r.json() : []).then(setSets).catch(() => {})
  }, [])

  useEffect(() => {
    if (roomState?.settings && !synced) {
      const pending = sessionStorage.getItem('pendingRoomSettings')
      if (pending && roomState.hostId === myId) {
        try {
          const s = JSON.parse(pending)
          const merged = { ...roomState.settings, ...s }
          setLocal(merged)
          // 修正: 以前は引数を 2 つ渡していて、設定の代わりにルーム ID が送られていた
          updateSettings(merged)
          sessionStorage.removeItem('pendingRoomSettings')
        } catch { /* 壊れた保存値は無視する */ }
      } else {
        setLocal(roomState.settings)
      }
      setSynced(true)
    }
  }, [roomState?.settings, synced])

  useEffect(() => {
    if (roomState?.phase === 'question' || roomState?.phase === 'answering' || roomState?.phase === 'result')
      navigate('/room/' + roomId + '/game', { replace: true })
  }, [roomState?.phase, roomId, navigate])

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/?join=${roomState?.id ?? ''}` : ''
  const shareText = `QuizSparkで早押しクイズ対戦！ルームID: ${roomState?.id ?? ''}`

  const copy = useCallback((what: 'id' | 'url') => {
    const text = what === 'id' ? (roomState?.id ?? '') : shareUrl
    navigator.clipboard.writeText(text).then(() => {
      setCopied(what); setTimeout(() => setCopied(null), 2000)
    }).catch(() => { /* クリップボードが使えない環境(http など)では何もしない */ })
  }, [roomState?.id, shareUrl])

  function shareTwitter() { window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`) }
  function shareLine() { window.open(`https://line.me/R/msg/text/?${encodeURIComponent(shareText + '\n' + shareUrl)}`) }
  function shareNative() {
    if (navigator.share) navigator.share({ title: 'QuizSpark', text: shareText, url: shareUrl }).catch(() => {})
    else copy('url')
  }

  useEffect(() => {
    if (!showPublicWarn) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowPublicWarn(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showPublicWarn])

  if (!roomState) return <div className="qg-center" role="status" style={{ color: 'var(--muted)' }}>接続中...</div>

  const isHost = roomState.hostId === myId
  const currentRule = RULE_DEFS.find(r => r.id === local.ruleId) ?? RULE_DEFS[0]
  const code = roomState.id ?? ''

  function emit(next: GameSettings) { setLocal(next); if (isHost) updateSettings(next) }
  function onRule(id: RuleId) { emit({ ...local, ruleId: id, ruleParams: buildDefaultParams(id) }) }
  function onParam(key: string, val: number) { emit({ ...local, ruleParams: { ...local.ruleParams, [key]: val } }) }
  function onField(f: keyof GameSettings, val: number) { emit({ ...local, [f]: val }) }

  return (
    <div className="page" style={{ minHeight: '100dvh' }}>
      <AppHeader back title="ルームロビー" />

      <main className="ql">
        <div className="ql__col">
          <Card className="ql-id">
            <p className="ql-id__label">ROOM ID</p>
            <p className="ql-id__code" aria-label={`ルームID ${code.split('').join(' ')}`}>{code.slice(0, 3)}<span style={{ opacity: .3 }}> </span>{code.slice(3)}</p>
            <p className="ql-id__note">0・O・1・I・L は使用していません</p>

            <div className="ql-share">
              <Button variant={copied === 'id' ? 'primary' : 'secondary'} icon={copied === 'id' ? 'check' : 'clipboard'} onClick={() => copy('id')}>
                {copied === 'id' ? 'コピー済み' : 'IDをコピー'}
              </Button>
              <Button className="ql-x" onClick={shareTwitter}>X でシェア</Button>
              <Button className="ql-line" onClick={shareLine}>LINE</Button>
              {'share' in navigator && <Button icon="external" onClick={shareNative}>その他</Button>}
            </div>
            <div className="ql-url">
              <span>{shareUrl}</span>
              <Button variant="ghost" size="sm" onClick={() => copy('url')}>{copied === 'url' ? 'コピー済み' : 'URLをコピー'}</Button>
            </div>
            <span className="qs-sr" role="status">{copied ? 'コピーしました' : ''}</span>
          </Card>

          <Card className="ql-players" aria-label="参加者">
            <h2>参加者<small>{roomState.players.length}人</small></h2>
            <ul style={{ listStyle: 'none', marginTop: 8 }}>
              {roomState.players.map(p => (
                <li key={p.id} className={`ql-player${p.id === myId ? ' ql-player--me' : ''}`}>
                  <Avatar name={p.name} size={32} />
                  <span>{p.name}</span>
                  {p.isHost && <Chip tone="gold">HOST</Chip>}
                  {p.id === myId && !p.isHost && <Chip>YOU</Chip>}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="ql__col">
          <Card className="ql-settings" padded={false}>
            <button className="ql-settings__head" aria-expanded={showSettings} aria-controls="lobby-settings" onClick={() => setShowSettings(v => !v)}>
              <span>ゲーム設定</span>
              <span>{showSettings ? '閉じる' : '開く'}<Icon name={showSettings ? 'chevron-up' : 'chevron-down'} size={16} /></span>
            </button>
            {showSettings && (
              <div className="ql-settings__body" id="lobby-settings">
                {!isHost && <p className="qt-hint" style={{ padding: '10px 0 2px' }}>設定を変更できるのはホストだけです</p>}
                <Row label="ルール" id="set-rule">
                  <select id="set-rule" className="ql-input" disabled={!isHost} value={local.ruleId} onChange={e => onRule(e.target.value as RuleId)}>
                    {RULE_DEFS.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </Row>
                {currentRule.params.map(param => (
                  <Row key={param.key} label={param.label} id={`set-p-${param.key}`}>
                    <input id={`set-p-${param.key}`} className="ql-input" type="number" inputMode="numeric" disabled={!isHost}
                      value={local.ruleParams[param.key] ?? param.def}
                      onChange={e => onParam(param.key, Number(e.target.value))}
                      onKeyDown={e => e.key === 'Enter' && isHost && startGame()} />
                  </Row>
                ))}
                <Row label="問題数" id="set-count">
                  <select id="set-count" className="ql-input" disabled={!isHost} value={local.questionCount} onChange={e => onField('questionCount', Number(e.target.value))}>
                    {Array.from({ length: 10 }, (_, i) => (i + 1) * 10).map(n => <option key={n} value={n}>{n}問</option>)}
                  </select>
                </Row>
                <Row label="勝ち抜け人数で終了" id="set-winner">
                  <select id="set-winner" className="ql-input" disabled={!isHost} value={local.winnerCount} onChange={e => onField('winnerCount', Number(e.target.value))}>
                    <option value={0}>なし</option>
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}人</option>)}
                  </select>
                </Row>
                <Row label="公開ルーム">
                  <label className="ql-check">
                    <input type="checkbox" disabled={!isHost} checked={!!local.isPublic}
                      onChange={e => { if (e.target.checked) setShowPublicWarn(true); else emit({ ...local, isPublic: false }) }} />
                    <span>誰でも参加可能にする</span>
                  </label>
                </Row>
                <Row label="問題セット" id="set-qset">
                  <select id="set-qset" className="ql-input" disabled={!isHost} value={local.questionSetId ?? ''} onChange={e => emit({ ...local, questionSetId: e.target.value || null })}>
                    <option value="">全問題からランダム</option>
                    {sets.map(s => <option key={s.id} value={s.id}>{s.name}({s._count.items}問)</option>)}
                  </select>
                </Row>
                <Row label="失格人数で終了" id="set-loser">
                  <select id="set-loser" className="ql-input" disabled={!isHost} value={local.loserCount} onChange={e => onField('loserCount', Number(e.target.value))}>
                    <option value={0}>なし</option>
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}人</option>)}
                  </select>
                </Row>
              </div>
            )}
          </Card>
        </div>
      </main>

      <div className="ql-startbar">
        {isHost ? (
          <Button variant="buzz" size="lg" block icon="play" onClick={startGame}>ゲームスタート</Button>
        ) : (
          <div className="ql-wait" role="status"><span className="qs-dot-live" aria-hidden="true" />ホストの開始を待っています</div>
        )}
      </div>

      <RoomChat myId={myId} />

      {showPublicWarn && (
        <div className="qm" onClick={e => { if (e.target === e.currentTarget) setShowPublicWarn(false) }}>
          <div className="qm__box" role="alertdialog" aria-modal="true" aria-labelledby="pub-title" aria-describedby="pub-desc">
            <h2 id="pub-title"><Icon name="alert" size={20} style={{ color: 'var(--gold)' }} />公開ルームにしますか?</h2>
            <p id="pub-desc">誰でも参加できる状態になります。見知らぬユーザーが参加する可能性があります。</p>
            <div className="qm__actions">
              <Button autoFocus onClick={() => setShowPublicWarn(false)}>キャンセル</Button>
              <Button variant="danger" onClick={() => { emit({ ...local, isPublic: true }); setShowPublicWarn(false) }}>公開にする</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, id, children }: { label: string; id?: string; children: React.ReactNode }) {
  return (
    <div className="ql-row">
      {id ? <label htmlFor={id}>{label}</label> : <span>{label}</span>}
      <div>{children}</div>
    </div>
  )
}
