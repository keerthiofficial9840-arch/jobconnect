
import { useEffect, useState } from 'react'
import { apiRequest } from './api'
import './Messages.css'

function Messages() {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [sending, setSending] = useState(false)

  const token = localStorage.getItem('token')
  const currentUserId = Number(localStorage.getItem('userId'))

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const result = await apiRequest('/users', 'GET', null, token)
        setUsers(Array.isArray(result) ? result : [])
      } catch (error) {
        console.error('Unable to load users:', error)
      }
    }

    loadUsers()
  }, [token])

  const loadMessages = async (user) => {
    setSelectedUser(user)
    setLoading(true)

    try {
      const result = await apiRequest(
        `/messages/${user.id}`,
        'GET',
        null,
        token
      )
      setMessages(Array.isArray(result) ? result : [])
    } catch (error) {
      alert('Unable to load messages: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (e) => {
    e.preventDefault()

    if (!newMessage.trim() || !selectedUser) return

    setSending(true)

    try {
      await apiRequest(
        `/messages/${selectedUser.id}`,
        'POST',
        { content: newMessage.trim() },
        token
      )

      setNewMessage('')
      await loadMessages(selectedUser)
    } catch (error) {
      alert('Unable to send message: ' + error.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="messages-page">
      <div className="messages-sidebar">
        <h2>Messages</h2>

        {users.length === 0 && (
          <p className="no-users">No users available</p>
        )}

        {users
          .filter(user => Number(user.id) !== currentUserId)
          .map(user => (
            <button
              key={user.id}
              className={`chat-user ${
                selectedUser?.id === user.id ? 'active' : ''
              }`}
              onClick={() => loadMessages(user)}
            >
              <div className="chat-avatar">
                {user.fullname?.charAt(0) || 'U'}
              </div>

              <div>
                <strong>{user.fullname}</strong>
                <small>{user.role}</small>
              </div>
            </button>
          ))}
      </div>

      <div className="messages-chat">
        {!selectedUser ? (
          <div className="empty-chat">
            <h2>Welcome to JobConnect Chat</h2>
            <p>Select a user to start a conversation.</p>
          </div>
        ) : (
          <>
            <div className="chat-header">
              <h3>{selectedUser.fullname}</h3>
              <small>{selectedUser.role}</small>
            </div>

            <div className="chat-messages">
              {loading ? (
                <p>Loading messages...</p>
              ) : messages.length === 0 ? (
                <p className="empty-message">
                  Start your conversation!
                </p>
              ) : (
                messages.map(message => {
                  const isSender =
                    Number(message.senderId) === currentUserId

                  return (
                    <div
                      key={message.id}
                      className={`message-row ${
                        isSender ? 'sent-row' : 'received-row'
                      }`}
                    >
                      <div
                        className={`message-bubble ${
                          isSender ? 'sent' : 'received'
                        }`}
                      >
                        <p>{message.content}</p>
                        <small>
                          {new Date(message.sentAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </small>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <form className="chat-input" onSubmit={sendMessage}>
              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
              />

              <button type="submit" disabled={sending || !newMessage.trim()}>
                {sending ? 'Sending...' : '➤'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

export default Messages
