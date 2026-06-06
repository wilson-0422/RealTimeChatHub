const { useEffect, useRef } = React

function MessageList({ messages, currentUser }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  const formatTime = (dateStr) => {
    const date = new Date(dateStr)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()
    const time = date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    })
    return isToday
      ? time
      : date.toLocaleString('zh-CN', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
  }

  const renderFileContent = (message) => {
    if (!message.attachments || message.attachments.length === 0) return null

    return message.attachments.map((att) => {
      if (att.mime_type && att.mime_type.startsWith('image/')) {
        return React.createElement('img', {
          key: att.id,
          className: 'message-image',
          src: att.file_path,
          alt: att.file_name,
        })
      }
      return React.createElement(
        'div',
        { key: att.id, className: 'message-file' },
        React.createElement('span', null, '📎'),
        React.createElement(
          'a',
          {
            href: att.file_path,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          att.file_name,
        ),
        React.createElement(
          'span',
          null,
          `(${(att.file_size / 1024).toFixed(1)}KB)`,
        ),
      )
    })
  }

  return React.createElement(
    'div',
    { className: 'messages-area' },
    messages.map((msg) => {
      const isOwn = msg.user_id === currentUser?.id
      return React.createElement(
        'div',
        {
          key: msg.id,
          className: `message ${isOwn ? 'own' : ''}`,
        },
        React.createElement(
          'div',
          { className: 'message-avatar' },
          (msg.nickname || msg.username).charAt(0).toUpperCase(),
        ),
        React.createElement(
          'div',
          { className: 'message-content' },
          React.createElement(
            'div',
            { className: 'message-header' },
            React.createElement(
              'span',
              { className: 'message-username' },
              msg.nickname || msg.username,
            ),
            React.createElement(
              'span',
              { className: 'message-time' },
              formatTime(msg.created_at),
            ),
          ),
          msg.content &&
            React.createElement(
              'div',
              { className: 'message-text' },
              msg.content,
            ),
          renderFileContent(msg),
        ),
      )
    }),
    React.createElement('div', { ref: bottomRef }),
  )
}
