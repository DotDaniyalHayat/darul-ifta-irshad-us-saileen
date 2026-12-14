import { Fragment } from "react";
import type { DailyPost } from "@/data/dailyPostsApi";

export type ReadingLanguage = "ur" | "en";

export function localizedPostValue(post: DailyPost, field: "title" | "excerpt" | "content" | "featuredImageAlt" | "seoDescription", language: ReadingLanguage) {
  const suffix = language === "ur" ? ["Ur", "Ar", "En"] : ["En", "Ur", "Ar"];
  for (const ending of suffix) {
    const key = `${field}${ending}` as keyof DailyPost;
    const value = post[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return "";
}

function safeUrl(value: string) {
  return value.startsWith("/manus-storage/") || /^https:\/\//i.test(value) ? value : undefined;
}

function inlineText(value: string) {
  const tokens = value.split(/(!?\[[^\]]*\]\([^)]*\)|\*\*[^*]+\*\*|_[^_]+_)/g);
  return tokens.map((token, index) => {
    const image = token.match(/^!\[([^\]]*)\]\(([^)]*)\)$/);
    if (image) {
      const source = safeUrl(image[2]);
      return source ? <img key={index} src={source} alt={image[1]} className="my-5 max-h-[420px] w-full object-cover" loading="lazy" /> : token;
    }
    const link = token.match(/^\[([^\]]+)\]\(([^)]*)\)$/);
    if (link) {
      const href = safeUrl(link[2]);
      return href ? <a key={index} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noreferrer" : undefined} className="font-semibold text-[#2878D0] dark:text-[#93C5FD] underline decoration-[#2878D0]/60 underline-offset-4">{link[1]}</a> : token;
    }
    if (token.startsWith("**") && token.endsWith("**")) return <strong key={index}>{token.slice(2, -2)}</strong>;
    if (token.startsWith("_") && token.endsWith("_")) return <em key={index}>{token.slice(1, -1)}</em>;
    return <Fragment key={index}>{token}</Fragment>;
  });
}

export function DailyPostContent({ value, language }: { value: string; language: ReadingLanguage }) {
  const urdu = language === "ur";
  const lines = value.replace(/\r\n/g, "\n").split("\n");
  const nodes: React.ReactNode[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index += 1; continue; }
    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      const Heading = heading[1].length === 2 ? "h2" : "h3";
      const headingClass = urdu
        ? Heading === "h2"
          ? "mt-10 urdu-h2 text-[#123B66] dark:text-white"
          : "mt-8 urdu-h3 text-[#123B66] dark:text-[#DCEBFA]"
        : Heading === "h2"
          ? "mt-10 font-display text-3xl text-[#123B66] dark:text-white sm:text-4xl"
          : "mt-8 font-display text-2xl text-[#123B66] dark:text-[#DCEBFA]";
      nodes.push(<Heading key={index} className={headingClass}>{inlineText(heading[2])}</Heading>);
      index += 1;
      continue;
    }
    if (line.startsWith("> ")) {
      nodes.push(
        <blockquote
          key={index}
          className={`my-7 rounded-xl border-s-4 border-[#2878D0] bg-[#EDF4FB] dark:bg-[#0D2340]/80 px-5 py-4 text-[#172B45] dark:text-[#DCEBFA] ${
            urdu ? "urdu-fatwa-answer" : "font-sans text-base leading-8"
          }`}
        >
          {inlineText(line.slice(2))}
        </blockquote>
      );
      index += 1;
      continue;
    }
    const unordered = /^[-*]\s+(.+)$/.exec(line);
    if (unordered) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) { items.push(lines[index].trim().replace(/^[-*]\s+/, "")); index += 1; }
      nodes.push(
        <ul
          key={index}
          className={`my-5 list-disc space-y-2 ps-6 text-[#172B45] dark:text-[#DCEBFA] ${
            urdu ? "urdu-body" : "font-sans text-base leading-8"
          }`}
        >
          {items.map((item, itemIndex) => <li key={itemIndex}>{inlineText(item)}</li>)}
        </ul>
      );
      continue;
    }
    const ordered = /^\d+\.\s+(.+)$/.exec(line);
    if (ordered) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) { items.push(lines[index].trim().replace(/^\d+\.\s+/, "")); index += 1; }
      nodes.push(
        <ol
          key={index}
          className={`my-5 list-decimal space-y-2 ps-6 text-[#172B45] dark:text-[#DCEBFA] ${
            urdu ? "urdu-body" : "font-sans text-base leading-8"
          }`}
        >
          {items.map((item, itemIndex) => <li key={itemIndex}>{inlineText(item)}</li>)}
        </ol>
      );
      continue;
    }
    nodes.push(
      <p
        key={index}
        className={
          urdu
            ? "urdu-body text-[#172B45] dark:text-[#EFF6FD]"
            : "font-sans text-base leading-8 text-[#172B45] dark:text-[#EFF6FD]"
        }
      >
        {inlineText(line)}
      </p>
    );
    index += 1;
  }
  return <div lang={urdu ? "ur" : "en"} dir={urdu ? "rtl" : "ltr"} className="space-y-5">{nodes}</div>;
}
