import type { User, Class, Student, Homework, Submission, Message, Statistics, ApiResponse, PageResult, LoginForm } from '@/types'
import dayjs from 'dayjs'

const mockUsers: User[] = [
  { id: 1, username: 'admin', name: '管理员', role: 'admin', email: 'admin@school.com', phone: '13800138000' },
  { id: 2, username: 'teacher1', name: '张老师', role: 'teacher', email: 'teacher1@school.com', phone: '13800138001' },
  { id: 3, username: 'teacher2', name: '李老师', role: 'teacher', email: 'teacher2@school.com', phone: '13800138002' }
]

const mockClasses: Class[] = [
  { id: 1, name: '高一(1)班', grade: '高一', teacherId: 2, teacherName: '张老师', studentCount: 45, createTime: '2024-01-01 08:00:00' },
  { id: 2, name: '高一(2)班', grade: '高一', teacherId: 2, teacherName: '张老师', studentCount: 42, createTime: '2024-01-02 08:00:00' },
  { id: 3, name: '高一(3)班', grade: '高一', teacherId: 3, teacherName: '李老师', studentCount: 40, createTime: '2024-01-03 08:00:00' },
  { id: 4, name: '高二(1)班', grade: '高二', teacherId: 2, teacherName: '张老师', studentCount: 38, createTime: '2024-01-04 08:00:00' }
]

const mockStudents: Student[] = Array.from({ length: 50 }, (_, i) => ({
  id: i + 1,
  name: `学生${i + 1}`,
  studentNo: `2024${String(i + 1).padStart(6, '0')}`,
  classId: (i % 4) + 1,
  className: mockClasses[i % 4].name,
  gender: i % 2 === 0 ? 'male' : 'female',
  email: `student${i + 1}@school.com`,
  createTime: `2024-01-0${(i % 9) + 1} 08:00:00`
}))

