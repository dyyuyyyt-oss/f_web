// 大厅卡片与管理员入口共享权限配置。路由保护仍由 ProtectedRoute 和服务端负责。
export const FEATURES = [
  {
    id: 'aibox',
    title: '角色工坊',
    desc: '定制角色的性格、声音与记忆',
    to: '/aibox',
    roles: ['user', 'admin'],
  },
  {
    id: 'chat',
    title: '对话中心',
    desc: '与 AI 角色单聊或群聊',
    to: '/chat',
    roles: ['user', 'admin'],
  },
  {
    id: 'tasks',
    title: '待办清单',
    desc: '安排日程，跟踪任务进度',
    to: '/tasks',
    roles: ['user', 'admin'],
  },
  {
    id: 'downloads',
    title: '资源下载',
    desc: '整合包、客户端与安装指南',
    to: '/downloads',
    roles: ['user', 'admin'],
  },
  {
    id: 'admin',
    title: '账号管理',
    to: '/admin',
    roles: ['admin'],
  },
]

export function visibleFeatures(role) {
  return FEATURES.filter(f => f.roles.includes(role))
}
