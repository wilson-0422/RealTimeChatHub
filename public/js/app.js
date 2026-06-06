const { createRoot } = ReactDOM

;(function () {
  const token = localStorage.getItem('auth_token')
  const userStr = localStorage.getItem('user')

  if (!token || !userStr) {
    window.location.href = '/index.html'
    return
  }

  const currentUser = JSON.parse(userStr)

  const chatSocket = new ChatSocket(token, () => {})
  chatSocket.connect()

  const root = createRoot(document.getElementById('root'))
  root.render(React.createElement(ChatRoom, { chatSocket, currentUser }))

  window.addEventListener('beforeunload', () => {
    chatSocket.disconnect()
  })
})()
