const { useState } = React

function LoginForm() {
  const [tab, setTab] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (tab === 'login') {
        const result = await api.auth.login({ username, password })
        localStorage.setItem('auth_token', result.token)
        localStorage.setItem('user', JSON.stringify(result.user))
        window.location.href = '/chat.html'
      } else {
        const result = await api.auth.register({ username, password, nickname })
        localStorage.setItem('auth_token', result.token)
        localStorage.setItem('user', JSON.stringify(result.user))
        window.location.href = '/chat.html'
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return React.createElement(
    'div',
    { className: 'auth-container' },
    React.createElement(
      'div',
      { className: 'auth-card' },
      React.createElement('h1', null, 'RealTimeChatHub'),
      React.createElement('p', { className: 'subtitle' }, '实时聊天，连接你我'),
      React.createElement(
        'div',
        { className: 'auth-tabs' },
        React.createElement(
          'button',
          {
            className: `auth-tab ${tab === 'login' ? 'active' : ''}`,
            onClick: () => {
              setTab('login')
              setError('')
            },
          },
          '登录',
        ),
        React.createElement(
          'button',
          {
            className: `auth-tab ${tab === 'register' ? 'active' : ''}`,
            onClick: () => {
              setTab('register')
              setError('')
            },
          },
          '注册',
        ),
      ),
      error &&
        React.createElement('div', { className: 'error-message' }, error),
      React.createElement(
        'form',
        { onSubmit: handleSubmit },
        React.createElement(
          'div',
          { className: 'form-group' },
          React.createElement('label', null, '用户名'),
          React.createElement('input', {
            type: 'text',
            placeholder: '请输入用户名',
            value: username,
            onChange: (e) => setUsername(e.target.value),
            required: true,
            minLength: 3,
          }),
        ),
        tab === 'register' &&
          React.createElement(
            'div',
            { className: 'form-group' },
            React.createElement('label', null, '昵称'),
            React.createElement('input', {
              type: 'text',
              placeholder: '请输入昵称',
              value: nickname,
              onChange: (e) => setNickname(e.target.value),
              required: true,
            }),
          ),
        React.createElement(
          'div',
          { className: 'form-group' },
          React.createElement('label', null, '密码'),
          React.createElement('input', {
            type: 'password',
            placeholder: '请输入密码',
            value: password,
            onChange: (e) => setPassword(e.target.value),
            required: true,
            minLength: 6,
          }),
        ),
        React.createElement(
          'button',
          {
            type: 'submit',
            className: 'btn btn-primary',
            disabled: loading,
          },
          loading ? '处理中...' : tab === 'login' ? '登录' : '注册',
        ),
      ),
    ),
  )
}
