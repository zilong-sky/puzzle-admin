import { _ as __nuxt_component_0 } from './nuxt-link-CmV1We8l.mjs';
import { defineComponent, withAsyncContext, computed, ref, mergeProps, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderList, ssrRenderAttr, ssrRenderClass } from 'vue/server-renderer';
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
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const { data, refresh, pending } = ([__temp, __restore] = withAsyncContext(() => useFetch(
      "/api/admin/pending",
      { default: () => ({ items: [] }) },
      "$qHEPgABeZv"
      /* nuxt-injected */
    )), __temp = await __temp, __restore(), __temp);
    const items = computed(() => data.value?.items || []);
    const toast = ref(null);
    function fmtTime(s) {
      try {
        return new Date(s).toLocaleString();
      } catch {
        return s;
      }
    }
    function shortFp(fp) {
      return fp ? fp.slice(0, 8) : "-";
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "min-h-screen" }, _attrs))}><header class="border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 backdrop-blur"><div class="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4"><div class="text-emerald-400 font-semibold text-lg">☁︎ 网页拼图审核后台</div><span class="text-sm text-slate-400">待审核 <span class="text-emerald-400 font-semibold">${ssrInterpolate(unref(items).length)}</span> 张</span><div class="ml-auto flex items-center gap-4 text-sm">`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/archive",
        class: "text-slate-300 hover:text-emerald-400"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`档案`);
          } else {
            return [
              createTextVNode("档案")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<button class="text-slate-300 hover:text-emerald-400">登出</button></div></div></header><main class="max-w-6xl mx-auto px-4 py-6">`);
      if (unref(pending)) {
        _push(`<div class="text-slate-400">加载中…</div>`);
      } else if (unref(items).length === 0) {
        _push(`<div class="text-slate-500 py-24 text-center">🎉 当前没有待审核图片</div>`);
      } else {
        _push(`<div class="grid grid-cols-2 md:grid-cols-4 gap-4"><!--[-->`);
        ssrRenderList(unref(items), (item) => {
          _push(`<div class="bg-slate-800/60 border border-slate-700 rounded-lg overflow-hidden flex flex-col"><img${ssrRenderAttr("src", item.url)}${ssrRenderAttr("alt", String(item.id))} class="w-full aspect-square object-cover bg-slate-900"><div class="p-3 text-xs text-slate-400 space-y-1"><div class="truncate">👤 ${ssrInterpolate(item.uploader || "匿名")}</div><div>🕒 ${ssrInterpolate(fmtTime(item.uploaded_at))}</div><div>🔑 ${ssrInterpolate(shortFp(item.fingerprint))}</div></div><div class="grid grid-cols-2 border-t border-slate-700"><button class="py-2 text-sm text-emerald-400 hover:bg-emerald-500/10">✓ 通过</button><button class="py-2 text-sm text-red-400 hover:bg-red-500/10 border-l border-slate-700">✕ 驳回</button></div></div>`);
        });
        _push(`<!--]--></div>`);
      }
      _push(`</main>`);
      if (unref(toast)) {
        _push(`<div class="${ssrRenderClass([unref(toast).type === "ok" ? "bg-emerald-500 text-slate-900" : "bg-red-500 text-white", "fixed bottom-6 right-6 px-4 py-3 rounded-md shadow-xl text-sm"])}">${ssrInterpolate(unref(toast).msg)}</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=index-ClPchXPd.mjs.map
