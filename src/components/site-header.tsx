"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAV } from "@/lib/nav";

/**
 * 공개 사이트 공통 상단 헤더. 로고 + 가로로 밀리는 서비스 칩 메뉴.
 *
 * 햄버거 대신 칩을 늘어놓는 이유: 모바일에서 메뉴를 열어 보지 않으면 다른 서비스가 있는지조차
 * 모른다. 칩은 늘 보이고 한 번 밀면 전부 보인다. 지금 보고 있는 메뉴는 강조하고 보이게 스크롤한다.
 * 페이지의 h1 은 각 페이지가 갖는다 — 로고는 h1 이 아니다.
 */
export default function SiteHeader() {
  const path = usePathname() ?? "/";
  const listRef = useRef<HTMLUListElement>(null);
  const active = NAV.find((n) => n.match(path));

  // 현재 메뉴 칩이 화면 밖이면 가로로만 스크롤해 보여 준다 (scrollIntoView 는 세로 스크롤도 건드려서 안 쓴다)
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !el) return;
    const left = el.offsetLeft - list.clientWidth / 2 + el.clientWidth / 2;
    list.scrollTo({ left: Math.max(0, left), behavior: "auto" });
  }, [path]);

  return (
    <header className="sticky top-0 z-40 border-b border-foreground/5 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <nav aria-label="서비스 메뉴" className="mx-auto flex w-full max-w-[480px] items-center gap-2 pl-4">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center text-base font-extrabold tracking-tight text-primary"
        >
          몇점이야?
        </Link>
        {/* 양 끝을 흐리게 해서 칩이 더 있다는 걸 보여 준다 */}
        <ul
          ref={listRef}
          className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-2 [mask-image:linear-gradient(to_right,transparent,black_10px,black_calc(100%-16px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {NAV.map((n) => {
            const on = n === active;
            return (
              <li key={n.href} className="shrink-0">
                {/* 터치 영역은 44px, 보이는 알약은 32px */}
                <Link href={n.href} aria-current={on ? "page" : undefined} className="flex min-h-11 items-center">
                  <span
                    className={`flex h-8 items-center gap-1 whitespace-nowrap rounded-full px-3 text-xs font-bold transition ${
                      on ? "bg-primary text-white" : "bg-white text-foreground/70 shadow-sm hover:text-primary"
                    }`}
                  >
                    <span aria-hidden>{n.emoji}</span>
                    {n.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
