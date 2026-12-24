"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, RotateCcw, SendHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { LogoMark } from "@/components/layout/Logo";
import Price from "@/components/shared/Price";
import { apiFetch } from "@/lib/api";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { clearChat, OPEN_EVENT, readChat, saveChat } from "./open";

const TEASER_KEY = "pixelmart-chat-teaser";
const HIDDEN_ON = ["/checkout", "/payment"]; // nothing should sit over the payment steps

const STARTERS = ["Find me something under $15", "How do I become a seller?", "Can I get a refund?", "How can I contact you?"];

// The server names a page; the paths and labels stay here
const pagesFor = (role) => ({
  products: { href: "/products", label: "Browse all products" },
  "become-seller": { href: "/become-seller", label: "Become a seller" },
  compare: { href: "/compare", label: "Compare products" },
  cart: { href: "/cart", label: "Open your cart" },
  purchases: { href: `/dashboard/${role === "seller" ? "seller" : "buyer"}/purchases`, label: "My purchases" },
  wishlist: { href: `/dashboard/${role === "seller" ? "seller" : "buyer"}/wishlist`, label: "Your wishlist" },
  login: { href: "/login", label: "Log in" },
  register: { href: "/register", label: "Create an account" },
  about: { href: "/about", label: "About PixelMart" },
  contact: { href: "/contact", label: "Contact us" },
  terms: { href: "/terms", label: "Read the terms" },
  privacy: { href: "/privacy", label: "Privacy policy" },
});

// Our own email and phone number in a reply can be tapped to write or call
const CONTACT_LINKS = { [SITE.email]: `mailto:${SITE.email}`, [SITE.phone]: `tel:${SITE.phone.replace(/\s/g, "")}` };
const CONTACT_PATTERN = new RegExp(`(${Object.keys(CONTACT_LINKS).map((value) => value.replace(/[.+]/g, "\\$&")).join("|")})`);
const withContactLinks = (text) =>
  text.split(CONTACT_PATTERN).map((part, index) =>
    CONTACT_LINKS[part] ? <a key={index} href={CONTACT_LINKS[part]} className="whitespace-nowrap text-lime underline underline-offset-4 hover:text-lime-hi">{part}</a> : part
  );

const Typing = () => (
  <div className="flex w-fit items-center gap-1.5 rounded-[4px] bg-paper-3 px-4 py-3.5" role="status" aria-label="The assistant is typing">
    {[0, 1, 2].map((dot) => (
      <span key={dot} className="size-2 animate-[pixel-blink_1.1s_ease-in-out_infinite] bg-lime" style={{ animationDelay: `${dot * 160}ms` }} aria-hidden="true" />
    ))}
  </div>
);

const ProductRow = ({ product, onOpen }) => (
  <Link href={`/products/${product._id}`} onClick={onOpen} className="group flex items-center gap-3 rounded-[4px] border border-rule bg-paper p-2 transition-colors hover:border-lime">
    <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
      <Image src={product.thumbnail} alt="" fill sizes="64px" className="object-cover" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[0.95rem] text-ink group-hover:text-lime">{product.name}</span>
      <span className="flex items-baseline justify-between gap-2">
        <span className="truncate text-xs text-steel">{product.fileType}, {product.categoryName}</span>
        <Price price={product.price} discountPrice={product.discountPrice} size="text-sm" className="[&>.line-through]:text-xs" />
      </span>
    </span>
  </Link>
);

