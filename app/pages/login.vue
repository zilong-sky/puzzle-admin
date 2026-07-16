<script setup lang="ts">
definePageMeta({ layout: 'default' })
const password = ref('')
const loading = ref(false)
const error = ref('')
const showPassword = ref(false)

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
      <div class="relative">
        <input
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          class="w-full px-3 py-2 pr-10 rounded-md bg-slate-900 border border-slate-700 focus:outline-none focus:border-emerald-400 text-slate-100"
          placeholder="••••••••"
        />
        <button
          type="button"
          @click="showPassword = !showPassword"
          class="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-emerald-400 transition"
          :aria-label="showPassword ? '隐藏密码' : '显示密码'"
          tabindex="-1"
        >
          <!-- 眼睛（显示密码状态） -->
          <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          <!-- 划掉的眼睛（隐藏密码状态） -->
          <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
          </svg>
        </button>
      </div>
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
