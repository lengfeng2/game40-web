<template>
  <div class="homework-edit-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/homework' }">作业管理</el-breadcrumb-item>
            <el-breadcrumb-item>编辑作业</el-breadcrumb-item>
          </el-breadcrumb>
          <div>
            <el-button @click="handleCancel">取消</el-button>
            <el-button type="primary" :loading="saving" @click="handleSave">
              保存
            </el-button>
            <el-button
              v-if="formData.status === 'draft'"
              type="success"
              :loading="publishing"
              @click="handlePublish"
            >
              发布作业
            </el-button>
          </div>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="作业标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入作业标题" maxlength="100" />
        </el-form-item>
        
        <el-form-item label="所属班级" prop="classId">
          <el-select v-model="formData.classId" placeholder="请选择班级" style="width: 300px" :disabled="formData.status !== 'draft'">
            <el-option
              v-for="item in classList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="作业描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入作业描述"
            maxlength="500"
          />
        </el-form-item>
        
        <el-form-item label="截止时间" prop="deadline">
          <el-date-picker
            v-model="formData.deadline"
            type="datetime"
            placeholder="请选择截止时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            :disabled-date="disabledDate"
            style="width: 300px"
          />
        </el-form-item>

        <el-divider>题目设置</el-divider>
        
        <el-form-item label="题目列表">
          <div class="questions-container">
            <div
              v-for="(question, index) in formData.questions"
              :key="question.id"
              class="question-item"
            >
              <el-card shadow="never">
                <template #header>
                  <div class="question-header">
                    <span class="question-title">第{{ index + 1 }}题</span>
                    <div class="question-actions">
                      <el-button
                        type="primary"
                        link
                        :disabled="index === 0"
                        @click="moveQuestion(index, -1)"
                      >
                        上移
                      </el-button>
                      <el-button
                        type="primary"
                        link
                        :disabled="index === formData.questions.length - 1"
                        @click="moveQuestion(index, 1)"
                      >
                        下移
                      </el-button>
                      <el-button type="danger" link @click="removeQuestion(index)">
                        删除
                      </el-button>
                    </div>
                  </div>
                </template>

                <el-row :gutter="20">
                  <el-col :span="8">
                    <el-form-item label="题型" :prop="`questions.${index}.type`">
                      <el-select v-model="question.type" placeholder="请选择题型" style="width: 100%">
                        <el-option label="单选题" value="single_choice" />
                        <el-option label="多选题" value="multiple_choice" />
                        <el-option label="填空题" value="fill_blank" />
                        <el-option label="简答题" value="essay" />
                        <el-option label="作图题" value="picture" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="分值" :prop="`questions.${index}.score`">
                      <el-input-number
                        v-model="question.score"
                        :min="1"
                        :max="100"
                        style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>

                <el-form-item label="题目内容" :prop="`questions.${index}.content`">
                  <el-input
                    v-model="question.content"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入题目内容"
                  />
                </el-form-item>

                <div v-if="['single_choice', 'multiple_choice'].includes(question.type)">
                  <el-form-item label="选项">
                    <div class="options-container">
                      <div
                        v-for="(option, optIndex) in question.options"
                        :key="optIndex"
                        class="option-item"
                      >
                        <span class="option-label">{{ String.fromCharCode(65 + optIndex) }}.</span>
                        <el-input
                          v-model="question.options![optIndex]"
                          placeholder="选项内容"
                          style="flex: 1"
                        />
                        <el-button
                          v-if="question.options && question.options.length > 2"
                          type="danger"
                          link
                          @click="removeOption(question, optIndex)"
                        >
                          删除
                        </el-button>
                      </div>
                      <el-button type="primary" link @click="addOption(question)" :disabled="question.options && question.options.length >= 6">
                        + 添加选项
                      </el-button>
                    </div>
                  </el-form-item>
                </div>

                <el-form-item
                  v-if="['single_choice', 'multiple_choice', 'fill_blank'].includes(question.type)"
                  label="参考答案"
                  :prop="`questions.${index}.answer`"
                >
                  <el-input
                    v-model="question.answer"
                    placeholder="请输入参考答案"
                  />
                </el-form-item>
              </el-card>
            </div>

            <el-button type="primary" @click="addQuestion" class="add-question-btn">
              <el-icon><Plus /></el-icon>
              添加题目
            </el-button>
          </div>
        </el-form-item>

        <el-form-item label="总分">
          <el-tag type="primary" size="large">
            总分: {{ totalScore }}分
          </el-tag>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { mockGetAllClasses, mockGetHomeworkById, mockUpdateHomework, mockPublishHomework } from '@/utils/mockData'
import type { Class, Question, Homework } from '@/types'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()

const saving = ref(false)
const publishing = ref(false)
const classList = ref<Class[]>([])
const formRef = ref<FormInstance>()

const formData = reactive({
  id: 0,
  title: '',
  description: '',
  classId: 0,
  className: '',
  deadline: '',
  status: 'draft' as Homework['status'],
  questions: [] as Question[]
})

