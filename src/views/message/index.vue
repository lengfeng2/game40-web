<template>
  <div class="message-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span>消息中心</span>
            <el-badge :value="unreadCount" class="item">
              <span class="unread-tip">未读</span>
            </el-badge>
          </div>
          <div>
            <el-button type="primary" link @click="handleMarkAllRead" :disabled="unreadCount === 0">
              <el-icon><Check /></el-icon>
              全部已读
            </el-button>
            <el-button type="danger" link @click="handleClearRead" :disabled="readCount === 0">
              <el-icon><Delete /></el-icon>
              清空已读
            </el-button>
          </div>
        </div>
      </template>

      <div class="message-tabs">
        <el-radio-group v-model="currentTab" size="large" @change="loadMessages">
          <el-radio-button value="all">
            <el-icon><Message /></el-icon>
            全部消息
          </el-radio-button>
          <el-radio-button value="system">
            <el-icon><InfoFilled /></el-icon>
            系统通知
          </el-radio-button>
          <el-radio-button value="submission">
            <el-icon><List /></el-icon>
            提交提醒
          </el-radio-button>
          <el-radio-button value="grading">
            <el-icon><EditPen /></el-icon>
            批改通知
          </el-radio-button>
          <el-radio-button value="return">
            <el-icon><Warning /></el-icon>
            退回通知
          </el-radio-button>
        </el-radio-group>
      </div>

      <div class="message-list" v-loading="loading">
        <el-empty v-if="messageList.length === 0" description="暂无消息" />
        
        <div
          v-for="item in messageList"
          :key="item.id"
          class="message-item"
          :class="{ 'is-read': item.read }"
          @click="handleMessageClick(item)"
        >
          <div class="message-icon">
            <el-icon :size="24" :color="getIconColor(item.type)">
              <component :is="getIconName(item.type)" />
            </el-icon>
          </div>
          
          <div class="message-content">
            <div class="message-header">
              <h4 class="message-title" :class="{ 'unread-title': !item.read }">
                <el-badge v-if="!item.read" is-dot class="unread-dot" />
                {{ item.title }}
              </h4>
              <span class="message-time">{{ item.createTime }}</span>
            </div>
            <p class="message-body">{{ item.content }}</p>
          </div>
          
          <div class="message-actions" v-if="!item.read">
            <el-button type="primary" link size="small" @click.stop="handleMarkRead(item)">
              标为已读
            </el-button>
          </div>
        </div>
      </div>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadMessages"
        @current-change="loadMessages"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { mockGetMessages, mockMarkMessageRead, mockMarkAllMessagesRead } from '@/utils/mockData'
import type { Message } from '@/types'

const router = useRouter()

const loading = ref(false)
const currentTab = ref('all')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const unreadCount = ref(0)

const messageList = ref<Message[]>([])
const allMessages = ref<Message[]>([])

const readCount = computed(() => {
  return allMessages.value.filter(m => m.read).length
})

const getIconName = (type: string) => {
  const map: Record<string, string> = {
    system: 'InfoFilled',
    submission: 'List',
    grading: 'EditPen',
    return: 'Warning'
  }
  return map[type] || 'Message'
}

const getIconColor = (type: string) => {
  const map: Record<string, string> = {
    system: '#909399',
    submission: '#409EFF',
    grading: '#67C23A',
    return: '#F56C6C'
  }
  return map[type] || '#909399'
}

const loadMessages = async () => {
  loading.value = true
  
  let unreadOnly: boolean | undefined
  if (currentTab.value === 'all') {
    unreadOnly = undefined
  }
  
  const result = await mockGetMessages(currentPage.value, pageSize.value, unreadOnly)
  loading.value = false
  
  if (result.code === 200) {
    let list = result.data.list
    
    if (currentTab.value !== 'all') {
      list = list.filter(m => m.type === currentTab.value)
    }
    
    messageList.value = list
    total.value = list.length
    allMessages.value = list
    unreadCount.value = list.filter(m => !m.read).length
  }
}

const handleMessageClick = (item: Message) => {
  if (!item.read) {
    handleMarkRead(item)
  }
  
  if (item.relatedId) {
    if (['submission', 'grading', 'return'].includes(item.type)) {
      router.push(`/grading/${item.relatedId}`)
    }
  }
}

const handleMarkRead = async (item: Message) => {
  const result = await mockMarkMessageRead(item.id)
  if (result.code === 200) {
    item.read = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)
    ElMessage.success('已标记为已读')
  }
}

const handleMarkAllRead = async () => {
  const result = await mockMarkAllMessagesRead()
  if (result.code === 200) {
    messageList.value.forEach(m => m.read = true)
    unreadCount.value = 0
    ElMessage.success('已全部标记为已读')
  }
}

const handleClearRead = () => {
  messageList.value = messageList.value.filter(m => !m.read)
  ElMessage.success('已清空已读消息')
}

onMounted(() => {
  loadMessages()
})
</script>

<style scoped>
.message-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.unread-tip {
  font-size: 12px;
  color: #909399;
}

.message-tabs {
  margin-bottom: 20px;
}

.message-list {
  width: 100%;
}

.message-item {
  display: flex;
  align-items: flex-start;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 10px;
  background: #fff;
  border: 1px solid #ebeef5;
  cursor: pointer;
  transition: all 0.3s;
}

.message-item:hover {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  border-color: #409EFF;
}

.message-item.is-read {
  background: #f5f7fa;
  opacity: 0.8;
}

.message-item.is-read:hover {
  opacity: 1;
}

.message-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  flex-shrink: 0;
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.message-title {
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 5px;
}

.message-title.unread-title {
  font-weight: bold;
}

.unread-dot {
  margin-right: 5px;
}

.message-time {
  font-size: 12px;
  color: #909399;
  flex-shrink: 0;
  margin-left: 10px;
}

.message-body {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.message-actions {
  margin-left: 15px;
  flex-shrink: 0;
}
</style>