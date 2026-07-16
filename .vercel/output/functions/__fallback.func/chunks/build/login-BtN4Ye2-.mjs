import { defineComponent, ref, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrInterpolate, ssrIncludeBooleanAttr } from 'vue/server-renderer';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "login",
  __ssrInlineRender: true,
  setup(__props) {
    const password = ref("");
    const loading = ref(false);
    const error = ref("");
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "min-h-screen flex items-center justify-center px-4" }, _attrs))}><form class="w-full max-w-sm bg-slate-800/60 border border-slate-700 rounded-xl p-8 shadow-xl"><h1 class="text-2xl font-semibold text-emerald-400 mb-6 text-center">☁︎ 拼图审核后台</h1><label class="block text-sm text-slate-300 mb-2">管理员密码</label><input${ssrRenderAttr("value", unref(password))} type="password" autocomplete="current-password" class="w-full px-3 py-2 rounded-md bg-slate-900 border border-slate-700 focus:outline-none focus:border-emerald-400 text-slate-100" placeholder="••••••••">`);
      if (unref(error)) {
        _push(`<p class="text-red-400 text-sm mt-3">${ssrInterpolate(unref(error))}</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<button type="submit"${ssrIncludeBooleanAttr(unref(loading)) ? " disabled" : ""} class="mt-6 w-full py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-medium disabled:opacity-60">${ssrInterpolate(unref(loading) ? "登录中…" : "登录")}</button></form></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/login.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=login-BtN4Ye2-.mjs.map
