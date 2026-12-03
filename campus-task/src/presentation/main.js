import { AppViewModel } from "./viewmodels/AppViewModel.js";
import { routes } from "./navigation/router.js";
import { TopBar, SidebarNav, BottomNav } from "./components/uiKit.js";

const appEl = document.getElementById("app");

function render(state) {
  const Screen = routes[state.route] || routes.feed;
  const showNav = state.route !== "login";
  const pendingDmCount = (state.dms || []).filter((d) => d.status === "pending").length;

  appEl.innerHTML = `
    ${TopBar({ title: "Campus Task", online: state.online })}
    ${
      showNav
        ? `<div class="workspace-layout">
            ${SidebarNav(state.route, pendingDmCount)}
            ${Screen(state)}
           </div>
           ${BottomNav(state.route, pendingDmCount)}`
        : Screen(state)
    }
  `;

  if (Screen.bind) Screen.bind(AppViewModel, state);

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => AppViewModel.navigate(btn.dataset.nav));
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => console.error("SW error:", err));
    });
  }
}

AppViewModel.subscribe(render);
AppViewModel.init();
registerServiceWorker();
