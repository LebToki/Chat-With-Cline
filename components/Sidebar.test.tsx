import { mock, describe, it, expect } from "bun:test";

// Mock react and jsx-runtime BEFORE importing the component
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

// Now it's safe to import the component
import Sidebar from "./Sidebar";
import { ProviderType } from "../types";

describe("Sidebar Component Logic", () => {
  const mockSetProvider = mock((p: ProviderType) => {});
  const mockSetSettingsOpen = mock((open: boolean) => {});

  const defaultProps = {
    selectedProvider: ProviderType.GEMINI,
    setProvider: mockSetProvider,
    isSettingsOpen: false,
    setSettingsOpen: mockSetSettingsOpen,
  };

  /**
   * Helper to find an element by its type and a predicate on its props or children
   */
  const findElement = (node: any, predicate: (n: any) => boolean): any => {
    if (predicate(node)) return node;
    if (node && node.children) {
      for (const child of node.children) {
        const found = findElement(child, predicate);
        if (found) return found;
      }
    }
    return null;
  };

  it("should render an aside container", () => {
    const vnode = (Sidebar as any)(defaultProps);
    expect(vnode.type).toBe("aside");
  });

  it("should render all available providers in the settings menu", () => {
    const vnode = (Sidebar as any)(defaultProps);
    const providers = Object.values(ProviderType);

    providers.forEach(provider => {
      const button = findElement(vnode, (n) =>
        n.type === "button" && n.children && n.children.includes(provider)
      );
      expect(button).not.toBeNull();
    });
  });

  it("should call setProvider when a provider button is clicked", () => {
    const vnode = (Sidebar as any)(defaultProps);

    const anthropicButton = findElement(vnode, (n) =>
      n.type === "button" && n.children && n.children.includes(ProviderType.ANTHROPIC)
    );

    expect(anthropicButton).not.toBeNull();
    anthropicButton.props.onClick();

    expect(mockSetProvider).toHaveBeenCalledWith(ProviderType.ANTHROPIC);
  });

  it("should apply active styling to the selected provider", () => {
    const props = {
      ...defaultProps,
      selectedProvider: ProviderType.OPENAI
    };
    const vnode = (Sidebar as any)(props);

    const openaiButton = findElement(vnode, (n) =>
      n.type === "button" && n.children && n.children.includes(ProviderType.OPENAI)
    );

    expect(openaiButton.props.className).toContain("text-blue-400");
    expect(openaiButton.props.className).toContain("font-bold");

    const geminiButton = findElement(vnode, (n) =>
      n.type === "button" && n.children && n.children.includes(ProviderType.GEMINI)
    );
    expect(geminiButton.props.className).not.toContain("text-blue-400 font-bold");
  });

  it("should render navigation buttons with correct tooltips", () => {
    const vnode = (Sidebar as any)(defaultProps);

    const tooltips = ["Directives", "Repository", "Metrics", "Settings"];
    tooltips.forEach(text => {
      const span = findElement(vnode, (n) => n.type === "span" && n.children && n.children.includes(text));
      expect(span).not.toBeNull();
      expect(span.props.className).toContain("opacity-0 group-hover:opacity-100");
    });
  });
});
