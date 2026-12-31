import { Deferred, Head, Link } from "@inertiajs/react";
import { createContext, useContext } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// ../../dist/react/index.js
var PprContext = createContext({ enabled: true });
function Ppr({ enabled = true, children }) {
	return /* @__PURE__ */ jsx(PprContext.Provider, {
		value: { enabled },
		children
	});
}
function usePprEnabled() {
	return useContext(PprContext).enabled;
}
function PprBoundary({ name, fallback, children }) {
	if (!usePprEnabled()) return /* @__PURE__ */ jsx(Fragment, { children });
	return /* @__PURE__ */ jsx(Deferred, {
		data: name,
		fallback,
		children
	});
}
// resources/js/Pages/Dashboard.tsx
function Dashboard({ user, statistics }) {
	return /* @__PURE__ */ jsxs(Ppr, { children: [/* @__PURE__ */ jsx(Head, { title: "Dashboard" }), /* @__PURE__ */ jsxs("main", {
		style: {
			fontFamily: "system-ui",
			padding: "2rem"
		},
		children: [
			/* @__PURE__ */ jsx("h1", { children: "Dashboard" }),
			/* @__PURE__ */ jsxs("p", { children: ["Welcome, ", user?.name ?? "…"] }),
			/* @__PURE__ */ jsx(PprBoundary, {
				name: "statistics",
				fallback: /* @__PURE__ */ jsx("p", {
					"data-testid": "fallback",
					children: "Loading statistics..."
				}),
				children: statistics ? /* @__PURE__ */ jsxs("div", {
					"data-testid": "resolved",
					children: [/* @__PURE__ */ jsxs("p", { children: ["Active users: ", statistics.activeUsers] }), /* @__PURE__ */ jsxs("p", { children: ["Revenue: $", statistics.monthlyRevenue] })]
				}) : null
			}),
			/* @__PURE__ */ jsx("p", { children: /* @__PURE__ */ jsx(Link, {
				href: "/dashboard",
				children: "Reload dashboard"
			}) })
		]
	})] });
}
export { Dashboard as default };