const rules: FormRules = {
  title: [{ required: true, message: '请输入作业标题', trigger: 'blur' }],
  classId: [{ required: true, message: '请选择班级', trigger: 'change' }],
  deadline: [{ required: true, message: '请选择截止时间', trigger: 'change' }]
}

const totalScore = computed(() => {
  return formData.questions.reduce((sum, q) => sum + q.score, 0)
})

const disabledDate = (time: Date) => {
  return time.getTime() < dayjs().startOf('day').valueOf()
}

const loadClassList = async () => {
  const result = await mockGetAllClasses()
  if (result.code === 200) {
    classList.value = result.data
  }
}

const loadHomework = async () => {
  const id = parseInt(route.params.id as string)
  if (!id) {
    ElMessage.error('参数错误')
    router.push('/homework')
    return
  }
  
  const result = await mockGetHomeworkById(id)
  if (result.code === 200) {
    const homework = result.data
    formData.id = homework.id
    formData.title = homework.title
    formData.description = homework.description
    formData.classId = homework.classId
    formData.className = homework.className || ''
    formData.deadline = homework.deadline
    formData.status = homework.status
    formData.questions = homework.questions.map(q => ({
      ...q,
      options: q.options || ['', '', '', '']
    }))
  } else {
    ElMessage.error('作业不存在')
    router.push('/homework')
  }
}

const addQuestion = () => {
  const newQuestion: Question = {
    id: Date.now(),
    type: 'single_choice',
    content: '',
    options: ['', '', '', ''],
    score: 10,
    answer: ''
  }
  formData.questions.push(newQuestion)
}

const removeQuestion = (index: number) => {
  formData.questions.splice(index, 1)
}

const moveQuestion = (index: number, direction: number) => {
  const newIndex = index + direction
  const item = formData.questions.splice(index, 1)[0]
  formData.questions.splice(newIndex, 0, item)
}

const addOption = (question: Question) => {
  if (!question.options) {
    question.options = []
  }
  if (question.options.length < 6) {
    question.options.push('')
  }
}

const removeOption = (question: Question, index: number) => {
  if (question.options && question.options.length > 2) {
    question.options.splice(index, 1)
  }
}

const validateForm = async (): Promise<boolean> => {
  if (!formRef.value) return false
  
  let valid = true
  await formRef.value.validate((_valid) => {
    valid = _valid
  })
  
  if (!valid) return false
  
  if (formData.questions.length === 0) {
    ElMessage.warning('请至少添加一道题目')
    return false
  }
  
  for (let i = 0; i < formData.questions.length; i++) {
    const q = formData.questions[i]
    if (!q.content.trim()) {
      ElMessage.warning(`第${i + 1}题的题目内容不能为空`)
      return false
    }
    if (['single_choice', 'multiple_choice'].includes(q.type)) {
      if (!q.options || q.options.filter(o => o.trim()).length < 2) {
        ElMessage.warning(`第${i + 1}题至少需要2个有效选项`)
        return false
      }
    }
  }
  
  return true
}

const handleCancel = () => {
  router.push('/homework')
}

const handleSave = async () => {
  if (!(await validateForm())) return
  
  saving.value = true
  
  const selectedClass = classList.value.find(c => c.id === formData.classId)
  
  const data = {
    title: formData.title,
    description: formData.description,
    classId: formData.classId,
    className: selectedClass?.name || '',
    deadline: formData.deadline,
    questions: formData.questions.map(q => ({
      ...q,
      options: q.options?.filter(o => o.trim())
    }))
  }
  
  const result = await mockUpdateHomework(formData.id, data)
  
  saving.value = false
  
  if (result.code === 200) {
    ElMessage.success('保存成功')
    router.push('/homework')
  } else {
    ElMessage.error(result.message)
  }
}

const handlePublish = async () => {
  if (!(await validateForm())) return
  
  publishing.value = true
  
  const selectedClass = classList.value.find(c => c.id === formData.classId)
  
  const data = {
    title: formData.title,
    description: formData.description,
    classId: formData.classId,
    className: selectedClass?.name || '',
    deadline: formData.deadline,
    questions: formData.questions.map(q => ({
      ...q,
      options: q.options?.filter(o => o.trim())
    }))
  }
  
  await mockUpdateHomework(formData.id, data)
  const result = await mockPublishHomework(formData.id)
  
  publishing.value = false
  
  if (result.code === 200) {
    ElMessage.success('发布成功')
    router.push('/homework')
  } else {
    ElMessage.error(result.message)
  }
}

onMounted(() => {
  loadClassList()
  loadHomework()
})
</script>

<style scoped>
.homework-edit-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.questions-container {
  width: 100%;
}

.question-item {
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

.question-actions {
  display: flex;
  gap: 10px;
}

.options-container {
  width: 100%;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.option-label {
  font-weight: bold;
  color: #606266;
}

.add-question-btn {
  width: 100%;
  padding: 20px;
}
</style>