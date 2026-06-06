const { useState, useEffect, useCallback, useRef } = React

function ChatRoom({ chatSocket, currentUser }) {
  const [rooms, setRooms] = useState([])
  const [activeRoom, setActiveRoom] = useState(null)
  const [messages, setMessages] = useState([])
  const [members, setMembers] = useState([])
  const [typingUsers, setTypingUsers] = useState({})
  const [loading, setLoading] = useState(false)

  const loadRooms = useCallback(async () => {
    try {
      const [publicRooms, myRooms] = await Promise.all([
        api.rooms.listPublic(),
        api.rooms.myRooms(),
      ])

      const roomMap = new Map()
      myRooms.forEach((r) => roomMap.set(r.id, r))
      publicRooms.forEach((r) => {
        if (!roomMap.has(r.id)) roomMap.set(r.id, r)
      })

      setRooms(Array.from(roomMap.values()))
    } catch (err) {
      console.error('加载房间失败:', err)
    }
  }, [])

  const handleSelectRoom = useCallback(
    async (room) => {
      setLoading(true)
      try {
        setActiveRoom(room)
        chatSocket.joinRoom(room.id)

        const msgs = await api.messages.list(room.id)
        setMessages(msgs)

        const membersList = await api.rooms.members(room.id)
        setMembers(membersList)
      } catch (err) {
        console.error('加载房间消息失败:', err)
      } finally {
        setLoading(false)
      }
    },
    [chatSocket],
  )

  const handleSendMessage = useCallback(
    async (content, type, attachments) => {
      try {
        const formData = new FormData()
        formData.append('content', content)
        formData.append('type', type)
        if (attachments) {
          attachments.forEach((att) => {
            formData.append('file_paths', JSON.stringify(att))
          })
        }
        await api.messages.send(activeRoom.id, formData)
      } catch (err) {
        console.error('发送消息失败:', err)
        chatSocket.sendMessage(activeRoom.id, content, type)
      }
    },
    [activeRoom, chatSocket],
  )

  useEffect(() => {
    loadRooms()
  }, [loadRooms])

  useEffect(() => {
    if (!chatSocket) return

    const handleEvent = (type, data) => {
      switch (type) {
        case 'new_message':
          setMessages((prev) => [...prev, data])
          break
        case 'room_members':
          setMembers(data)
          break
        case 'user_typing': {
          const { user, typing } = data
          setTypingUsers((prev) => {
            const next = { ...prev }
            if (typing) {
              next[user.id] = user
            } else {
              delete next[user.id]
            }
            return next
          })
          break
        }
        case 'user_joined':
          loadRooms()
          break
        case 'user_left':
          loadRooms()
          break
        default:
          break
      }
    }

    chatSocket.onEvent = handleEvent
  }, [chatSocket, loadRooms])

  const typingText =
    Object.keys(typingUsers).length > 0
      ? `${Object.values(typingUsers)
          .map((u) => u.nickname || u.username)
          .join(', ')} 正在输入...`
      : ''

  return React.createElement(
    'div',
    { className: 'chat-container' },
    React.createElement(RoomList, {
      rooms,
      activeRoom: activeRoom?.id,
      onSelectRoom: handleSelectRoom,
      onCreateRoom: loadRooms,
    }),
    activeRoom
      ? React.createElement(
          'div',
          { className: 'chat-main' },
          React.createElement(
            'div',
            { className: 'chat-header' },
            React.createElement(
              'div',
              null,
              React.createElement(
                'h3',
                null,
                (activeRoom.type === 'private' ? '🔒 ' : '# ') +
                  activeRoom.name,
              ),
              activeRoom.description &&
                React.createElement(
                  'p',
                  { className: 'room-description' },
                  activeRoom.description,
                ),
            ),
            React.createElement(
              'span',
              { className: 'member-count' },
              `${members.length} 人在线`,
            ),
          ),
          loading
            ? React.createElement(
                'div',
                { className: 'welcome-screen' },
                React.createElement('p', null, '加载中...'),
              )
            : React.createElement(MessageList, { messages, currentUser }),
          React.createElement(
            'div',
            { className: 'typing-indicator' },
            typingText,
          ),
          React.createElement(MessageInput, {
            roomId: activeRoom.id,
            onSendMessage: handleSendMessage,
          }),
        )
      : React.createElement(
          'div',
          { className: 'welcome-screen' },
          React.createElement('div', { className: 'welcome-icon' }, '💬'),
          React.createElement('h2', null, '欢迎来到 RealTimeChatHub'),
          React.createElement('p', null, '选择一个房间开始聊天吧！'),
        ),
    activeRoom && React.createElement(UserList, { members }),
  )
}