// The chat bubble: finds products and answers questions about PixelMart through the Express AI route
const Assistant = ({ role }) => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const input = useRef(null);
  const log = useRef(null);
  const bubble = useRef(null);
  const pages = pagesFor(role);

  const openChat = () => {
    setMessages((current) => (current.length ? current : readChat()));
    setTeaser(false);
    setOpen(true);
  };
  const closeChat = () => {
    setOpen(false);
    bubble.current?.focus({ preventScroll: true });
  };

  // Other parts of the page can open the chat
  useEffect(() => {
    const onOpen = () => {
      setMessages((current) => (current.length ? current : readChat()));
      setTeaser(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // One short invitation per visit
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (sessionStorage.getItem(TEASER_KEY)) return;
        sessionStorage.setItem(TEASER_KEY, "1");
        setTeaser(true);
      } catch {
        // Storage is blocked, so skip the invitation
      }
    }, 7000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!teaser) return undefined;
    const timer = setTimeout(() => setTeaser(false), 9000);
    return () => clearTimeout(timer);
  }, [teaser]);

  // Keep the newest message in view; on a computer the cursor is ready to type
  useEffect(() => {
    if (!open) return;
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [open, messages, waiting]);
  useEffect(() => {
    if (open && window.matchMedia("(hover: hover)").matches) input.current?.focus();
  }, [open]);

  const send = async (text) => {
    const content = text.trim().slice(0, 500);
    if (!content || waiting) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setDraft("");
    setWaiting(true);
    try {
      const history = next.filter((message) => !message.failed).slice(-8).map(({ role: from, content: said }) => ({ role: from, content: said }));
      const answer = await apiFetch("/ai/chat", { method: "POST", body: { messages: history } });
      const done = [...next, { role: "assistant", content: answer.reply, products: answer.products, page: answer.page }];
      setMessages(done);
      saveChat(done);
    } catch (error) {
      setMessages([...next, { role: "assistant", content: error.message, failed: true, retry: content }]);
    } finally {
      setWaiting(false);
    }
  };

  const retry = (message) => {
    setMessages((current) => current.slice(0, -2));
    setDraft(message.retry);
    input.current?.focus();
  };

  const restart = () => {
    clearChat();
    setMessages([]);
    input.current?.focus();
  };

  // Following a link closes the chat so the page is in view. The conversation is kept for next time.
  const followLink = () => setOpen(false);

  if (HIDDEN_ON.some((path) => pathname.startsWith(path))) return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            role="dialog"
            aria-label="PixelMart assistant"
            onKeyDown={(event) => event.key === "Escape" && closeChat()}
            className="fixed inset-x-0 bottom-0 z-[45] flex h-[min(88svh,42rem)] flex-col border border-rule-2 bg-paper-2 shadow-[0_-12px_60px_rgb(0_0_0/0.55)] sm:inset-x-auto sm:right-6 sm:bottom-24 sm:h-[min(36rem,calc(100svh-8rem))] sm:w-[24rem] sm:rounded-[6px]"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "bottom right" }}
          >
            <header className="flex items-center gap-3 border-b border-rule px-4 py-3">
              <LogoMark className="size-8" />
              <div className="min-w-0 flex-1">
                <p className="text-ink">PixelMart assistant</p>
                <p className="flex items-center gap-1.5 text-xs text-steel"><span className="live-dot" aria-hidden="true" /> AI, answers can be wrong</p>
              </div>
              {messages.length > 0 && (
                <button type="button" onClick={restart} disabled={waiting} aria-label="Start a new chat" className="inline-flex size-9 items-center justify-center rounded-full text-steel hover:bg-paper-3 hover:text-ink">
                  <RotateCcw className="size-4" />
                </button>
              )}
              <button type="button" onClick={closeChat} aria-label="Close the assistant" className="inline-flex size-9 items-center justify-center rounded-full text-steel hover:bg-paper-3 hover:text-ink">
                <X className="size-5" />
              </button>
            </header>

            <div ref={log} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5 [scrollbar-color:var(--color-rule-2)_transparent] [scrollbar-width:thin]" role="log" aria-live="polite">
              {messages.length === 0 && (
                <div>
                  <p className="text-2xl leading-tight font-light text-ink">Hi! What are you looking for?</p>
                  <p className="mt-2 text-[0.95rem] text-ink-2">I can find products and answer questions about buying, selling and PixelMart.</p>
                  <div className="mt-5 grid gap-2">
                    {STARTERS.map((starter) => (
                      <button key={starter} type="button" onClick={() => send(starter)} className="group flex items-center justify-between gap-3 rounded-[4px] border border-rule-2 px-3.5 py-2.5 text-left text-[0.95rem] text-ink-2 transition-colors hover:border-lime hover:text-ink">
                        {starter}
                        <ArrowRight className="size-4 shrink-0 text-steel group-hover:text-lime" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message, index) => {
                const page = message.role === "assistant" && pages[message.page];
                return (
                  <div key={index} className={cn("flex animate-[page-enter_300ms_var(--ease-out)] flex-col gap-2", message.role === "user" ? "items-end" : "items-start")}>
                    <p className={cn("max-w-[88%] rounded-[4px] px-3.5 py-2.5 text-[0.95rem] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]", message.role === "user" ? "bg-lime font-normal text-lime-ink" : "bg-paper-3 text-ink", message.failed && "text-danger")}>
                      {message.role === "assistant" ? withContactLinks(message.content) : message.content}
                    </p>
                    {message.failed && (
                      <button type="button" onClick={() => retry(message)} className="text-sm text-lime hover:underline">Edit and send again</button>
                    )}
                    {message.products?.length > 0 && (
                      <div className="grid w-full gap-2">
                        {message.products.map((product) => <ProductRow key={product._id} product={product} onOpen={followLink} />)}
                      </div>
                    )}
                    {page && (
                      <Link href={page.href} onClick={followLink} className="inline-flex items-center gap-1.5 rounded-full border border-rule-2 px-3.5 py-1.5 text-sm text-ink transition-colors hover:border-lime hover:text-lime">
                        {page.label} <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                );
              })}
              {waiting && <Typing />}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                send(draft);
              }}
              className="flex items-center gap-2 border-t border-rule p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              <label htmlFor="assistant-input" className="sr-only">Your message</label>
              <input
                id="assistant-input"
                ref={input}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={500}
                autoComplete="off"
                placeholder="Ask about products or PixelMart"
                className="h-11 min-w-0 flex-1 rounded-full border border-rule-2 bg-paper px-4 text-base text-ink outline-none placeholder:text-steel focus:border-lime"
              />
              <button type="submit" disabled={!draft.trim() || waiting} aria-label="Send" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-lime text-lime-ink transition-[background-color,opacity] hover:bg-lime-hi disabled:opacity-40">
                <SendHorizontal className="size-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn("fixed right-4 bottom-4 z-40 flex items-center gap-3 sm:right-6 sm:bottom-6", open && "max-sm:hidden")}>
        <AnimatePresence>
          {teaser && !open && (
            <motion.div
              key="teaser"
              className="flex items-center rounded-full border border-rule-2 bg-paper-2 pr-1.5 shadow-lg"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
            >
              <button type="button" onClick={openChat} className="py-2.5 pl-4 text-sm text-ink hover:text-lime">Need help choosing?</button>
              <button type="button" onClick={() => setTeaser(false)} aria-label="Dismiss" className="ml-1 inline-flex size-7 items-center justify-center rounded-full text-steel hover:text-ink"><X className="size-3.5" /></button>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          ref={bubble}
          type="button"
          onClick={open ? closeChat : openChat}
          aria-expanded={open}
          aria-label={open ? "Close the assistant" : "Ask the PixelMart assistant"}
          className="inline-flex size-14 items-center justify-center rounded-full bg-lime text-lime-ink shadow-[0_8px_30px_color-mix(in_oklch,var(--color-lime)_30%,transparent)] transition-[transform,background-color] duration-200 hover:scale-105 hover:bg-lime-hi active:scale-95"
        >
          {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        </button>
      </div>
    </>
  );
};

export default Assistant;
