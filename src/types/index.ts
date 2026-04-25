export interface User {
  id: number
  username: string
  name: string
  role: 'teacher' | 'admin' | 'student'
  email?: string
  phone?: string
  avatar?: string
}

export interface LoginForm {
  username: string
  password: string
}

export interface Class {
  id: number
  name: string
  grade: string
  teacherId: number
  teacherName?: string
  studentCount: number
  createTime: string
}

export interface Student {
  id: number
  name: string
  studentNo: string
  classId: number
  className?: string
  gender: 'male' | 'female'
  email?: string
  phone?: string
  createTime: string
}

export interface Question {
  id: number
  type: 'single_choice' | 'multiple_choice' | 'fill_blank' | 'essay' | 'picture'
  content: string
  options?: string[]
  score: number
  answer?: string
  imageUrl?: string
}

export interface Homework {
  id: number
  title: string
  description: string
  classId: number
  className?: string
  questions: Question[]
  totalScore: number
  deadline: string
  status: 'draft' | 'published' | 'closed'
  createTime: string
  updateTime: string
}

export interface Submission {
  id: number
  homeworkId: number
  homeworkTitle?: string
  studentId: number
  studentName?: string
  studentNo?: string
  answers: Answer[]
  scores: Score[]
  totalScore: number
  comment: string
  status: 'submitted' | 'grading' | 'graded' | 'returned'
  submitTime: string
  gradingTime?: string
  imageAnnotations?: ImageAnnotation[]
}

export interface Answer {
  questionId: number
  content: string
  imageUrl?: string
}

export interface Score {
  questionId: number
  score: number
  comment?: string
}

export interface ImageAnnotation {
  id: number
  submissionId: number
  imageUrl: string
  annotations: Annotation[]
}

export interface Annotation {
  id: number
  type: 'rect' | 'circle' | 'line' | 'text'
  x: number
  y: number
  width?: number
  height?: number
  text?: string
  color: string
}

export interface Message {
  id: number
  title: string
  content: string
  type: 'system' | 'submission' | 'grading' | 'return'
  read: boolean
  createTime: string
  relatedId?: number
}

export interface Statistics {
  totalHomework: number
  totalStudents: number
  totalSubmissions: number
  averageScore: number
  submissionRate: number
  gradeDistribution: {
    grade: string
    count: number
  }[]
  classStatistics: {
    classId: number
    className: string
    averageScore: number
    submissionRate: number
    excellentRate: number
    passRate: number
  }[]
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}