import type { APIRoute } from "astro";
import type { ReactNode } from "react";
import { getCollection } from "astro:content";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

export async function getStaticPaths() {
  const posts = await getCollection("blog");
  return posts.map((post) => ({
    params: { slug: post.id },
    props: {
      title: post.data.title,
      publishDate: post.data.publishDate,
      updatedDate: post.data.updatedDate,
    },
  }));
}

const require = createRequire(import.meta.url);
const [geistSemiBold, geistMono] = await Promise.all([
  readFile(require.resolve("@fontsource/geist-sans/files/geist-sans-latin-600-normal.woff")),
  readFile(require.resolve("@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff")),
]);

// Mirrors the site's design tokens (global.css) and BillCard accent language.
const ink = "#171717";
const mute = "#737373";
const hairline = "#ebebeb";
const canvasSoft = "#fafafa";
const gasOrange = "#f97316";
const electricBlue = "#0070f3";

const accentBar = (color: string) => ({
  type: "div",
  props: {
    style: {
      width: "6px",
      height: "26px",
      borderRadius: "3px",
      backgroundColor: color,
    },
  },
});

const card = (title: string, dateLabel: string) => ({
  type: "div",
  props: {
    style: {
      width: "1200px",
      height: "630px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "72px 80px",
      backgroundColor: canvasSoft,
      fontFamily: "Geist",
    },
    children: [
      {
        type: "div",
        props: {
          style: { display: "flex", alignItems: "center", gap: "8px" },
          children: [
            accentBar(gasOrange),
            accentBar(electricBlue),
            {
              type: "div",
              props: {
                style: {
                  marginLeft: "14px",
                  fontFamily: "Geist Mono",
                  fontSize: "26px",
                  letterSpacing: "4px",
                  textTransform: "uppercase",
                  color: mute,
                },
                children: "electricvsgas.com",
              },
            },
          ],
        },
      },
      {
        type: "div",
        props: {
          style: {
            fontSize: "66px",
            fontWeight: 600,
            lineHeight: 1.12,
            letterSpacing: "-0.03em",
            color: ink,
            maxWidth: "1020px",
          },
          children: title,
        },
      },
      {
        type: "div",
        props: {
          style: {
            display: "flex",
            justifyContent: "space-between",
            borderTop: `1px solid ${hairline}`,
            paddingTop: "28px",
            fontFamily: "Geist Mono",
            fontSize: "22px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            color: mute,
          },
          children: [
            { type: "div", props: { children: "Cost analysis · EIA data" } },
            { type: "div", props: { children: dateLabel } },
          ],
        },
      },
    ],
  },
});

interface Props {
  title: string;
  publishDate: Date;
  updatedDate?: Date;
}

export const GET: APIRoute<Props> = async ({ props }) => {
  const date = props.updatedDate ?? props.publishDate;
  const dateLabel = date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  // satori accepts plain element-object trees at runtime; its types only name ReactNode
  const svg = await satori(card(props.title, dateLabel) as unknown as ReactNode, {
    width: 1200,
    height: 630,
    fonts: [
      { name: "Geist", data: geistSemiBold, weight: 600, style: "normal" },
      { name: "Geist Mono", data: geistMono, weight: 400, style: "normal" },
    ],
  });

  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } })
    .render()
    .asPng();

  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
