import { useEffect, useRef, useState } from "react"

export default function App() {
  const [username, setUsername] = useState("")
  const [joined, setJoined] = useState(false)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState("")
  const ws = useRef(null)

  useEffect(() => {
    if (!joined) return
    ws.current = new WebSocket(`ws://localhost:8000/ws/${username}`)
    ws.current.onmessage = (e) => setMessages((prev) => [...prev, JSON.parse(e.data)])
    return () => ws.current.close()
  }, [joined])

  const send = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    ws.current.send(JSON.stringify({ text }))
    setText("")
  }

  if (!joined) {
    return (
      <form style={{ padding: 40 }} onSubmit={(e) => { e.preventDefault(); if (username.trim()) setJoined(true) }}>
        <h1>Вход в чат</h1>
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Ваше имя" />
        <button>Войти</button>
      </form>
    )
  }

  return (
    <div style={{ fontFamily: "sans-serif", padding: 40 }}>
      <h1>Чат — {username}</h1>
      <div style={{ border: "1px solid #ccc", height: 300, overflowY: "auto", padding: 10 }}>
        {messages.map((m, i) =>
          m.type === "system" ? (
            <p key={i} style={{ fontStyle: "italic", color: "gray" }}>[{m.timestamp}] {m.text}</p>
          ) : (
            <p key={i}>[{m.timestamp}] <b>{m.username}:</b> {m.text}</p>
          )
        )}
      </div>
      <form onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Сообщение" />
        <button>Отправить</button>
      </form>
    </div>
  )
}
