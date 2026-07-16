<script setup lang="ts">
definePageMeta({ layout: 'default' })

type PendingItem = {
  id: number | string
  url: string
  uploader: string | null
  fingerprint: string | null
  uploaded_at: string
  width: number | null
  height: number | null
  piece_count: number | null
}

const { data, refresh, pending } = await useFetch<{ items: PendingItem[] }>('/api/admin/pending', { default: () => ({ items: [] }) })
const items = computed(() => data.value?.items || [])

const toast = ref<{ type: 'ok' | 'err', msg: string } | null>(null)
function showToast(type: 'ok' | 'err', msg: string) {
  toast.value = { type, msg }
  setTimeout(() => { toast.value = null }, 3500)
}

async function approve(item: PendingItem) {
  try {
    const res = await $fetch<{ ok: boolean, code: string, seq: number }>('/api/admin/approve', {
      method: 'POST',
      body: { id: item.id }
    })
    showToast('ok', `已通过 · 编号 ${res.code}`)
    await refresh()
  } catch (e: any) {
    showToast('err', e?.data?.statusMessage || '操作失败')
  }
}

async function reject(item: PendingItem) {
  const reason = window.prompt('请输入驳回原因（可留空）：', '') ?? ''
  if (reason === null) return
  try {
    await $fetch('/api/admin/reject', { method: 'POST', body: { id: item.id, reason } })
    showToast('ok', '已驳回并删除文件')
    await refresh()
  } catch (e: any) {
    showToast('err', e?.data?.statusMessage || '操作失败')
  }
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/login')
}

function fmtTime(s: string) {
  try { return new Date(s).toLocaleString() } catch { return s }
}
function shortFp(fp: string | null) {
  return fp ? fp.slice(0, 8) : '-'
}
</script>

<template>
  <div class="min-h-screen">
    <header class="border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 backdrop-blur">
      <div class="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
        <div class="text-emerald-400 font-semibold text-lg">☁︎ 网页拼图审核后台</div>
        <span class="text-sm text-slate-400">待审核 <span class="text-emerald-400 font-semibold">{{ items.length }}</span> 张</span>
        <div class="ml-auto flex items-center gap-4 text-sm">
          <NuxtLink to="/archive" class="text-slate-300 hover:text-emerald-400">档案</NuxtLink>
          <button @click="logout" class="text-slate-300 hover:text-emerald-400">登出</button>
        </div>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 py-6">
      <div v-if="pending" class="text-slate-400">加载中…</div>
      <div v-else-if="items.length === 0" class="text-slate-500 py-24 text-center">🎉 当前没有待审核图片</div>
      <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          v-for="item in items"
          :key="item.id"
          class="bg-slate-800/60 border border-slate-700 rounded-lg overflow-hidden flex flex-col"
        >
          <img :src="item.url" :alt="String(item.id)" class="w-full aspect-square object-cover bg-slate-900" />
          <div class="p-3 text-xs text-slate-400 space-y-1">
            <div class="truncate">👤 {{ item.uploader || '匿名' }}</div>
            <div>🧩 难度 {{ item.piece_count || '—' }} 块</div>
            <div>🕒 {{ fmtTime(item.uploaded_at) }}</div>
            <div>🔑 {{ shortFp(item.fingerprint) }}</div>
          </div>
          <div class="grid grid-cols-2 border-t border-slate-700">
            <button
              @click="approve(item)"
              class="py-2 text-sm text-emerald-400 hover:bg-emerald-500/10"
            >✓ 通过</button>
            <button
              @click="reject(item)"
              class="py-2 text-sm text-red-400 hover:bg-red-500/10 border-l border-slate-700"
            >✕ 驳回</button>
          </div>
        </div>
      </div>
    </main>

    <div
      v-if="toast"
      class="fixed bottom-6 right-6 px-4 py-3 rounded-md shadow-xl text-sm"
      :class="toast.type === 'ok' ? 'bg-emerald-500 text-slate-900' : 'bg-red-500 text-white'"
    >
      {{ toast.msg }}
    </div>
  </div>
</template>
