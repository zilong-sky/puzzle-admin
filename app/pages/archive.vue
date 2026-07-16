<script setup lang="ts">
definePageMeta({ layout: 'default' })

type Item = {
  id: number | string
  url: string
  code: string | null
  seq: number | null
  uploader: string | null
  fingerprint: string | null
  uploaded_at: string
  reviewed_at: string | null
  piece_count: number | null
  status: 'approved' | 'rejected'
  reject_reason: string | null
}

const codeInput = ref('')
const statusFilter = ref<'all' | 'approved' | 'rejected'>('all')

const query = computed(() => {
  const q: Record<string, string> = {}
  if (codeInput.value.trim()) q.code = codeInput.value.trim()
  else if (statusFilter.value !== 'all') q.status = statusFilter.value
  return q
})

const { data, refresh, pending } = await useFetch<{ items: Item[] }>('/api/admin/archive', {
  query,
  default: () => ({ items: [] })
})
const items = computed(() => data.value?.items || [])

async function doDelete(item: Item) {
  if (!window.confirm(`确认删除 ${item.code || item.id}？此操作不可恢复。`)) return
  try {
    await $fetch('/api/admin/delete', { method: 'POST', body: { id: item.id } })
    await refresh()
  } catch (e: any) {
    window.alert(e?.data?.statusMessage || '删除失败')
  }
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/login')
}

function fmt(s: string | null) {
  if (!s) return '-'
  try { return new Date(s).toLocaleString() } catch { return s }
}
</script>

<template>
  <div class="min-h-screen">
    <header class="border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 backdrop-blur">
      <div class="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
        <div class="text-emerald-400 font-semibold text-lg">☁︎ 审核档案</div>
        <div class="ml-auto flex items-center gap-4 text-sm">
          <NuxtLink to="/" class="text-slate-300 hover:text-emerald-400">返回待审核</NuxtLink>
          <button @click="logout" class="text-slate-300 hover:text-emerald-400">登出</button>
        </div>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 py-6">
      <div class="flex flex-wrap items-center gap-3 mb-4">
        <input
          v-model="codeInput"
          @keyup.enter="refresh()"
          placeholder="按编号搜索，如 CLOUD-0001"
          class="px-3 py-2 rounded-md bg-slate-800 border border-slate-700 focus:outline-none focus:border-emerald-400 text-sm w-64"
        />
        <select
          v-model="statusFilter"
          @change="refresh()"
          class="px-3 py-2 rounded-md bg-slate-800 border border-slate-700 text-sm"
          :disabled="!!codeInput.trim()"
        >
          <option value="all">全部</option>
          <option value="approved">已通过</option>
          <option value="rejected">已驳回</option>
        </select>
        <button
          @click="refresh()"
          class="px-3 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-medium"
        >刷新</button>
      </div>

      <div v-if="pending" class="text-slate-400">加载中…</div>
      <div v-else-if="items.length === 0" class="text-slate-500 py-24 text-center">暂无记录</div>
      <div v-else class="overflow-x-auto border border-slate-800 rounded-lg">
        <table class="w-full text-sm">
          <thead class="bg-slate-800/60 text-slate-300">
            <tr>
              <th class="px-3 py-2 text-left">编号</th>
              <th class="px-3 py-2 text-left">缩略图</th>
              <th class="px-3 py-2 text-left">上传者</th>
              <th class="px-3 py-2 text-left">难度</th>
              <th class="px-3 py-2 text-left">审核时间</th>
              <th class="px-3 py-2 text-left">状态</th>
              <th class="px-3 py-2 text-left">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item.id" class="border-t border-slate-800">
              <td class="px-3 py-2 font-mono text-emerald-400">{{ item.code || '-' }}</td>
              <td class="px-3 py-2">
                <img :src="item.url" class="w-14 h-14 object-cover rounded bg-slate-900" />
              </td>
              <td class="px-3 py-2 text-slate-300">{{ item.uploader || '匿名' }}</td>
              <td class="px-3 py-2 text-slate-300">{{ item.piece_count || '—' }}</td>
              <td class="px-3 py-2 text-slate-400">{{ fmt(item.reviewed_at) }}</td>
              <td class="px-3 py-2">
                <span
                  class="px-2 py-0.5 rounded text-xs"
                  :class="item.status === 'approved' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'"
                >
                  {{ item.status === 'approved' ? '已通过' : '已驳回' }}
                </span>
                <span v-if="item.status === 'rejected' && item.reject_reason" class="ml-2 text-xs text-slate-500">{{ item.reject_reason }}</span>
              </td>
              <td class="px-3 py-2">
                <button @click="doDelete(item)" class="text-red-400 hover:text-red-300 text-xs">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  </div>
</template>
