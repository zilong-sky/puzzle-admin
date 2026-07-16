import { _ as __nuxt_component_0 } from './nuxt-link-CmV1We8l.mjs';
import { defineComponent, ref, computed, withAsyncContext, mergeProps, withCtx, createTextVNode, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual, ssrRenderList, ssrInterpolate, ssrRenderClass } from 'vue/server-renderer';
import { u as useFetch } from './fetch-DwVGsRNv.mjs';
import '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import './server.mjs';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'vue-router';
import '@vue/shared';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "archive",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const codeInput = ref("");
    const statusFilter = ref("all");
    const query = computed(() => {
      const q = {};
      if (codeInput.value.trim()) q.code = codeInput.value.trim();
      else if (statusFilter.value !== "all") q.status = statusFilter.value;
      return q;
    });
    const { data, refresh, pending } = ([__temp, __restore] = withAsyncContext(() => useFetch(
      "/api/admin/archive",
      {
        query,
        default: () => ({ items: [] })
      },
      "$myj0CHETGV"
      /* nuxt-injected */
    )), __temp = await __temp, __restore(), __temp);
    const items = computed(() => data.value?.items || []);
    function fmt(s) {
      if (!s) return "-";
      try {
        return new Date(s).toLocaleString();
      } catch {
        return s;
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "min-h-screen" }, _attrs))}><header class="border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 backdrop-blur"><div class="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4"><div class="text-emerald-400 font-semibold text-lg">☁︎ 审核档案</div><div class="ml-auto flex items-center gap-4 text-sm">`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/",
        class: "text-slate-300 hover:text-emerald-400"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`返回待审核`);
          } else {
            return [
              createTextVNode("返回待审核")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<button class="text-slate-300 hover:text-emerald-400">登出</button></div></div></header><main class="max-w-6xl mx-auto px-4 py-6"><div class="flex flex-wrap items-center gap-3 mb-4"><input${ssrRenderAttr("value", unref(codeInput))} placeholder="按编号搜索，如 CLOUD-0001" class="px-3 py-2 rounded-md bg-slate-800 border border-slate-700 focus:outline-none focus:border-emerald-400 text-sm w-64"><select class="px-3 py-2 rounded-md bg-slate-800 border border-slate-700 text-sm"${ssrIncludeBooleanAttr(!!unref(codeInput).trim()) ? " disabled" : ""}><option value="all"${ssrIncludeBooleanAttr(Array.isArray(unref(statusFilter)) ? ssrLooseContain(unref(statusFilter), "all") : ssrLooseEqual(unref(statusFilter), "all")) ? " selected" : ""}>全部</option><option value="approved"${ssrIncludeBooleanAttr(Array.isArray(unref(statusFilter)) ? ssrLooseContain(unref(statusFilter), "approved") : ssrLooseEqual(unref(statusFilter), "approved")) ? " selected" : ""}>已通过</option><option value="rejected"${ssrIncludeBooleanAttr(Array.isArray(unref(statusFilter)) ? ssrLooseContain(unref(statusFilter), "rejected") : ssrLooseEqual(unref(statusFilter), "rejected")) ? " selected" : ""}>已驳回</option></select><button class="px-3 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-medium">刷新</button></div>`);
      if (unref(pending)) {
        _push(`<div class="text-slate-400">加载中…</div>`);
      } else if (unref(items).length === 0) {
        _push(`<div class="text-slate-500 py-24 text-center">暂无记录</div>`);
      } else {
        _push(`<div class="overflow-x-auto border border-slate-800 rounded-lg"><table class="w-full text-sm"><thead class="bg-slate-800/60 text-slate-300"><tr><th class="px-3 py-2 text-left">编号</th><th class="px-3 py-2 text-left">缩略图</th><th class="px-3 py-2 text-left">上传者</th><th class="px-3 py-2 text-left">审核时间</th><th class="px-3 py-2 text-left">状态</th><th class="px-3 py-2 text-left">操作</th></tr></thead><tbody><!--[-->`);
        ssrRenderList(unref(items), (item) => {
          _push(`<tr class="border-t border-slate-800"><td class="px-3 py-2 font-mono text-emerald-400">${ssrInterpolate(item.code || "-")}</td><td class="px-3 py-2"><img${ssrRenderAttr("src", item.url)} class="w-14 h-14 object-cover rounded bg-slate-900"></td><td class="px-3 py-2 text-slate-300">${ssrInterpolate(item.uploader || "匿名")}</td><td class="px-3 py-2 text-slate-400">${ssrInterpolate(fmt(item.reviewed_at))}</td><td class="px-3 py-2"><span class="${ssrRenderClass([item.status === "approved" ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400", "px-2 py-0.5 rounded text-xs"])}">${ssrInterpolate(item.status === "approved" ? "已通过" : "已驳回")}</span>`);
          if (item.status === "rejected" && item.reject_reason) {
            _push(`<span class="ml-2 text-xs text-slate-500">${ssrInterpolate(item.reject_reason)}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</td><td class="px-3 py-2"><button class="text-red-400 hover:text-red-300 text-xs">删除</button></td></tr>`);
        });
        _push(`<!--]--></tbody></table></div>`);
      }
      _push(`</main></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/archive.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=archive-D9Mc36si.mjs.map
