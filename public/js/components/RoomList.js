const { useState, useEffect } = React

function RoomList({
  rooms,
  activeRoom,
  onSelectRoom,
  onJoinRoom,
  onCreateRoom,
}) {
  const [showModal, setShowModal] = useState(false)
  const [roomName, setRoomName] = useState('')
  const [roomType, setRoomType] = useState('public')
  const [roomDescription, setRoomDescription] = useState('')
  const [error, setError] = useState('')

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')

    try {
      await api.rooms.create({
        name: roomName,
        type: roomType,
        description: roomDescription,
      })
      setShowModal(false)
      setRoomName('')
      setRoomDescription('')
      if (onCreateRoom) onCreateRoom()
    } catch (err) {
      setError(err.message)
    }
  }

  return React.createElement(
    'div',
    { className: 'sidebar' },
    React.createElement(
      'div',
      { className: 'sidebar-header' },
      React.createElement('h2', null, 'ChatHub'),
      React.createElement(
        'button',
        {
          className: 'logout-btn',
          onClick: () => {
            localStorage.removeItem('auth_token')
            localStorage.removeItem('user')
            window.location.href = '/index.html'
          },
        },
        '退出',
      ),
    ),
    React.createElement(
      'div',
      { className: 'room-section' },
      React.createElement('h3', null, ' 聊天房间'),
      rooms.map((room) =>
        React.createElement(
          'div',
          {
            key: room.id,
            className: `room-item ${activeRoom === room.id ? 'active' : ''}`,
            onClick: () =>
              onSelectRoom ? onSelectRoom(room) : onJoinRoom(room),
          },
          React.createElement(
            'span',
            { className: 'room-icon' },
            room.type === 'private' ? '🔒' : '#',
          ),
          React.createElement('span', { className: 'room-name' }, room.name),
          React.createElement(
            'span',
            { className: 'room-badge' },
            room.member_count || 0,
          ),
        ),
      ),
    ),
    React.createElement(
      'button',
      {
        className: 'create-room-btn',
        onClick: () => setShowModal(true),
      },
      '+ 创建房间',
    ),

    showModal &&
      React.createElement(
        'div',
        { className: 'modal-overlay', onClick: () => setShowModal(false) },
        React.createElement(
          'div',
          { className: 'modal', onClick: (e) => e.stopPropagation() },
          React.createElement('h3', null, '创建新房间'),
          error &&
            React.createElement('div', { className: 'error-message' }, error),
          React.createElement(
            'form',
            { onSubmit: handleCreate },
            React.createElement(
              'div',
              { className: 'form-group' },
              React.createElement('label', null, '房间名称'),
              React.createElement('input', {
                type: 'text',
                placeholder: '请输入房间名称',
                value: roomName,
                onChange: (e) => setRoomName(e.target.value),
                required: true,
              }),
            ),
            React.createElement(
              'div',
              { className: 'form-group' },
              React.createElement('label', null, '房间类型'),
              React.createElement(
                'select',
                {
                  value: roomType,
                  onChange: (e) => setRoomType(e.target.value),
                },
                React.createElement('option', { value: 'public' }, '公共房间'),
                React.createElement('option', { value: 'private' }, '私密房间'),
              ),
            ),
            React.createElement(
              'div',
              { className: 'form-group' },
              React.createElement('label', null, '房间描述'),
              React.createElement('input', {
                type: 'text',
                placeholder: '房间描述（可选）',
                value: roomDescription,
                onChange: (e) => setRoomDescription(e.target.value),
              }),
            ),
            React.createElement(
              'div',
              { className: 'modal-actions' },
              React.createElement(
                'button',
                {
                  type: 'button',
                  className: 'btn btn-secondary',
                  onClick: () => setShowModal(false),
                },
                '取消',
              ),
              React.createElement(
                'button',
                {
                  type: 'submit',
                  className: 'btn btn-primary',
                },
                '创建',
              ),
            ),
          ),
        ),
      ),
  )
}