const mockHomeworks: Homework[] = [
  {
    id: 1,
    title: '第一章数学作业',
    description: '完成课本P15-P20的练习题',
    classId: 1,
    className: '高一(1)班',
    totalScore: 100,
    deadline: dayjs().add(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
    status: 'published',
    createTime: '2024-04-20 10:00:00',
    updateTime: '2024-04-20 10:00:00',
    questions: [
      { id: 1, type: 'single_choice', content: '1 + 1 = ?', options: ['1', '2', '3', '4'], score: 10, answer: 'B' },
      { id: 2, type: 'single_choice', content: '2 × 3 = ?', options: ['5', '6', '7', '8'], score: 10, answer: 'B' },
      { id: 3, type: 'multiple_choice', content: '以下哪些是偶数？', options: ['2', '3', '4', '5'], score: 15, answer: 'A,C' },
      { id: 4, type: 'fill_blank', content: '圆的周长公式是：C = ______', score: 15, answer: '2πr' },
      { id: 5, type: 'essay', content: '请简述勾股定理的内容及其应用。', score: 30 },
      { id: 6, type: 'picture', content: '请画出一个直角三角形，并标注各边名称。', score: 20 }
    ]
  },
  {
    id: 2,
    title: '第二章物理作业',
    description: '完成课后习题',
    classId: 1,
    className: '高一(1)班',
    totalScore: 100,
    deadline: dayjs().add(5, 'day').format('YYYY-MM-DD HH:mm:ss'),
    status: 'published',
    createTime: '2024-04-21 14:00:00',
    updateTime: '2024-04-21 14:00:00',
    questions: [
      { id: 1, type: 'single_choice', content: '牛顿第一定律又称？', options: ['惯性定律', '加速度定律', '作用定律', '万有引力定律'], score: 10, answer: 'A' },
      { id: 2, type: 'fill_blank', content: '力的单位是：______', score: 10, answer: '牛顿' },
      { id: 3, type: 'essay', content: '请举例说明生活中的惯性现象。', score: 40 },
      { id: 4, type: 'picture', content: '请画出一个物体在斜面上的受力分析图。', score: 40 }
    ]
  },
  {
    id: 3,
    title: '第三章英语作业',
    description: '完成英语练习册',
    classId: 2,
    className: '高一(2)班',
    totalScore: 100,
    deadline: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
    status: 'closed',
    createTime: '2024-04-15 09:00:00',
    updateTime: '2024-04-15 09:00:00',
    questions: [
      { id: 1, type: 'single_choice', content: 'He ______ to school every day.', options: ['go', 'goes', 'going', 'went'], score: 10, answer: 'B' },
      { id: 2, type: 'fill_blank', content: 'The capital of China is ______.', score: 10, answer: 'Beijing' },
      { id: 3, type: 'essay', content: 'Write a short paragraph about your favorite sport.', score: 40 },
      { id: 4, type: 'picture', content: 'Please draw a picture of your family and write a brief description.', score: 40 }
    ]
  }
]

const mockSubmissions: Submission[] = Array.from({ length: 30 }, (_, i) => {
  const homework = mockHomeworks[i % 3]
  const student = mockStudents[i % 15]
  const statuses: Submission['status'][] = ['submitted', 'grading', 'graded', 'returned']
  const status = statuses[i % 4]
  const totalScore = status === 'graded' ? Math.floor(Math.random() * 40) + 60 : 0

  return {
    id: i + 1,
    homeworkId: homework.id,
    homeworkTitle: homework.title,
    studentId: student.id,
    studentName: student.name,
    studentNo: student.studentNo,
    answers: homework.questions.map(q => ({
      questionId: q.id,
      content: q.type === 'essay' ? `这是${student.name}的第${q.id}题答案...` : 
               q.type === 'picture' ? '' : 
               q.type === 'single_choice' ? String.fromCharCode(65 + Math.floor(Math.random() * 4)) :
               q.type === 'multiple_choice' ? ['A', 'B', 'C', 'D'].slice(0, 2 + Math.floor(Math.random() * 2)).join(',') :
               `学生答案${q.id}`,
      imageUrl: q.type === 'picture' ? `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('student homework answer drawing')}&image_size=square` : undefined
    })),
    scores: status === 'graded' ? homework.questions.map(q => ({
      questionId: q.id,
      score: Math.floor(Math.random() * q.score),
      comment: Math.random() > 0.5 ? '答案正确，思路清晰' : '需要改进'
    })) : [],
    totalScore,
    comment: status === 'graded' ? '整体表现不错，继续保持！' : status === 'returned' ? '请重新检查第3题和第5题的答案' : '',
    status,
    submitTime: dayjs().subtract(i, 'hour').format('YYYY-MM-DD HH:mm:ss'),
    gradingTime: status === 'graded' ? dayjs().subtract(i, 'hour').add(2, 'hour').format('YYYY-MM-DD HH:mm:ss') : undefined,
    imageAnnotations: status !== 'submitted' ? [{
      id: 1,
      submissionId: i + 1,
      imageUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('homework grading with annotations')}&image_size=square`,
      annotations: [
        { id: 1, type: 'rect', x: 50, y: 50, width: 100, height: 80, color: '#ff0000' },
        { id: 2, type: 'text', x: 200, y: 100, text: '此处有误', color: '#ff0000' }
      ]
    }] : []
  }
})

const mockMessages: Message[] = [
  { id: 1, title: '新作业发布', content: '张老师发布了新作业《第一章数学作业》', type: 'system', read: false, createTime: '2024-04-20 10:00:00' },
  { id: 2, title: '学生提交作业', content: '学生1 提交了《第一章数学作业》', type: 'submission', read: false, createTime: '2024-04-21 08:00:00', relatedId: 1 },
  { id: 3, title: '作业批改完成', content: '您已完成学生2 的作业批改', type: 'grading', read: true, createTime: '2024-04-21 14:00:00', relatedId: 2 },
  { id: 4, title: '作业退回', content: '您退回了学生3 的作业，请重新提交', type: 'return', read: true, createTime: '2024-04-22 09:00:00', relatedId: 3 }
]

function delay(ms: number = 300): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function mockLogin(loginForm: LoginForm): Promise<ApiResponse<{ token: string; user: User }>> {
  await delay()
  const user = mockUsers.find(u => u.username === loginForm.username)
  if (user && loginForm.password === '123456') {
    return {
      code: 200,
      message: '登录成功',
      data: {
        token: `mock_token_${user.id}_${Date.now()}`,
        user
      }
    }
  }
  return { code: 401, message: '用户名或密码错误', data: null as any }
}

export async function mockGetUserInfo(token: string): Promise<ApiResponse<User>> {
  await delay()
  if (!token) {
    return { code: 401, message: '未登录', data: null as any }
  }
  const userIdMatch = token.match(/mock_token_(\d+)_/)
  if (!userIdMatch) {
    return { code: 401, message: '无效的token', data: null as any }
  }
  const userId = parseInt(userIdMatch[1])
  const user = mockUsers.find(u => u.id === userId)
  if (user) {
    return { code: 200, message: '获取成功', data: user }
  }
  return { code: 404, message: '用户不存在', data: null as any }
}

export async function mockGetClasses(page: number = 1, pageSize: number = 10): Promise<ApiResponse<PageResult<Class>>> {
  await delay()
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: mockClasses.slice(start, end),
      total: mockClasses.length,
      page,
      pageSize
    }
  }
}

export async function mockGetAllClasses(): Promise<ApiResponse<Class[]>> {
  await delay()
  return { code: 200, message: '获取成功', data: [...mockClasses] }
}

export async function mockCreateClass(classData: Omit<Class, 'id' | 'createTime' | 'studentCount'>): Promise<ApiResponse<Class>> {
  await delay()
  const newClass: Class = {
    ...classData,
    id: mockClasses.length + 1,
    studentCount: 0,
    createTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }
  mockClasses.push(newClass)
  return { code: 200, message: '创建成功', data: newClass }
}

export async function mockUpdateClass(id: number, classData: Partial<Class>): Promise<ApiResponse<Class>> {
  await delay()
  const index = mockClasses.findIndex(c => c.id === id)
  if (index > -1) {
    mockClasses[index] = { ...mockClasses[index], ...classData }
    return { code: 200, message: '更新成功', data: mockClasses[index] }
  }
  return { code: 404, message: '班级不存在', data: null as any }
}

export async function mockDeleteClass(id: number): Promise<ApiResponse<null>> {
  await delay()
  const index = mockClasses.findIndex(c => c.id === id)
  if (index > -1) {
    mockClasses.splice(index, 1)
    return { code: 200, message: '删除成功', data: null }
  }
  return { code: 404, message: '班级不存在', data: null }
}

export async function mockGetStudents(page: number = 1, pageSize: number = 10, classId?: number): Promise<ApiResponse<PageResult<Student>>> {
  await delay()
  let filtered = mockStudents
  if (classId) {
    filtered = mockStudents.filter(s => s.classId === classId)
  }
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: filtered.slice(start, end),
      total: filtered.length,
      page,
      pageSize
    }
  }
}

export async function mockCreateStudent(studentData: Omit<Student, 'id' | 'createTime'>): Promise<ApiResponse<Student>> {
  await delay()
  const newStudent: Student = {
    ...studentData,
    id: mockStudents.length + 1,
    createTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }
  mockStudents.push(newStudent)
  const cls = mockClasses.find(c => c.id === studentData.classId)
  if (cls) {
    cls.studentCount++
  }
  return { code: 200, message: '创建成功', data: newStudent }
}

export async function mockUpdateStudent(id: number, studentData: Partial<Student>): Promise<ApiResponse<Student>> {
  await delay()
  const index = mockStudents.findIndex(s => s.id === id)
  if (index > -1) {
    if (studentData.classId && studentData.classId !== mockStudents[index].classId) {
      const oldCls = mockClasses.find(c => c.id === mockStudents[index].classId)
      const newCls = mockClasses.find(c => c.id === studentData.classId)
      if (oldCls) oldCls.studentCount--
      if (newCls) newCls.studentCount++
    }
    mockStudents[index] = { ...mockStudents[index], ...studentData }
    return { code: 200, message: '更新成功', data: mockStudents[index] }
  }
  return { code: 404, message: '学生不存在', data: null as any }
}

export async function mockDeleteStudent(id: number): Promise<ApiResponse<null>> {
  await delay()
  const index = mockStudents.findIndex(s => s.id === id)
  if (index > -1) {
    const cls = mockClasses.find(c => c.id === mockStudents[index].classId)
    if (cls) {
      cls.studentCount--
    }
    mockStudents.splice(index, 1)
    return { code: 200, message: '删除成功', data: null }
  }
  return { code: 404, message: '学生不存在', data: null }
}

export interface ImportStudentData {
  学号: string
  姓名: string
  班级: string
  性别?: string
  邮箱?: string
  手机号?: string
}

export interface ImportResult {
  success: number
  updated: number
  failed: number
  errors: string[]
}

export async function mockImportStudents(importData: ImportStudentData[]): Promise<ApiResponse<ImportResult>> {
  await delay()
  
  const result: ImportResult = {
    success: 0,
    updated: 0,
    failed: 0,
    errors: []
  }
  
  for (let i = 0; i < importData.length; i++) {
    const row = importData[i]
    const rowNum = i + 2
    
    if (!row.学号 || !row.姓名 || !row.班级) {
      result.failed++
      result.errors.push(`第${rowNum}行：学号、姓名、班级为必填项`)
      continue
    }
    
    let targetClass = mockClasses.find(c => c.name === row.班级)
    if (!targetClass) {
      result.failed++
      result.errors.push(`第${rowNum}行：班级「${row.班级}」不存在`)
      continue
    }
    
    let gender: 'male' | 'female' = 'male'
    if (row.性别 === '女' || row.性别 === 'female') {
      gender = 'female'
    }
    
    const existingStudent = mockStudents.find(s => s.studentNo === row.学号)
    
    if (existingStudent) {
      const oldClass = mockClasses.find(c => c.id === existingStudent.classId)
      if (oldClass && oldClass.id !== targetClass.id) {
        oldClass.studentCount--
      }
      
      existingStudent.name = row.姓名
      existingStudent.gender = gender
      existingStudent.classId = targetClass.id
      existingStudent.className = targetClass.name
      existingStudent.email = row.邮箱 || existingStudent.email
      existingStudent.phone = row.手机号 || existingStudent.phone
      
      if (oldClass?.id !== targetClass.id) {
        targetClass.studentCount++
      }
      
      result.updated++
    } else {
      const newStudent: Student = {
        id: mockStudents.length + 1,
        studentNo: row.学号,
        name: row.姓名,
        gender,
        classId: targetClass.id,
        className: targetClass.name,
        email: row.邮箱,
        phone: row.手机号,
        createTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
      }
      
      mockStudents.push(newStudent)
      targetClass.studentCount++
      result.success++
    }
  }
  
  return { code: 200, message: '导入完成', data: result }
}

export async function mockGetHomeworks(page: number = 1, pageSize: number = 10, classId?: number, status?: string): Promise<ApiResponse<PageResult<Homework>>> {
  await delay()
  let filtered = mockHomeworks
  if (classId) {
    filtered = mockHomeworks.filter(h => h.classId === classId)
  }
  if (status) {
    filtered = mockHomeworks.filter(h => h.status === status)
  }
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: filtered.slice(start, end),
      total: filtered.length,
      page,
      pageSize
    }
  }
}

export async function mockGetHomeworkById(id: number): Promise<ApiResponse<Homework>> {
  await delay()
  const homework = mockHomeworks.find(h => h.id === id)
  if (homework) {
    return { code: 200, message: '获取成功', data: homework }
  }
  return { code: 404, message: '作业不存在', data: null as any }
}

export async function mockCreateHomework(homeworkData: Omit<Homework, 'id' | 'createTime' | 'updateTime' | 'status'>): Promise<ApiResponse<Homework>> {
  await delay()
  const totalScore = homeworkData.questions.reduce((sum, q) => sum + q.score, 0)
  const newHomework: Homework = {
    ...homeworkData,
    id: mockHomeworks.length + 1,
    totalScore,
    status: 'draft',
    createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }
  mockHomeworks.push(newHomework)
  return { code: 200, message: '创建成功', data: newHomework }
}

export async function mockUpdateHomework(id: number, homeworkData: Partial<Homework>): Promise<ApiResponse<Homework>> {
  await delay()
  const index = mockHomeworks.findIndex(h => h.id === id)
  if (index > -1) {
    mockHomeworks[index] = { 
      ...mockHomeworks[index], 
      ...homeworkData,
      updateTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }
    return { code: 200, message: '更新成功', data: mockHomeworks[index] }
  }
  return { code: 404, message: '作业不存在', data: null as any }
}

export async function mockPublishHomework(id: number): Promise<ApiResponse<Homework>> {
  await delay()
  const index = mockHomeworks.findIndex(h => h.id === id)
  if (index > -1) {
    mockHomeworks[index].status = 'published'
    mockHomeworks[index].updateTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
    return { code: 200, message: '发布成功', data: mockHomeworks[index] }
  }
  return { code: 404, message: '作业不存在', data: null as any }
}

export async function mockDeleteHomework(id: number): Promise<ApiResponse<null>> {
  await delay()
  const index = mockHomeworks.findIndex(h => h.id === id)
  if (index > -1) {
    mockHomeworks.splice(index, 1)
    return { code: 200, message: '删除成功', data: null }
  }
  return { code: 404, message: '作业不存在', data: null }
}

export async function mockGetSubmissions(page: number = 1, pageSize: number = 10, homeworkId?: number, status?: string): Promise<ApiResponse<PageResult<Submission>>> {
  await delay()
  let filtered = mockSubmissions
  if (homeworkId) {
    filtered = mockSubmissions.filter(s => s.homeworkId === homeworkId)
  }
  if (status) {
    filtered = mockSubmissions.filter(s => s.status === status)
  }
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: filtered.slice(start, end),
      total: filtered.length,
      page,
      pageSize
    }
  }
}

export async function mockGetSubmissionById(id: number): Promise<ApiResponse<Submission>> {
  await delay()
  const submission = mockSubmissions.find(s => s.id === id)
  if (submission) {
    return { code: 200, message: '获取成功', data: submission }
  }
  return { code: 404, message: '提交记录不存在', data: null as any }
}

export async function mockGradeSubmission(id: number, gradeData: { scores: Submission['scores']; comment: string }): Promise<ApiResponse<Submission>> {
  await delay()
  const index = mockSubmissions.findIndex(s => s.id === id)
  if (index > -1) {
    const totalScore = gradeData.scores.reduce((sum, s) => sum + s.score, 0)
    mockSubmissions[index] = {
      ...mockSubmissions[index],
      scores: gradeData.scores,
      totalScore,
      comment: gradeData.comment,
      status: 'graded',
      gradingTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }
    return { code: 200, message: '批改完成', data: mockSubmissions[index] }
  }
  return { code: 404, message: '提交记录不存在', data: null as any }
}

export async function mockReturnSubmission(id: number, comment: string): Promise<ApiResponse<Submission>> {
  await delay()
  const index = mockSubmissions.findIndex(s => s.id === id)
  if (index > -1) {
    mockSubmissions[index] = {
      ...mockSubmissions[index],
      comment,
      status: 'returned',
      gradingTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }
    return { code: 200, message: '已退回', data: mockSubmissions[index] }
  }
  return { code: 404, message: '提交记录不存在', data: null as any }
}

export async function mockGetMessages(page: number = 1, pageSize: number = 10, unreadOnly?: boolean): Promise<ApiResponse<PageResult<Message>>> {
  await delay()
  let filtered = mockMessages
  if (unreadOnly) {
    filtered = mockMessages.filter(m => !m.read)
  }
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    code: 200,
    message: '获取成功',
    data: {
      list: filtered.slice(start, end),
      total: filtered.length,
      page,
      pageSize
    }
  }
}

export async function mockMarkMessageRead(id: number): Promise<ApiResponse<null>> {
  await delay()
  const message = mockMessages.find(m => m.id === id)
  if (message) {
    message.read = true
    return { code: 200, message: '标记已读成功', data: null }
  }
  return { code: 404, message: '消息不存在', data: null }
}

export async function mockMarkAllMessagesRead(): Promise<ApiResponse<null>> {
  await delay()
  mockMessages.forEach(m => m.read = true)
  return { code: 200, message: '全部已读', data: null }
}

export async function mockGetStatistics(): Promise<ApiResponse<Statistics>> {
  await delay()
  const gradedSubmissions = mockSubmissions.filter(s => s.status === 'graded')
  const totalScore = gradedSubmissions.reduce((sum, s) => sum + s.totalScore, 0)
  const averageScore = gradedSubmissions.length > 0 ? Math.round(totalScore / gradedSubmissions.length) : 0

  const gradeDistribution = [
    { grade: '优秀(90-100)', count: gradedSubmissions.filter(s => s.totalScore >= 90).length },
    { grade: '良好(80-89)', count: gradedSubmissions.filter(s => s.totalScore >= 80 && s.totalScore < 90).length },
    { grade: '中等(70-79)', count: gradedSubmissions.filter(s => s.totalScore >= 70 && s.totalScore < 80).length },
    { grade: '及格(60-69)', count: gradedSubmissions.filter(s => s.totalScore >= 60 && s.totalScore < 70).length },
    { grade: '不及格(<60)', count: gradedSubmissions.filter(s => s.totalScore < 60).length }
  ]

  const classStatistics = mockClasses.map(cls => {
    const classSubmissions = mockSubmissions.filter(s => {
      const homework = mockHomeworks.find(h => h.id === s.homeworkId)
      return homework?.classId === cls.id
    })
    const classGraded = classSubmissions.filter(s => s.status === 'graded')
    const classTotalScore = classGraded.reduce((sum, s) => sum + s.totalScore, 0)
    const classAverage = classGraded.length > 0 ? Math.round(classTotalScore / classGraded.length) : 0
    
    return {
      classId: cls.id,
      className: cls.name,
      averageScore: classAverage,
      submissionRate: classSubmissions.length > 0 ? Math.round((classSubmissions.length / cls.studentCount) * 100) : 0,
      excellentRate: classGraded.length > 0 ? Math.round((classGraded.filter(s => s.totalScore >= 90).length / classGraded.length) * 100) : 0,
      passRate: classGraded.length > 0 ? Math.round((classGraded.filter(s => s.totalScore >= 60).length / classGraded.length) * 100) : 0
    }
  })

  return {
    code: 200,
    message: '获取成功',
    data: {
      totalHomework: mockHomeworks.length,
      totalStudents: mockStudents.length,
      totalSubmissions: mockSubmissions.length,
      averageScore,
      submissionRate: Math.round((mockSubmissions.length / (mockStudents.length * mockHomeworks.length)) * 100),
      gradeDistribution,
      classStatistics
    }
  }
}

export async function mockGetSubmissionStatistics(homeworkId: number): Promise<ApiResponse<{
  submitted: number
  unsubmitted: number
  graded: number
  ungraded: number
  averageScore: number
  maxScore: number
  minScore: number
}>> {
  await delay()
  const homework = mockHomeworks.find(h => h.id === homeworkId)
  if (!homework) {
    return { code: 404, message: '作业不存在', data: null as any }
  }
  
  const cls = mockClasses.find(c => c.id === homework.classId)
  const totalStudents = cls?.studentCount || 0
  
  const submissions = mockSubmissions.filter(s => s.homeworkId === homeworkId)
  const graded = submissions.filter(s => s.status === 'graded')
  
  const scores = graded.map(s => s.totalScore)
  const averageScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
  const maxScore = scores.length > 0 ? Math.max(...scores) : 0
  const minScore = scores.length > 0 ? Math.min(...scores) : 0

  return {
    code: 200,
    message: '获取成功',
    data: {
      submitted: submissions.length,
      unsubmitted: totalStudents - submissions.length,
      graded: graded.length,
      ungraded: submissions.length - graded.length,
      averageScore,
      maxScore,
      minScore
    }
  }
}