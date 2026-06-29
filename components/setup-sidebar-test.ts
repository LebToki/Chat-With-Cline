import { mock } from "bun:test";

mock.module("react", () => {
  const createElement = (type: any, props: any, ...children: any[]) => ({
    type,
    props: props || {},
    children: children.flat(),
    $$typeof: Symbol.for('react.element'),
  });
  return {
    default: { createElement },
    createElement,
    useState: (initial: any) => [initial, () => {}],
    useMemo: (factory: any) => factory(),
    useCallback: (cb: any) => cb,
    useEffect: () => {},
    useRef: (initial: any) => ({ current: initial }),
  };
});

mock.module("react/jsx-dev-runtime", () => ({
  jsxDEV: (type: any, props: any) => {
    const { children, ...rest } = props || {};
    return {
      type,
      props: rest,
      children: Array.isArray(children) ? children.flat() : (children ? [children] : []),
      $$typeof: Symbol.for('react.element'),
    };
  },
}));

mock.module("../constants", () => ({
  Icons: {
    Logo: () => ({ type: "svg", props: { "data-testid": "logo-icon" } }),
    Cpu: () => ({ type: "svg", props: { "data-testid": "cpu-icon" } }),
    Folder: () => ({ type: "svg", props: { "data-testid": "folder-icon" } }),
    Zap: () => ({ type: "svg", props: { "data-testid": "zap-icon" } }),
    Settings: () => ({ type: "svg", props: { "data-testid": "settings-icon" } }),
  },
  CLINE_BLUE: "#3b82f6",
}));
