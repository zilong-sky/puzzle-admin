<script setup lang="ts">
definePageMeta({ layout: 'default' })
const password = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { password: password.value } })
    await navigateTo('/')
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.statusMessage || '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4">
    <form @submit.prevent="submit" class="w-full max-w-sm bg-slate-800/60 border border-slate-700 rounded-xl p-8 shadow-xl">
      <h1 class="text-2xl font-semibold text-emerald-400 mb-6 text-center">☁︎ 拼图审核后台</h1>
      <label class="block text-sm text-slate-300 mb-2">管理员密码</label>
      <input
        v-model="password"
        type="password"
        autocomplete="current-password"
        class="w-full px-3 py-2 rounded-md bg-slate-900 border border-slate-700 focus:outline-none focus:border-emerald-400 text-slate-100"
        placeholder="••••••••"
      />
      <p v-if="error" class="text-red-400 text-sm mt-3">{{ error }}</p>
      <button
        type="submit"
        :disabled="loading"
        class="mt-6 w-full py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-medium disabled:opacity-60"
      >
        {{ loading ? '登录中…' : '登录' }}
      </button>
    </form>
  </div>
</template>
