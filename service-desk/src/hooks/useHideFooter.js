import { useEffect } from "react";

const BODY_CLASS = "hide-site-footer";
const COUNT_KEY = "modalFooterHideCount";
const SCROLL_KEY = "modalScrollPosition";

const lockBodyScroll = () => {
  if (typeof document === "undefined") return;
  const body = document.body;
  const scrollY = window.scrollY || window.pageYOffset || 0;

  body.dataset[SCROLL_KEY] = scrollY;
  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.width = "100%";
  body.style.overflowY = "scroll";
  body.classList.add(BODY_CLASS);
};

const unlockBodyScroll = () => {
  if (typeof document === "undefined") return;
  const body = document.body;
  const storedY = Number(body.dataset[SCROLL_KEY] || 0);

  body.style.position = "";
  body.style.top = "";
  body.style.width = "";
  body.style.overflowY = "";
  body.classList.remove(BODY_CLASS);
  delete body.dataset[SCROLL_KEY];
  window.scrollTo(0, storedY);
};

const incrementHideCount = () => {
  if (typeof document === "undefined") return;
  const body = document.body;
  const current = Number(body.dataset[COUNT_KEY] || 0);
  const nextValue = current + 1;
  body.dataset[COUNT_KEY] = nextValue;
  if (nextValue === 1) {
    lockBodyScroll();
  }
};

const decrementHideCount = () => {
  if (typeof document === "undefined") return;
  const body = document.body;
  const current = Number(body.dataset[COUNT_KEY] || 0);
  const nextValue = Math.max(current - 1, 0);

  if (nextValue === 0) {
    delete body.dataset[COUNT_KEY];
    unlockBodyScroll();
  } else {
    body.dataset[COUNT_KEY] = nextValue;
  }
};

export const useHideFooter = (isActive = true) => {
  useEffect(() => {
    if (!isActive) {
      return;
    }

    incrementHideCount();

    return () => {
      decrementHideCount();
    };
  }, [isActive]);
};
