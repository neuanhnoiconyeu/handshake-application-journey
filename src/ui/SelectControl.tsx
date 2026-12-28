import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { Icon } from "./Icon";
import { settle } from "./motion";
import styles from "./SelectControl.module.css";

type Option<Value extends string> = { value: Value; label: string };

export function SelectControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  placeholder,
  icon,
  className,
  id,
  invalid,
  describedBy,
}: {
  label: string;
  options: readonly Option<Value>[];
  value: Value | "";
  onChange: (value: Value) => void;
  placeholder?: string;
  icon?: "filter" | "sort";
  className?: string | undefined;
  id?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const toggle = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const requestedOpen = useRef(false);
  const typing = useRef({ buffer: "", at: 0 });
  const listId = useId();
  const reduced = useReducedMotion();
  const selected = options.findIndex((option) => option.value === value);
  const optionId = (index: number) => `${listId}-${index}`;

  function updateOpen(next: boolean) {
    requestedOpen.current = next;
    setOpen(next);
  }

  function show(index = Math.max(0, selected)) {
    setActive(index);
    updateOpen(true);
  }

  function pick(index: number) {
    const option = options[index];
    if (option) onChange(option.value);
    updateOpen(false);
  }

  function hidePopup() {
    const popup = list.current;
    if (popup?.hidePopover && popup.matches(":popover-open"))
      popup.hidePopover();
  }

  useLayoutEffect(() => {
    if (!open) {
      if (reduced) hidePopup();
      return;
    }
    const button = toggle.current;
    const popup = list.current;
    if (!button || !popup) return;
    const trigger = button;
    const menu = popup;

    function position() {
      const box = trigger.getBoundingClientRect();
      const viewport = window.visualViewport;
      const visibleTop = viewport?.offsetTop ?? 0;
      const visibleLeft = viewport?.offsetLeft ?? 0;
      const visibleBottom =
        visibleTop + (viewport?.height ?? window.innerHeight);
      const visibleWidth = viewport?.width ?? window.innerWidth;
      const below = Math.max(0, visibleBottom - box.bottom - 12);
      const above = Math.max(0, box.top - visibleTop - 12);
      const desired = Math.min(options.length * 44 + 10, 370);
      const opensUp = below < desired && above > below;
      const width = Math.min(visibleWidth - 16, Math.max(box.width, 176));
      menu.style.width = `${width}px`;
      menu.style.left = `${Math.max(visibleLeft + 8, Math.min(box.left, visibleLeft + visibleWidth - width - 8))}px`;
      menu.style.maxHeight = `${Math.max(0, Math.min(opensUp ? above : below, desired))}px`;
      menu.style.top = opensUp ? "auto" : `${box.bottom + 6}px`;
      menu.style.bottom = opensUp
        ? `${window.innerHeight - box.top + 6}px`
        : "auto";
      menu.style.transformOrigin = opensUp ? "bottom left" : "top left";
    }

    function onScroll(event: Event) {
      if (!(event.target instanceof Node) || !menu.contains(event.target))
        position();
    }

    position();
    if (menu.showPopover && !menu.matches(":popover-open")) menu.showPopover();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", onScroll, true);
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);

    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", onScroll, true);
      window.visualViewport?.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("scroll", position);
    };
  }, [open, options.length, reduced]);

  useLayoutEffect(() => {
    if (!open || !list.current) return;
    const menu = list.current;
    const target = menu.children[active] as HTMLElement | undefined;
    if (!target) return;
    const top = target.offsetTop;
    const bottom = top + target.offsetHeight;
    if (top < menu.scrollTop) menu.scrollTop = top;
    else if (bottom > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = bottom - menu.clientHeight;
  }, [active, open]);

  useEffect(() => {
    if (!open) return;
    function onOutside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (
        !toggle.current?.contains(event.target) &&
        !list.current?.contains(event.target)
      ) {
        requestedOpen.current = false;
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onOutside, true);
    return () => document.removeEventListener("pointerdown", onOutside, true);
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      updateOpen(false);
    } else if (event.key === "Tab" && open) {
      pick(active);
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      let next = Math.max(selected, 0);
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = options.length - 1;
      if (open && event.key === "ArrowDown")
        next = Math.min(active + 1, options.length - 1);
      if (open && event.key === "ArrowUp") next = Math.max(active - 1, 0);
      show(next);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) pick(active);
      else show();
    } else if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey
    ) {
      const at = performance.now();
      const key = event.key.toLowerCase();
      const buffer =
        at - typing.current.at < 600 ? typing.current.buffer + key : key;
      typing.current = { buffer, at };
      const repeated = [...buffer].every((character) => character === key);
      const query = repeated ? key : buffer;
      const start = repeated ? (open ? active + 1 : selected + 1) : 0;
      const match = Array.from(
        { length: options.length },
        (_, offset) => (start + offset) % options.length,
      ).find((index) => options[index]?.label.toLowerCase().startsWith(query));
      if (match !== undefined) {
        event.preventDefault();
        show(match);
      }
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        id={id}
        ref={toggle}
        role="combobox"
        aria-label={label}
        aria-controls={listId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-activedescendant={open ? optionId(active) : undefined}
        aria-required={invalid === undefined ? undefined : true}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={styles.trigger}
        onKeyDown={onKeyDown}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          if (open) updateOpen(false);
          else show();
        }}
        onBlur={() => {
          if (requestedOpen.current) updateOpen(false);
        }}
      >
        {icon && <Icon name={icon} />}
        <span className={styles.value}>
          {options[selected]?.label ?? placeholder}
        </span>
        <span className={styles.chevron}>
          <Icon name="chevron" size={16} />
        </span>
      </button>
      <m.div
        id={listId}
        role="listbox"
        aria-label={label}
        ref={list}
        popover={
          typeof HTMLElement.prototype.showPopover === "function"
            ? "manual"
            : undefined
        }
        inert={!open}
        aria-hidden={!open}
        className={styles.popup}
        initial={false}
        animate={open ? "open" : "closed"}
        variants={{
          open: { opacity: 1, y: 0, scale: 1 },
          closed: {
            opacity: 0,
            y: reduced ? 0 : -6,
            scale: reduced ? 1 : 0.96,
          },
        }}
        transition={reduced ? { duration: 0 } : settle("standard")}
        onAnimationComplete={(definition) => {
          if (definition === "closed" && !requestedOpen.current) hidePopup();
        }}
      >
        {options.map((option, index) => (
          <div
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={option.value === value}
            data-active={index === active}
            className={styles.option}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => pick(index)}
          >
            <span>{option.label}</span>
            {option.value === value && <Icon name="check" size={16} />}
          </div>
        ))}
      </m.div>
    </div>
  );
}
