<template>
  <div class="grading-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/submission' }">提交列表</el-breadcrumb-item>
            <el-breadcrumb-item>在线批改</el-breadcrumb-item>
          </el-breadcrumb>
          <div>
            <el-button @click="handleBack">返回</el-button>
            <el-button type="danger" @click="handleReturn">退回重做</el-button>
            <el-button type="primary" :loading="saving" @click="handleSave">
              保存批改
            </el-button>
            <el-button type="success" :loading="submitting" @click="handleSubmit">
              完成批改
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="submission && homework" class="grading-content">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-descriptions :column="4" border>
              <el-descriptions-item label="学生姓名">{{ submission.studentName }}</el-descriptions-item>
              <el-descriptions-item label="学号">{{ submission.studentNo }}</el-descriptions-item>
              <el-descriptions-item label="作业标题">{{ homework.title }}</el-descriptions-item>
              <el-descriptions-item label="提交时间">{{ submission.submitTime }}</el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <el-tag :type="getStatusType(submission.status)">
                  {{ getStatusText(submission.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="总分">
                <el-tag type="primary" size="large">
                  {{ totalScore }}分 / {{ homework.totalScore }}分
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="批改时间">{{ submission.gradingTime || '-' }}</el-descriptions-item>
            </el-descriptions>
          </el-col>
        </el-row>

        <el-divider>题目详情</el-divider>

        <div class="questions-container">
          <div
            v-for="(question, index) in homework.questions"
            :key="question.id"
            class="question-card"
          >
            <el-card shadow="hover">
              <template #header>
                <div class="question-header">
                  <span class="question-title">
                    第{{ index + 1 }}题 ({{ getQuestionTypeText(question.type) }})
                  </span>
                  <span class="question-score">
                    满分: {{ question.score }}分
                  </span>
                </div>
              </template>

              <el-row :gutter="20">
                <el-col :span="12">
                  <div class="question-section">
                    <h4>题目内容</h4>
                    <div class="question-content">{{ question.content }}</div>
                    
                    <div v-if="['single_choice', 'multiple_choice'].includes(question.type) && question.options">
                      <div class="options">
                        <div
                          v-for="(option, optIndex) in question.options"
                          :key="optIndex"
                          class="option-item"
                        >
                          <span class="option-label">{{ String.fromCharCode(65 + optIndex) }}.</span>
                          <span class="option-text">{{ option }}</span>
                        </div>
                      </div>
                    </div>

                    <div v-if="question.answer" class="answer-section">
                      <h4>参考答案</h4>
                      <el-tag type="success">{{ question.answer }}</el-tag>
                    </div>
                  </div>
                </el-col>

                <el-col :span="12">
                  <div class="answer-section">
                    <h4>学生答案</h4>
                    <div v-if="question.type !== 'picture'" class="student-answer">
                      {{ getStudentAnswer(question.id) || '-' }}
                    </div>
                    
                    <div v-if="question.type === 'picture'" class="image-answer">
                      <el-image
                        :src="getStudentImage(question.id)"
                        :preview-src-list="[getStudentImage(question.id)]"
                        fit="contain"
                        style="width: 100%; max-height: 300px"
                        @load="handleImageLoad"
                      />
                      
                      <div class="annotation-tools" v-if="submission.status !== 'graded'">
                        <el-radio-group v-model="currentAnnotationType" size="small">
                          <el-radio-button value="rect">
                            <el-icon><Pointer /></el-icon>
                            矩形
                          </el-radio-button>
                          <el-radio-button value="circle">
                            <el-icon><CircleCheck /></el-icon>
                            圆形
                          </el-radio-button>
                          <el-radio-button value="text">
                            <el-icon><Edit /></el-icon>
                            文字
                          </el-radio-button>
                        </el-radio-group>
                        
                        <el-color-picker v-model="annotationColor" size="small" />
                        
                        <el-button type="danger" link size="small" @click="clearAnnotations">
                          清除批注
                        </el-button>
                      </div>
                    </div>
                  </div>
                </el-col>
              </el-row>

              <el-divider>批改</el-divider>

              <el-row :gutter="20">
                <el-col :span="8">
                  <el-form-item label="给分">
                    <el-input-number
                      v-model="getQuestionScore(question.id).score"
                      :min="0"
                      :max="question.score"
                      :disabled="submission.status === 'graded'"
                      style="width: 100%"
                    />
                    <span class="score-tip">/ {{ question.score }}分</span>
                  </el-form-item>
                </el-col>
                <el-col :span="16">
                  <el-form-item label="评语">
                    <el-input
                      v-model="getQuestionScore(question.id).comment"
                      type="textarea"
                      :rows="2"
                      placeholder="请输入本题评语（可选）"
                      :disabled="submission.status === 'graded'"
                      maxlength="200"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
            </el-card>
          </div>
        </div>

        <el-divider>总分评语</el-divider>

        <el-card shadow="hover">
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="total-score-section">
                <h4>总分</h4>
                <div class="total-score">
                  <span class="score-value">{{ totalScore }}</span>
                  <span class="score-unit">分</span>
                </div>
                <el-progress
                  :percentage="Math.round((totalScore / homework.totalScore) * 100)"
                  :color="getProgressColor(totalScore, homework.totalScore)"
                />
              </div>
            </el-col>
            <el-col :span="18">
              <el-form-item label="总体评语">
                <el-input
                  v-model="totalComment"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入总体评语（可选）"
                  :disabled="submission.status === 'graded'"
                  maxlength="500"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>
      </div>

      <el-empty v-else description="加载中..." />
    </el-card>

    <el-dialog v-model="returnDialogVisible" title="退回重做" width="500px">
      <el-form :model="returnForm" label-width="80px">
        <el-form-item label="退回原因">
          <el-input
            v-model="returnForm.comment"
            type="textarea"
            :rows="4"
            placeholder="请输入退回原因"
            maxlength="500"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="returnDialogVisible = false">取消</el-button>
        <el-button type="danger" :loading="returnLoading" @click="confirmReturn">
          确认退回
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockGetSubmissionById, mockGetHomeworkById, mockGradeSubmission, mockReturnSubmission } from '@/utils/mockData'
import type { Submission, Homework, Score, Answer } from '@/types'

const router = useRouter()
const route = useRoute()

const saving = ref(false)
const submitting = ref(false)
const returnLoading = ref(false)
const returnDialogVisible = ref(false)

const submission = ref<Submission | null>(null)
const homework = ref<Homework | null>(null)
const scores = ref<Score[]>([])
const totalComment = ref('')

const currentAnnotationType = ref('rect')
const annotationColor = ref('#ff0000')

const returnForm = reactive({
  comment: ''
})

const totalScore = computed(() => {
  return scores.value.reduce((sum, s) => sum + s.score, 0)
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    submitted: 'warning',
    grading: 'primary',
    graded: 'success',
    returned: 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    submitted: '已提交',
    grading: '批改中',
    graded: '已批改',
    returned: '已退回'
  }
  return map[status] || status
}

const getQuestionTypeText = (type: string) => {
  const map: Record<string, string> = {
    single_choice: '单选题',
    multiple_choice: '多选题',
    fill_blank: '填空题',
    essay: '简答题',
    picture: '作图题'
  }
  return map[type] || type
}

const getProgressColor = (score: number, total: number) => {
  const percentage = (score / total) * 100
  if (percentage >= 90) return '#67C23A'
  if (percentage >= 80) return '#409EFF'
  if (percentage >= 60) return '#E6A23C'
  return '#F56C6C'
}

const getStudentAnswer = (questionId: number): string | undefined => {
  const answer = submission.value?.answers.find((a: Answer) => a.questionId === questionId)
  return answer?.content
}

const getStudentImage = (questionId: number): string => {
  const answer = submission.value?.answers.find((a: Answer) => a.questionId === questionId)
  return answer?.imageUrl || `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('student homework drawing math problem')}&image_size=square`
}

const getQuestionScore = (questionId: number): Score => {
  let score = scores.value.find(s => s.questionId === questionId)
  if (!score) {
    score = { questionId, score: 0, comment: '' }
    scores.value.push(score)
  }
  return score
}

const handleImageLoad = () => {
  // 图片加载完成后的处理
}

const clearAnnotations = () => {
  ElMessage.info('已清除批注')
}

const loadData = async () => {
  const id = parseInt(route.params.id as string)
  if (!id) {
    ElMessage.error('参数错误')
    router.push('/submission')
    return
  }

  const submissionResult = await mockGetSubmissionById(id)
  if (submissionResult.code !== 200) {
    ElMessage.error('提交记录不存在')
    router.push('/submission')
    return
  }

  submission.value = submissionResult.data
  
  if (submission.value.homeworkId) {
    const homeworkResult = await mockGetHomeworkById(submission.value.homeworkId)
    if (homeworkResult.code === 200) {
      homework.value = homeworkResult.data
      
      if (submission.value!.scores.length > 0) {
        scores.value = submission.value!.scores.map(s => ({ ...s }))
      } else {
        scores.value = homework.value.questions.map(q => ({
          questionId: q.id,
          score: 0,
          comment: ''
        }))
      }
      totalComment.value = submission.value!.comment || ''
    }
  }
}

const handleBack = () => {
  router.push('/submission')
}

const handleReturn = () => {
  returnForm.comment = ''
  returnDialogVisible.value = true
}

const confirmReturn = async () => {
  if (!returnForm.comment.trim()) {
    ElMessage.warning('请输入退回原因')
    return
  }

  try {
    await ElMessageBox.confirm('确定要退回重做吗？学生将需要重新提交作业。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    returnLoading.value = true
    const result = await mockReturnSubmission(submission.value!.id, returnForm.comment)
    returnLoading.value = false

    if (result.code === 200) {
      ElMessage.success('退回成功')
      returnDialogVisible.value = false
      router.push('/submission')
    } else {
      ElMessage.error(result.message)
    }
  } catch {
    // 用户取消
  }
}

const handleSave = async () => {
  if (!submission.value || !homework.value) return

  saving.value = true
  
  const result = await mockGradeSubmission(submission.value.id, {
    scores: scores.value,
    comment: totalComment.value
  })

  saving.value = false

  if (result.code === 200) {
    ElMessage.success('保存成功')
  } else {
    ElMessage.error(result.message)
  }
}

const handleSubmit = async () => {
  if (!submission.value || !homework.value) return

  try {
    await ElMessageBox.confirm('确定要完成批改吗？完成后将无法修改评分。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    submitting.value = true
    
    const result = await mockGradeSubmission(submission.value.id, {
      scores: scores.value,
      comment: totalComment.value
    })

    submitting.value = false

    if (result.code === 200) {
      ElMessage.success('批改完成')
      router.push('/submission')
    } else {
      ElMessage.error(result.message)
    }
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.grading-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.grading-content {
  width: 100%;
}

.questions-container {
  width: 100%;
}

.question-card {
  margin-bottom: 20px;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.question-title {
  font-weight: bold;
  font-size: 16px;
}

.question-score {
  color: #409EFF;
  font-weight: bold;
}

.question-section {
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.question-section h4,
.answer-section h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #606266;
}

.question-content {
  font-size: 15px;
  line-height: 1.8;
}

.options {
  margin-top: 15px;
}

.option-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 8px;
  padding: 8px;
  background: #fff;
  border-radius: 4px;
}

.option-label {
  font-weight: bold;
  margin-right: 8px;
  color: #409EFF;
}

.option-text {
  flex: 1;
}

.answer-section {
  padding: 10px;
}

.student-answer {
  font-size: 15px;
  line-height: 1.8;
  padding: 15px;
  background: #ecf5ff;
  border-radius: 4px;
  border: 1px solid #d9ecff;
}

.image-answer {
  position: relative;
}

.annotation-tools {
  margin-top: 15px;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.score-tip {
  margin-left: 10px;
  color: #909399;
}

.total-score-section {
  text-align: center;
  padding: 20px;
}

.total-score-section h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  color: #606266;
}

.total-score {
  margin-bottom: 15px;
}

.score-value {
  font-size: 48px;
  font-weight: bold;
  color: #409EFF;
}

.score-unit {
  font-size: 24px;
  color: #909399;
}
</style>