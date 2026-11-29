import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import * as jsxRuntime from "react/jsx-runtime";

import { slugifyHeading } from "@/lib/articles";
import { sanitizeExternalHttpsUrl } from "@/lib/url-validation";

function extractPlainText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join("");
  }
  if (node && typeof node === "object" && "props" in node) {
    const element = node as { props?: { children?: ReactNode } };
    return extractPlainText(element.props?.children);
  }
  return "";
}

function createMdxComponents() {
  const headingCounts = new Map<string, number>();

  const nextHeadingId = (children: ReactNode): string => {
    const base = slugifyHeading(extractPlainText(children)) || "section";
    const count = headingCounts.get(base) || 0;
    headingCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  return {
    h2: ({ children, ...props }: ComponentPropsWithoutRef<"h2">) => {
      const id = props.id || nextHeadingId(children);
      return (
        <h2
          {...props}
          id={id}
          tabIndex={-1}
          className="article-heading-balance mt-12 scroll-mt-28 text-2xl font-semibold tracking-tight text-neutral-950 focus:outline-none sm:text-3xl dark:text-white"
        >
          <a
            href={`#${id}`}
            className="group inline-flex items-baseline gap-2 no-underline hover:underline decoration-neutral-400 underline-offset-4"
          >
            <span>{children}</span>
            <span
              aria-hidden="true"
              className="mono-label text-sm font-normal text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100"
            >
              #
            </span>
          </a>
        </h2>
      );
    },
    h3: ({ children, ...props }: ComponentPropsWithoutRef<"h3">) => {
      const id = props.id || nextHeadingId(children);
      return (
        <h3
          {...props}
          id={id}
          tabIndex={-1}
          className="article-heading-balance mt-9 scroll-mt-28 text-xl font-semibold tracking-tight text-neutral-950 focus:outline-none sm:text-2xl dark:text-white"
        >
          <a
            href={`#${id}`}
            className="group inline-flex items-baseline gap-2 no-underline hover:underline decoration-neutral-400 underline-offset-4"
          >
            <span>{children}</span>
            <span
              aria-hidden="true"
              className="mono-label text-xs font-normal text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100"
            >
              #
            </span>
          </a>
        </h3>
      );
    },
    h4: ({ children, ...props }: ComponentPropsWithoutRef<"h4">) => (
      <h4
        {...props}
        className="article-heading-balance mt-7 text-lg font-semibold tracking-tight text-neutral-950 dark:text-white"
      >
        {children}
      </h4>
    ),
    p: ({ children, ...props }: ComponentPropsWithoutRef<"p">) => (
      <p
        {...props}
        className="article-body-pretty mt-5 leading-[1.8] text-neutral-700 dark:text-neutral-300"
      >
        {children}
      </p>
    ),
    ul: ({ children, ...props }: ComponentPropsWithoutRef<"ul">) => (
      <ul
        {...props}
        className="mt-5 list-disc space-y-2.5 pl-6 leading-[1.75] text-neutral-700 dark:text-neutral-300"
      >
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: ComponentPropsWithoutRef<"ol">) => (
      <ol
        {...props}
        className="mt-5 list-decimal space-y-2.5 pl-6 leading-[1.75] text-neutral-700 dark:text-neutral-300"
      >
        {children}
      </ol>
    ),
    li: ({ children, ...props }: ComponentPropsWithoutRef<"li">) => (
      <li {...props} className="article-body-pretty pl-1">
        {children}
      </li>
    ),
    blockquote: ({ children, ...props }: ComponentPropsWithoutRef<"blockquote">) => (
      <blockquote
        {...props}
        className="article-body-pretty my-7 border-l-2 border-neutral-400/70 pl-5 italic text-neutral-700 dark:border-neutral-600 dark:text-neutral-300"
      >
        {children}
      </blockquote>
    ),
    hr: (props: ComponentPropsWithoutRef<"hr">) => (
      <hr {...props} className="my-10 border-neutral-200/80 dark:border-white/10" />
    ),
    a: ({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) => {
      if (href.startsWith("/") || href.startsWith("#")) {
        return (
          <Link
            href={href}
            className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-900 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
          >
            {children}
          </Link>
        );
      }
      const safeHref = sanitizeExternalHttpsUrl(href);
      if (!safeHref) {
        return <span>{children}</span>;
      }
      return (
        <a
          {...props}
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-neutral-950 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-900 dark:text-white dark:decoration-neutral-600 dark:hover:decoration-white"
        >
          {children}
        </a>
      );
    },
    table: ({ children, ...props }: ComponentPropsWithoutRef<"table">) => (
      <div className="my-7 overflow-x-auto rounded-2xl border border-neutral-200/80 dark:border-white/10">
        <table {...props} className="w-full border-collapse text-left text-sm">
          {children}
        </table>
      </div>
    ),
    th: ({ children, ...props }: ComponentPropsWithoutRef<"th">) => (
      <th
        {...props}
        className="border-b border-neutral-200/80 bg-neutral-100/70 px-4 py-3 font-semibold text-neutral-900 dark:border-white/10 dark:bg-white/5 dark:text-white"
      >
        {children}
      </th>
    ),
    td: ({ children, ...props }: ComponentPropsWithoutRef<"td">) => (
      <td
        {...props}
        className="border-b border-neutral-200/60 px-4 py-3 text-neutral-700 dark:border-white/10 dark:text-neutral-300"
      >
        {children}
      </td>
    ),
    pre: ({ children, ...props }: ComponentPropsWithoutRef<"pre">) => (
      <pre
        {...props}
        className="my-7 overflow-x-auto rounded-2xl border border-neutral-200/80 bg-[#f5f4f0] p-4 text-sm leading-6 dark:border-white/10 dark:bg-[#131312]"
      >
        {children}
      </pre>
    ),
    code: ({ children, ...props }: ComponentPropsWithoutRef<"code">) => {
      const isCodeBlock = "data-theme" in props || "data-language" in props;
      if (isCodeBlock) {
        return (
          <code {...props} className="mono-label text-[0.875rem] leading-6">
            {children}
          </code>
        );
      }
      return (
        <code
          {...props}
          className="mono-label rounded-md border border-neutral-200/80 bg-neutral-100/90 px-1.5 py-0.5 text-[0.85em] text-neutral-900 dark:border-white/10 dark:bg-white/10 dark:text-neutral-100"
        >
          {children}
        </code>
      );
    },
    img: ({ src, alt, ...props }: ComponentPropsWithoutRef<"img">) => {
      const rawSrc = typeof src === "string" ? src : "";
      const isSafe =
        (rawSrc.startsWith("/") && !rawSrc.startsWith("//")) ||
        Boolean(sanitizeExternalHttpsUrl(rawSrc));
      if (!isSafe) {
        return null;
      }
      return (
        <figure className="my-8 space-y-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            {...props}
            src={rawSrc}
            alt={alt || ""}
            loading="lazy"
            decoding="async"
            className="w-full rounded-2xl border border-neutral-200/80 object-cover dark:border-white/10"
          />
          {alt ? (
            <figcaption className="text-center text-xs text-neutral-500 dark:text-neutral-400">
              {alt}
            </figcaption>
          ) : null}
        </figure>
      );
    },
  };
}

/**
 * Compiles trusted repository-controlled MDX into a React element on the server
 * with GitHub Flavored Markdown and build-time Shiki syntax highlighting.
 */
export async function renderTrustedMdx(source: string): Promise<ReactNode> {
  const [{ compile, run }, { default: remarkGfm }, { default: rehypePrettyCode }] =
    await Promise.all([
      import("@mdx-js/mdx"),
      import("remark-gfm"),
      import("rehype-pretty-code"),
    ]);

  const compiled = await compile(source, {
    outputFormat: "function-body",
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      [
        rehypePrettyCode,
        {
          theme: {
            light: "github-light",
            dark: "github-dark-dimmed",
          },
          keepBackground: false,
        },
      ],
    ],
  });

  const { default: MdxContent } = await run(String(compiled), {
    ...jsxRuntime,
    baseUrl: import.meta.url,
  });

  return <MdxContent components={createMdxComponents()} />;
}
