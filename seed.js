const bcrypt = require('bcryptjs')
const { getDatabase, closeDatabase } = require('./config/database')

const seedData = {
  users: [
    { username: 'admin', password: 'admin123', nickname: '管理员' },
    { username: 'alice', password: '123456', nickname: 'Alice' },
    { username: 'bob', password: '123456', nickname: 'Bob' },
    { username: 'charlie', password: '123456', nickname: 'Charlie' },
    { username: 'diana', password: '123456', nickname: 'Diana' },
  ],
  rooms: [
    {
      name: '综合讨论',
      type: 'public',
      description: '欢迎来到综合讨论区，畅所欲言！',
      creator: 'admin',
    },
    {
      name: '技术交流',
      type: 'public',
      description: '技术相关话题讨论与分享',
      creator: 'admin',
    },
    {
      name: '生活杂谈',
      type: 'public',
      description: '分享生活中的点滴趣事',
      creator: 'alice',
    },
    {
      name: '项目协作',
      type: 'private',
      description: '团队项目协作空间',
      creator: 'admin',
    },
  ],
  messages: [
    {
      room: '综合讨论',
      user: 'admin',
      content: '欢迎来到 RealTimeChatHub 实时聊天平台！',
      type: 'text',
    },
    {
      room: '综合讨论',
      user: 'alice',
      content: '大家好！我是 Alice 😊',
      type: 'text',
    },
    {
      room: '综合讨论',
      user: 'bob',
      content: '这个平台看起来很棒！',
      type: 'text',
    },
    {
      room: '技术交流',
      user: 'admin',
      content: '欢迎大家分享技术经验和心得',
      type: 'text',
    },
    {
      room: '技术交流',
      user: 'charlie',
      content: '最近在学习 Node.js, 有什么好的学习资料推荐吗？',
      type: 'text',
    },
    {
      room: '技术交流',
      user: 'diana',
      content: '推荐阅读 Node.js 官方文档，非常详细',
      type: 'text',
    },
    {
      room: '生活杂谈',
      user: 'alice',
      content: '今天天气真好，适合出去走走 🌞',
      type: 'text',
    },
    {
      room: '生活杂谈',
      user: 'bob',
      content: '同感！打算周末去爬山',
      type: 'text',
    },
    {
      room: '综合讨论',
      user: 'charlie',
      content: '有人一起玩桌游吗？',
      type: 'text',
    },
    {
      room: '项目协作',
      user: 'admin',
      content: '请大家更新一下本周的任务进度',
      type: 'text',
    },
    {
      room: '项目协作',
      user: 'diana',
      content: '我这边前端页面基本完成了',
      type: 'text',
    },
    {
      room: '项目协作',
      user: 'bob',
      content: '后端API已经通过了单元测试',
      type: 'text',
    },
  ],
}

async function seed() {
  console.log('🌱 开始填充种子数据...')

  const db = getDatabase()

  db.prepare('DELETE FROM file_attachments').run()
  db.prepare('DELETE FROM messages').run()
  db.prepare('DELETE FROM room_members').run()
  db.prepare('DELETE FROM rooms').run()
  db.prepare('DELETE FROM users').run()

  const userMap = {}
  for (const user of seedData.users) {
    const hashedPassword = await bcrypt.hash(user.password, 10)
    const result = db
      .prepare(
        'INSERT INTO users (username, password, nickname, status) VALUES (?, ?, ?, ?)',
      )
      .run(user.username, hashedPassword, user.nickname, 'offline')
    userMap[user.username] = Number(result.lastInsertRowid)
    console.log(
      `  ✅ 创建用户: ${user.username} (ID: ${userMap[user.username]})`,
    )
  }

  const roomMap = {}
  for (const room of seedData.rooms) {
    const creatorId = userMap[room.creator]
    const result = db
      .prepare(
        'INSERT INTO rooms (name, type, description, created_by) VALUES (?, ?, ?, ?)',
      )
      .run(room.name, room.type, room.description, creatorId)
    roomMap[room.name] = Number(result.lastInsertRowid)

    db.prepare('INSERT INTO room_members (room_id, user_id) VALUES (?, ?)').run(
      roomMap[room.name],
      creatorId,
    )
    console.log(`  ✅ 创建房间: ${room.name} (类型: ${room.type})`)
  }

  const joinList = [
    ['综合讨论', 'alice'],
    ['综合讨论', 'bob'],
    ['综合讨论', 'charlie'],
    ['综合讨论', 'diana'],
    ['技术交流', 'alice'],
    ['技术交流', 'bob'],
    ['技术交流', 'charlie'],
    ['技术交流', 'diana'],
    ['生活杂谈', 'admin'],
    ['生活杂谈', 'bob'],
    ['生活杂谈', 'charlie'],
    ['生活杂谈', 'diana'],
    ['项目协作', 'alice'],
    ['项目协作', 'bob'],
    ['项目协作', 'charlie'],
    ['项目协作', 'diana'],
  ]

  for (const [roomName, username] of joinList) {
    db.prepare('INSERT INTO room_members (room_id, user_id) VALUES (?, ?)').run(
      roomMap[roomName],
      userMap[username],
    )
  }
  console.log(`  ✅ 完成房间成员关系设置`)

  for (const msg of seedData.messages) {
    db.prepare(
      'INSERT INTO messages (room_id, user_id, content, type) VALUES (?, ?, ?, ?)',
    ).run(roomMap[msg.room], userMap[msg.user], msg.content, msg.type)
  }
  console.log(`  ✅ 创建 ${seedData.messages.length} 条测试消息`)

  console.log('\n🎉 种子数据填充完成！')
  console.log('   默认管理员账号: admin / admin123')
  console.log('   普通用户账号: alice / 123456, bob / 123456')

  closeDatabase()
}

seed().catch((err) => {
  console.error('❌ 种子数据填充失败:', err)
  closeDatabase()
  process.exit(1)
})
