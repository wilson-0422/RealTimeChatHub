const { useState, useEffect, useRef, useCallback } = React

function UserList({ members }) {
  return React.createElement(
    'div',
    { className: 'member-panel' },
    React.createElement('h3', null, `在线成员 (${members.length})`),
    React.createElement(
      'div',
      { className: 'member-list' },
      members.map((member) =>
        React.createElement(
          'div',
          { key: member.id, className: 'member-item' },
          React.createElement(
            'div',
            { className: 'member-avatar' },
            (member.nickname || member.username).charAt(0).toUpperCase(),
            React.createElement('span', {
              className: `status-dot ${member.status || 'offline'}`,
            }),
          ),
          React.createElement(
            'span',
            { className: 'member-name' },
            member.nickname || member.username,
          ),
        ),
      ),
    ),
  )
}
