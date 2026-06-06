const { useState, useRef } = React

function MessageInput({ roomId, onSendMessage }) {
  const [text, setText] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)
  const typingTimer = useRef(null)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onSendMessage(text, 'text')
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleFileSelect = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    try {
      const result = await api.files.upload(file)
      onSendMessage(result.file_name, 'file', [result])
    } catch (err) {
      alert('文件上传失败: ' + err.message)
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return React.createElement(
    'form',
    { className: 'input-area', onSubmit: handleSubmit },
    React.createElement('input', {
      type: 'file',
      ref: fileInputRef,
      onChange: handleFileSelect,
      style: { display: 'none' },
    }),
    React.createElement(
      'button',
      {
        type: 'button',
        className: 'file-upload-btn',
        onClick: () => fileInputRef.current && fileInputRef.current.click(),
        disabled: uploading,
        title: '发送文件',
      },
      uploading ? '⏳' : '📎',
    ),
    React.createElement('textarea', {
      placeholder: '输入消息... (Enter 发送, Shift+Enter 换行)',
      value: text,
      onChange: (e) => setText(e.target.value),
      onKeyDown: handleKeyDown,
      rows: 1,
    }),
    React.createElement(
      'button',
      {
        type: 'submit',
        className: 'send-btn',
        disabled: !text.trim(),
      },
      '➤',
    ),
  )
}
