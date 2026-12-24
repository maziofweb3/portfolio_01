"use client";

import {
  Children,
  isValidElement,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";

type TabPanelElementProps = {
  "data-blog-tab-label"?: string;
  children?: ReactNode;
};

type BlogTabsProps = {
  title?: string;
  children?: ReactNode;
};

export function BlogTabs({ title, children }: BlogTabsProps) {
  const panels = Children.toArray(children).filter(
    isValidElement
  ) as Array<ReactElement<TabPanelElementProps>>;

  const items = panels.map((panel, index) => ({
    label: panel.props["data-blog-tab-label"] || `Option ${index + 1}`,
    content: panel.props.children,
  }));

  const [active, setActive] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = Math.min(active, Math.max(items.length - 1, 0));

  const focusTab = (index: number) => {
    const count = items.length;
    if (count === 0) return;
    const next = (index + count) % count;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      focusTab(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      focusTab(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusTab(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusTab(items.length - 1);
    }
  };

  if (items.length === 0) {
    return <>{children}</>;
  }

  return (
    <div className="blog-tabs" data-blog-tabs>
      {title && <div className="blog-tabs-title">{title}</div>}
      <div
        className="blog-tabs-list"
        role="tablist"
        aria-label={title || "Tutorial choices"}
      >
        {items.map((item, index) => {
          const selected = index === current;
          return (
            <button
              key={`${item.label}-${index}`}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${index}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`blog-tabs-trigger${selected ? " is-active" : ""}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, index) => {
        const selected = index === current;
        return (
          <div
            key={`${item.label}-${index}`}
            id={`${baseId}-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${index}`}
            hidden={!selected}
            tabIndex={0}
            className="blog-tabs-panel"
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
