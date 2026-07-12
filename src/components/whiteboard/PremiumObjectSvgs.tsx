"use client";

import { motion } from "framer-motion";
import { matchBrandIcon } from "@/lib/explainer/brand-icons";
import { useState, useEffect } from "react";
import { fetchIconifyIcon } from "@/lib/explainer/iconify";

/**
 * Premium SVG object library.
 *
 * Maps object descriptions (from the LLM) to rich, detailed SVG illustrations.
 * When the narration says "apple", the engine shows a realistic apple SVG —
 * not a generic box icon.
 *
 * Matching logic:
 * 1. Check description keywords against keyword→svg map
 * 2. Fall back to object type (person, object, environment)
 * 3. Final fallback: generic premium card
 */

export type SvgKind =
  | "apple" | "letter" | "envelope" | "mail" | "package"
  | "person" | "child" | "chef" | "worker" | "librarian"
  | "server" | "database" | "computer" | "laptop" | "phone" | "screen"
  | "button" | "message" | "email" | "chat"
  | "searchbar" | "query" | "webpage" | "browser" | "request" | "response"
  | "router" | "firewall" | "code" | "api" | "url"
  | "thumbnail" | "video" | "player" | "image" | "play" | "pause" | "stop"
  | "text" | "input" | "form" | "menu" | "icon" | "notification" | "bell"
  | "document" | "file" | "folder" | "calendar" | "chart" | "graph"
  | "cart" | "store" | "shop" | "tag" | "price" | "receipt"
  | "book" | "shelf" | "desk" | "drawer" | "table" | "chair"
  | "pot" | "pan" | "kitchen" | "food" | "cup" | "plate"
  | "plant" | "tree" | "flower" | "leaf" | "sun" | "water" | "cloud" | "rain"
  | "car" | "truck" | "house" | "building" | "door" | "window"
  | "money" | "coin" | "card" | "wallet"
  | "lock" | "key" | "shield" | "password"
  | "gear" | "clock" | "lightbulb" | "star" | "heart" | "eye" | "brain"
  | "arrow" | "label" | "counter" | "check" | "warning" | "info"
  | "plus" | "minus" | "equals" | "number" | "result" | "sum" | "total"
  | "basket" | "group" | "sign" | "list" | "map" | "globe"
  | "box" | "default";

/** Match an object description to an SVG kind */
export function matchSvgKind(description: string, type: string): SvgKind {
  const d = description.toLowerCase();

  // Food
  if (d.includes("apple")) return "apple";

  // Mail / communication
  if (d.includes("envelope")) return "envelope";
  if (d.includes("letter")) return "letter";
  if (d.includes("mail") || d.includes("postal")) return "mail";
  if (d.includes("package") || d.includes("parcel")) return "package";
  if (d.includes("email")) return "email";
  if (d.includes("chat") || d.includes("speech") || d.includes("bubble")) return "chat";
  if (d.includes("message")) return "message";

  // People
  if (d.includes("chef") || d.includes("cook")) return "chef";
  if (d.includes("child") || d.includes("kid") || d.includes("boy") || d.includes("girl")) return "child";
  if (d.includes("librarian")) return "librarian";
  if (d.includes("worker") || d.includes("employee") || d.includes("receptionist")) return "worker";
  if (d.includes("person") || d.includes("people") || d.includes("user") || d.includes("customer") || d.includes("human")) return "person";

  // Tech
  if (d.includes("server")) return "server";
  if (d.includes("database")) return "database";
  if (d.includes("laptop")) return "laptop";
  if (d.includes("phone") || d.includes("smartphone") || d.includes("mobile")) return "phone";
  if (d.includes("screen") || d.includes("monitor") || d.includes("display")) return "screen";
  if (d.includes("computer") || d.includes("pc")) return "computer";
  if (d.includes("button")) return "button";
  if (d.includes("searchbar") || d.includes("search bar") || d.includes("search field") || d.includes("search box")) return "searchbar";
  if (d.includes("query") || d.includes("search term") || d.includes("keyword")) return "query";
  if (d.includes("webpage") || d.includes("web page") || d.includes("page")) return "webpage";
  if (d.includes("browser")) return "browser";
  if (d.includes("request")) return "request";
  if (d.includes("response") || d.includes("reply") || d.includes("answer")) return "response";
  if (d.includes("router")) return "router";
  if (d.includes("firewall")) return "firewall";
  if (d.includes("code") || d.includes("program") || d.includes("script")) return "code";
  if (d.includes("api")) return "api";
  if (d.includes("url") || d.includes("link") || d.includes("address")) return "url";

  // Video / media
  if (d.includes("thumbnail") || d.includes("preview")) return "thumbnail";
  if (d.includes("video") || d.includes("movie") || d.includes("film")) return "video";
  if (d.includes("player") || d.includes("media player")) return "player";
  if (d.includes("image") || d.includes("picture") || d.includes("photo")) return "image";
  if (d.includes("play") && !d.includes("player")) return "play";
  if (d.includes("pause")) return "pause";
  if (d.includes("stop")) return "stop";

  // UI elements
  if (d.includes("text") || d.includes("paragraph") || d.includes("sentence")) return "text";
  if (d.includes("input") || d.includes("text field") || d.includes("text box")) return "input";
  if (d.includes("form")) return "form";
  if (d.includes("menu") || d.includes("dropdown") || d.includes("dropdown")) return "menu";
  if (d.includes("icon")) return "icon";
  if (d.includes("notification") || d.includes("alert")) return "notification";
  if (d.includes("bell")) return "bell";

  // Documents
  if (d.includes("document") || d.includes("doc") || d.includes("paper")) return "document";
  if (d.includes("file")) return "file";
  if (d.includes("folder") || d.includes("directory")) return "folder";
  if (d.includes("calendar") || d.includes("schedule")) return "calendar";
  if (d.includes("chart") || d.includes("pie") || d.includes("bar chart")) return "chart";
  if (d.includes("graph") || d.includes("plot")) return "graph";

  // Commerce
  if (d.includes("cart") || d.includes("shopping")) return "cart";
  if (d.includes("store") || d.includes("shop") || d.includes("market")) return "store";
  if (d.includes("tag") || d.includes("label")) return "tag";
  if (d.includes("price") || d.includes("cost")) return "price";
  if (d.includes("receipt") || d.includes("invoice")) return "receipt";

  // Furniture
  if (d.includes("table") || d.includes("desk")) return "table";
  if (d.includes("chair") || d.includes("seat")) return "chair";
  if (d.includes("door")) return "door";
  if (d.includes("window")) return "window";

  // Kitchen / food
  if (d.includes("food") || d.includes("meal") || d.includes("dish")) return "food";
  if (d.includes("cup") || d.includes("mug") || d.includes("glass")) return "cup";
  if (d.includes("plate") || d.includes("dish")) return "plate";

  // Misc objects
  if (d.includes("list") || d.includes("checklist")) return "list";
  if (d.includes("map")) return "map";
  if (d.includes("globe") || d.includes("world")) return "globe";
  if (d.includes("star")) return "star";
  if (d.includes("heart") || d.includes("love")) return "heart";
  if (d.includes("eye") || d.includes("view")) return "eye";
  if (d.includes("brain") || d.includes("mind")) return "brain";
  if (d.includes("check") || d.includes("done") || d.includes("complete")) return "check";
  if (d.includes("warning") || d.includes("alert") || d.includes("caution")) return "warning";
  if (d.includes("info") || d.includes("information")) return "info";
  if (d.includes("password") || d.includes("passcode") || d.includes("pin")) return "password";
  if (d.includes("wallet") || d.includes("purse")) return "wallet";

  // Furniture / office
  if (d.includes("book")) return "book";
  if (d.includes("shelf") || d.includes("bookshelf")) return "shelf";
  if (d.includes("desk") || d.includes("table")) return "desk";
  if (d.includes("drawer")) return "drawer";

  // Kitchen
  if (d.includes("pot")) return "pot";
  if (d.includes("pan")) return "pan";

  // Nature / science
  if (d.includes("plant")) return "plant";
  if (d.includes("tree")) return "tree";
  if (d.includes("flower")) return "flower";
  if (d.includes("leaf") || d.includes("leaves")) return "leaf";
  if (d.includes("root")) return "plant";
  if (d.includes("soil") || d.includes("ground") || d.includes("dirt")) return "plant";
  if (d.includes("seed")) return "plant";
  if (d.includes("sun") || d.includes("sunlight")) return "sun";
  if (d.includes("light") || d.includes("ray")) return "sun";
  if (d.includes("water") || d.includes("drop") || d.includes("h2o")) return "water";
  if (d.includes("cloud")) return "cloud";
  if (d.includes("rain")) return "rain";
  if (d.includes("oxygen") || d.includes("o2")) return "cloud";
  if (d.includes("co2") || d.includes("carbon dioxide")) return "cloud";
  if (d.includes("carbon")) return "cloud";
  if (d.includes("glucose") || d.includes("sugar")) return "star";
  if (d.includes("energy") || d.includes("electricity") || d.includes("lightning")) return "lightbulb";
  if (d.includes("chlorophyll") || d.includes("chloroplast")) return "leaf";
  if (d.includes("photosynthesis")) return "leaf";
  if (d.includes("stomata") || d.includes("pore")) return "default";
  if (d.includes("cell") || d.includes("nucleus")) return "default";
  if (d.includes("bacteria") || d.includes("virus")) return "default";
  if (d.includes("dna") || d.includes("gene")) return "default";
  if (d.includes("blood")) return "water";
  if (d.includes("bone") || d.includes("skeleton")) return "default";
  if (d.includes("muscle")) return "default";
  if (d.includes("lung") || d.includes("breath")) return "cloud";
  if (d.includes("brain") || d.includes("mind")) return "brain";
  if (d.includes("earth") || d.includes("globe") || d.includes("world")) return "globe";
  if (d.includes("fire") || d.includes("flame")) return "star";
  if (d.includes("wind") || d.includes("air") || d.includes("breeze")) return "cloud";
  if (d.includes("ice") || d.includes("snow") || d.includes("frost")) return "water";
  if (d.includes("wave")) return "water";
  if (d.includes("magnet")) return "default";
  if (d.includes("battery")) return "default";
  if (d.includes("thermometer") || d.includes("temperature")) return "default";
  if (d.includes("microscope") || d.includes("telescope")) return "eye";
  if (d.includes("flask") || d.includes("beaker") || d.includes("test tube")) return "cup";
  if (d.includes("molecule") || d.includes("atom")) return "default";

  // Vehicles / buildings
  if (d.includes("car") || d.includes("vehicle") || d.includes("automobile")) return "car";
  if (d.includes("truck") || d.includes("van")) return "truck";
  if (d.includes("house") || d.includes("home")) return "house";
  if (d.includes("building") || d.includes("office") || d.includes("tower")) return "building";

  // Money
  if (d.includes("money") || d.includes("cash") || d.includes("dollar")) return "money";
  if (d.includes("coin")) return "coin";
  if (d.includes("card") || d.includes("credit")) return "card";

  // Security
  if (d.includes("lock")) return "lock";
  if (d.includes("key")) return "key";
  if (d.includes("shield") || d.includes("security")) return "shield";

  // Math symbols
  if (d.includes("plus") || d.includes("add") || d.includes("+")) return "plus";
  if (d.includes("minus") || d.includes("subtract") || d.includes("-")) return "minus";
  if (d.includes("equal")) return "equals";
  if (d.includes("sum") || d.includes("total")) return "sum";
  if (d.includes("result") || d.includes("answer")) return "result";
  if (d.includes("number") || d.includes("digit")) return "number";

  // Containers / groups
  if (d.includes("basket") || d.includes("bowl") || d.includes("container")) return "basket";
  if (d.includes("group") || d.includes("set")) return "group";
  if (d.includes("sign")) return "sign";

  // Misc objects
  if (d.includes("gear") || d.includes("cog") || d.includes("settings")) return "gear";
  if (d.includes("clock") || d.includes("time") || d.includes("timer")) return "clock";
  if (d.includes("lightbulb") || d.includes("idea") || d.includes("bulb")) return "lightbulb";
  if (d.includes("arrow")) return "arrow";
  if (d.includes("label") || d.includes("tag")) return "label";
  if (d.includes("counter") || d.includes("count")) return "counter";
  if (d.includes("box") || d.includes("container")) return "box";

  // Type-based fallback
  if (type === "person") return "person";
  if (type === "arrow") return "arrow";
  if (type === "label") return "label";
  if (type === "counter") return "counter";

  return "default";
}

interface SvgProps {
  size?: number;
  isHighlighted?: boolean;
  animate?: boolean;
  description?: string;
}

const STROKE = 2;
const C = {
  black: "#1F2937",
  white: "#FFFFFF",
  red: "#EF4444",
  redDark: "#B91C1C",
  green: "#10B981",
  greenDark: "#047857",
  amber: "#F59E0B",
  amberDark: "#B45309",
  blue: "#3B82F6",
  blueDark: "#1E40AF",
  violet: "#8B5CF6",
  skin: "#FDE0C2",
  brown: "#92400E",
  gray: "#9CA3AF",
  grayLight: "#E5E7EB",
};

/** Apple — realistic red apple with leaf and highlight */
function AppleSvg({ size = 64, isHighlighted, animate }: SvgProps) {
  return (
    <motion.svg
      width={size} height={size} viewBox="0 0 64 64" fill="none"
      animate={animate && isHighlighted ? { y: [0, -4, 0], rotate: [0, 3, -3, 0] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
    >
      {/* Apple body — two overlapping circles for natural shape */}
      <path
        d="M32 18 C 22 18, 16 26, 16 38 C 16 50, 24 58, 32 58 C 40 58, 48 50, 48 38 C 48 26, 42 18, 32 18 Z"
        fill={C.red}
        stroke={C.redDark}
        strokeWidth={1.5}
      />
      {/* Highlight */}
      <ellipse cx="26" cy="30" rx="6" ry="9" fill={C.white} opacity="0.35" />
      {/* Stem */}
      <path d="M32 18 L 32 12" stroke={C.brown} strokeWidth={2.5} strokeLinecap="round" />
      {/* Leaf */}
      <path
        d="M32 14 Q 40 8, 44 14 Q 40 18, 32 14 Z"
        fill={C.green}
        stroke={C.greenDark}
        strokeWidth={1}
      />
      {/* Leaf vein */}
      <path d="M34 14 Q 38 12, 42 14" stroke={C.greenDark} strokeWidth="0.8" fill="none" />
    </motion.svg>
  );
}

/** Letter — piece of paper with text lines */
function LetterSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div
      animate={isHighlighted ? { y: [0, -3, 0] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="12" y="10" width="40" height="48" rx="2" fill={C.white} stroke={C.black} strokeWidth={STROKE} />
        <line x1="18" y1="20" x2="46" y2="20" stroke={C.gray} strokeWidth="2" strokeLinecap="round" />
        <line x1="18" y1="28" x2="46" y2="28" stroke={C.gray} strokeWidth="2" strokeLinecap="round" />
        <line x1="18" y1="36" x2="40" y2="36" stroke={C.gray} strokeWidth="2" strokeLinecap="round" />
        <line x1="18" y1="44" x2="44" y2="44" stroke={C.gray} strokeWidth="2" strokeLinecap="round" />
        {/* Stamp */}
        <rect x="38" y="14" width="10" height="4" fill={C.red} opacity="0.6" />
      </svg>
    </motion.div>
  );
}

/** Envelope — closed envelope */
function EnvelopeSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div
      animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 1.2, repeat: Infinity }}
      style={{ transformOrigin: "center" }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="8" y="16" width="48" height="34" rx="2" fill={C.white} stroke={C.black} strokeWidth={STROKE} />
        <path d="M8 18 L32 36 L56 18" stroke={C.black} strokeWidth={STROKE} fill="none" strokeLinecap="round" />
        <path d="M8 48 L24 32 M56 48 L40 32" stroke={C.black} strokeWidth="1" opacity="0.3" />
      </svg>
    </motion.div>
  );
}

/** Person — simple character */
function PersonSvg({ size = 64, isHighlighted, animate }: SvgProps) {
  return (
    <motion.svg
      width={size} height={size} viewBox="0 0 64 64" fill="none"
      animate={animate && isHighlighted ? { y: [0, -2, 0] } : {}}
      transition={{ duration: 2, repeat: Infinity }}
    >
      {/* Head */}
      <circle cx="32" cy="20" r="10" fill={C.skin} stroke={C.black} strokeWidth={STROKE} />
      {/* Hair */}
      <path d="M22 18 Q 22 10, 32 10 Q 42 10, 42 18 Q 40 14, 32 14 Q 24 14, 22 18 Z" fill={C.brown} />
      {/* Eyes */}
      <circle cx="28" cy="20" r="1.2" fill={C.black} />
      <circle cx="36" cy="20" r="1.2" fill={C.black} />
      {/* Smile */}
      <path d="M28 24 Q 32 27, 36 24" stroke={C.black} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {/* Body */}
      <path d="M20 56 Q 20 36, 32 36 Q 44 36, 44 56 Z" fill={C.blue} stroke={C.black} strokeWidth={STROKE} />
      {/* Arms */}
      <line x1="22" y1="40" x2="16" y2="50" stroke={C.black} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="42" y1="40" x2="48" y2="50" stroke={C.black} strokeWidth="2.5" strokeLinecap="round" />
    </motion.svg>
  );
}

/** Server — server rack */
function ServerSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div
      animate={isHighlighted ? { scale: [1, 1.03, 1] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
      style={{ transformOrigin: "center" }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="16" y="8" width="32" height="48" rx="3" fill={C.grayLight} stroke={C.black} strokeWidth={STROKE} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x="20" y={12 + i * 11} width="24" height="8" rx="1" fill={C.white} stroke={C.black} strokeWidth="1" />
            <motion.circle cx="24" cy={16 + i * 11} r="1.5" fill={C.green}
              animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }} />
            <rect x="28" y={15 + i * 11} width="14" height="2" fill={C.gray} />
          </g>
        ))}
      </svg>
    </motion.div>
  );
}

/** Database — stacked cylinders */
function DatabaseSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div
      animate={isHighlighted ? { y: [0, -3, 0] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <ellipse cx="32" cy="14" rx="18" ry="6" fill={C.amber} stroke={C.black} strokeWidth={STROKE} />
        <path d="M14 14 L14 30 Q14 36 32 36 Q50 36 50 30 L50 14" fill={C.amber} stroke={C.black} strokeWidth={STROKE} />
        <path d="M14 30 L14 46 Q14 52 32 52 Q50 52 50 46 L50 30" fill={C.amber} stroke={C.black} strokeWidth={STROKE} />
        <ellipse cx="32" cy="30" rx="18" ry="6" stroke={C.black} strokeWidth="1.5" fill="none" />
        <ellipse cx="32" cy="46" rx="18" ry="6" stroke={C.black} strokeWidth="1.5" fill="none" />
      </svg>
    </motion.div>
  );
}

/** Button — clickable button */
function ButtonSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div
      animate={isHighlighted ? { scale: [1, 0.92, 1] } : {}}
      transition={{ duration: 0.8, repeat: Infinity }}
      style={{ transformOrigin: "center" }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="10" y="22" width="44" height="22" rx="11" fill={isHighlighted ? C.black : C.blue} stroke={C.black} strokeWidth={STROKE} />
        <text x="32" y="36" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.white}>CLICK</text>
        {/* Glow ring when highlighted */}
        {isHighlighted && (
          <motion.rect x="6" y="18" width="52" height="30" rx="15" fill="none" stroke={C.amber} strokeWidth="2"
            animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.1, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            style={{ transformOrigin: "center" }} />
        )}
      </svg>
    </motion.div>
  );
}

/** Message — chat bubble */
function MessageSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div
      animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 1.2, repeat: Infinity }}
      style={{ transformOrigin: "center" }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M10 16 Q10 10, 16 10 L48 10 Q54 10, 54 16 L54 36 Q54 42, 48 42 L24 42 L14 50 L16 42 Q10 42, 10 36 Z"
          fill={C.blue} stroke={C.black} strokeWidth={STROKE} strokeLinejoin="round" />
        <circle cx="22" cy="26" r="2" fill={C.white} />
        <circle cx="32" cy="26" r="2" fill={C.white} />
        <circle cx="42" cy="26" r="2" fill={C.white} />
      </svg>
    </motion.div>
  );
}

/** House */
function HouseSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { y: [0, -2, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M8 32 L32 12 L56 32 L56 54 L8 54 Z" fill={C.amber} stroke={C.black} strokeWidth={STROKE} strokeLinejoin="round" />
        <path d="M8 32 L32 12 L56 32" fill={C.red} stroke={C.black} strokeWidth={STROKE} strokeLinejoin="round" />
        <rect x="26" y="38" width="12" height="16" fill={C.brown} stroke={C.black} strokeWidth="1.5" />
        <rect x="14" y="36" width="8" height="8" fill={C.white} stroke={C.black} strokeWidth="1" />
        <rect x="42" y="36" width="8" height="8" fill={C.white} stroke={C.black} strokeWidth="1" />
      </svg>
    </motion.div>
  );
}

/** Building */
function BuildingSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.02, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="14" y="10" width="36" height="48" fill={C.grayLight} stroke={C.black} strokeWidth={STROKE} />
        {[0, 1, 2, 3, 4].map((row) =>
          [0, 1, 2].map((col) => (
            <rect key={`${row}-${col}`} x={18 + col * 10} y={14 + row * 8} width="6" height="5" fill={C.blue} opacity="0.4" stroke={C.black} strokeWidth="0.5" />
          ))
        )}
      </svg>
    </motion.div>
  );
}

/** Book */
function BookSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { rotate: [0, -5, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M12 10 L32 14 L52 10 L52 52 L32 56 L12 52 Z" fill={C.white} stroke={C.black} strokeWidth={STROKE} strokeLinejoin="round" />
        <path d="M32 14 L32 56" stroke={C.black} strokeWidth={STROKE} />
        <path d="M16 18 L28 20 M16 24 L28 26 M16 30 L28 32" stroke={C.gray} strokeWidth="1" />
        <path d="M36 20 L48 18 M36 26 L48 24 M36 32 L48 30" stroke={C.gray} strokeWidth="1" />
      </svg>
    </motion.div>
  );
}

/** Clock */
function ClockSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="24" fill={C.white} stroke={C.black} strokeWidth={STROKE} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
          const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
          return <line key={i} x1={32 + Math.cos(a) * 20} y1={32 + Math.sin(a) * 20} x2={32 + Math.cos(a) * 22} y2={32 + Math.sin(a) * 22} stroke={C.black} strokeWidth="1.5" />;
        })}
        <motion.line x1="32" y1="32" x2="32" y2="18" stroke={C.black} strokeWidth="2" strokeLinecap="round"
          animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: "linear" }} style={{ transformOrigin: "32px 32px" }} />
        <line x1="32" y1="32" x2="44" y2="32" stroke={C.black} strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="32" r="2" fill={C.black} />
      </svg>
    </motion.div>
  );
}

/** Arrow */
function ArrowSvg({ size = 48, isHighlighted }: SvgProps) {
  return (
    <motion.svg width={size} height={size} viewBox="0 0 48 48" fill="none"
      animate={isHighlighted ? { x: [0, 4, 0] } : {}} transition={{ duration: 0.8, repeat: Infinity }}>
      <circle cx="24" cy="24" r="20" fill={C.black} />
      <line x1="14" y1="24" x2="30" y2="24" stroke={C.white} strokeWidth="3" strokeLinecap="round" />
      <polyline points="24 18, 32 24, 24 30" stroke={C.white} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </motion.svg>
  );
}

/** Counter */
function CounterSvg({ size = 56, isHighlighted }: SvgProps) {
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 56 36" fill="none">
      <rect x="2" y="2" width="52" height="32" rx="4" fill={C.black} stroke={C.black} strokeWidth="2" />
      <text x="28" y="24" textAnchor="middle" fontSize="16" fontFamily="monospace" fontWeight="bold" fill={isHighlighted ? C.amber : C.white}>0</text>
    </svg>
  );
}

/** Sun */
function SunSvg({ size = 64, isHighlighted, animate }: SvgProps) {
  return (
    <motion.svg width={size} height={size} viewBox="0 0 64 64" fill="none"
      animate={animate ? { rotate: 360 } : {}} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
      <circle cx="32" cy="32" r="14" fill={C.amber} stroke={C.amberDark} strokeWidth="2" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r1 = 18, r2 = 26;
        return <line key={a}
          x1={32 + Math.cos(a * Math.PI / 180) * r1} y1={32 + Math.sin(a * Math.PI / 180) * r1}
          x2={32 + Math.cos(a * Math.PI / 180) * r2} y2={32 + Math.sin(a * Math.PI / 180) * r2}
          stroke={C.amber} strokeWidth="3" strokeLinecap="round" />;
      })}
    </motion.svg>
  );
}

/** Cloud */
function CloudSvg({ size = 64 }: SvgProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <path d="M12 40 Q4 40, 6 32 Q6 24, 16 24 Q18 16, 30 16 Q42 16, 44 26 Q56 26, 56 36 Q56 44, 48 44 L12 44 Z"
        fill={C.white} stroke={C.black} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Plant */
function PlantSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 2, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M32 54 L32 28" stroke={C.greenDark} strokeWidth="3" strokeLinecap="round" />
        <path d="M32 36 Q24 32, 22 26 Q28 24, 32 32" fill={C.green} stroke={C.greenDark} strokeWidth="1" />
        <path d="M32 30 Q40 26, 42 20 Q36 18, 32 26" fill={C.green} stroke={C.greenDark} strokeWidth="1" />
        <path d="M32 22 Q26 18, 24 12 Q30 10, 32 18" fill={C.green} stroke={C.greenDark} strokeWidth="1" />
        <ellipse cx="32" cy="56" rx="12" ry="4" fill={C.brown} opacity="0.3" />
      </svg>
    </motion.div>
  );
}

/** Plus sign */
function PlusSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.8, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="26" fill={isHighlighted ? C.black : C.blue} stroke={C.black} strokeWidth="2" />
        <line x1="20" y1="32" x2="44" y2="32" stroke={C.white} strokeWidth="5" strokeLinecap="round" />
        <line x1="32" y1="20" x2="32" y2="44" stroke={C.white} strokeWidth="5" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

/** Minus sign */
function MinusSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.8, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="26" fill={isHighlighted ? C.black : C.blue} stroke={C.black} strokeWidth="2" />
        <line x1="20" y1="32" x2="44" y2="32" stroke={C.white} strokeWidth="5" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

/** Equals sign */
function EqualsSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.8, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="26" fill={isHighlighted ? C.black : C.blue} stroke={C.black} strokeWidth="2" />
        <line x1="20" y1="27" x2="44" y2="27" stroke={C.white} strokeWidth="5" strokeLinecap="round" />
        <line x1="20" y1="37" x2="44" y2="37" stroke={C.white} strokeWidth="5" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

/** Extract a number from a description string */
function extractNumber(description?: string): string {
  if (!description) return "?";
  const d = description.toLowerCase();

  // Word-to-number mapping
  const wordMap: Record<string, string> = {
    "zero": "0", "one": "1", "two": "2", "three": "3", "four": "4",
    "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9",
    "ten": "10", "eleven": "11", "twelve": "12", "thirteen": "13",
    "fourteen": "14", "fifteen": "15", "sixteen": "16", "seventeen": "17",
    "eighteen": "18", "nineteen": "19", "twenty": "20",
  };

  // Check for digit first
  const digitMatch = d.match(/\b(\d+)\b/);
  if (digitMatch) return digitMatch[1];

  // Check for word numbers
  for (const [word, num] of Object.entries(wordMap)) {
    if (d.includes(word)) return num;
  }

  return "?";
}

/** Number — shows a number badge with the actual number from the description */
function NumberSvg({ size = 64, isHighlighted, description }: SvgProps) {
  const num = extractNumber(description);
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 1, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="8" y="8" width="48" height="48" rx="8" fill={isHighlighted ? C.black : C.amber} stroke={C.black} strokeWidth="2" />
        <text x="32" y="42" textAnchor="middle" fontSize="28" fontWeight="bold" fill={isHighlighted ? C.white : C.black} fontFamily="monospace">{num}</text>
      </svg>
    </motion.div>
  );
}

/** Result / Answer — shows the result number from the description */
function ResultSvg({ size = 64, isHighlighted, description }: SvgProps) {
  const num = extractNumber(description);
  return (
    <motion.div animate={isHighlighted ? { y: [0, -4, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="6" y="14" width="52" height="36" rx="4" fill={isHighlighted ? C.black : "#D1FAE5"} stroke={C.black} strokeWidth="2" />
        <text x="32" y="40" textAnchor="middle" fontSize="22" fontWeight="bold" fill={isHighlighted ? C.white : C.black} fontFamily="monospace">{num}</text>
      </svg>
    </motion.div>
  );
}

/** Sum */
function SumSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 1, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="26" fill={isHighlighted ? C.black : C.green} stroke={C.black} strokeWidth="2" />
        <text x="32" y="40" textAnchor="middle" fontSize="28" fontWeight="bold" fill={C.white} fontFamily="monospace">Σ</text>
      </svg>
    </motion.div>
  );
}

/** Basket */
function BasketSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { y: [0, -2, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M10 26 L54 26 L48 54 L16 54 Z" fill={C.amber} stroke={C.black} strokeWidth="2" strokeLinejoin="round" />
        <path d="M10 26 Q32 10, 54 26" stroke={C.black} strokeWidth="2" fill="none" />
        <line x1="20" y1="34" x2="22" y2="48" stroke={C.black} strokeWidth="1.5" />
        <line x1="32" y1="34" x2="32" y2="48" stroke={C.black} strokeWidth="1.5" />
        <line x1="44" y1="34" x2="42" y2="48" stroke={C.black} strokeWidth="1.5" />
      </svg>
    </motion.div>
  );
}

/** Group — multiple items together */
function GroupSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="6" y="20" width="20" height="20" rx="3" fill={C.blue} stroke={C.black} strokeWidth="2" />
        <rect x="24" y="16" width="20" height="20" rx="3" fill={C.green} stroke={C.black} strokeWidth="2" />
        <rect x="38" y="24" width="20" height="20" rx="3" fill={C.amber} stroke={C.black} strokeWidth="2" />
      </svg>
    </motion.div>
  );
}

/** Sign — generic sign/symbol */
function SignSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { rotate: [0, 5, -5, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="10" y="10" width="44" height="44" rx="4" fill={isHighlighted ? C.black : C.white} stroke={C.black} strokeWidth="2" />
        <text x="32" y="40" textAnchor="middle" fontSize="24" fontWeight="bold" fill={isHighlighted ? C.white : C.black}>!</text>
      </svg>
    </motion.div>
  );
}

/** Search bar — input field with magnifying glass */
function SearchbarSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.7} viewBox="0 0 64 44" fill="none">
        <rect x="4" y="8" width="56" height="28" rx="14" fill={C.white} stroke={C.black} strokeWidth="2" />
        <circle cx="18" cy="22" r="6" fill="none" stroke={C.black} strokeWidth="2" />
        <line x1="22" y1="26" x2="27" y2="31" stroke={C.black} strokeWidth="2.5" strokeLinecap="round" />
        <motion.line x1="30" y1="22" x2="50" y2="22" stroke={C.gray} strokeWidth="2" strokeLinecap="round"
          animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} />
      </svg>
    </motion.div>
  );
}

/** Query — text in a search field */
function QuerySvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { y: [0, -3, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }}>
      <svg width={size} height={size * 0.7} viewBox="0 0 64 44" fill="none">
        <rect x="4" y="8" width="56" height="28" rx="6" fill={isHighlighted ? C.black : "#F3F4F6"} stroke={C.black} strokeWidth="2" />
        <text x="10" y="27" fontSize="11" fontFamily="monospace" fontWeight="bold" fill={isHighlighted ? C.white : C.black}>query</text>
        <motion.rect x="48" y="14" width="2" height="16" fill={isHighlighted ? C.white : C.black}
          animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
      </svg>
    </motion.div>
  );
}

/** Webpage — browser window with content */
function WebpageSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.03, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.8} viewBox="0 0 64 52" fill="none">
        <rect x="4" y="4" width="56" height="44" rx="4" fill={C.white} stroke={C.black} strokeWidth="2" />
        <rect x="4" y="4" width="56" height="10" rx="4" fill="#F3F4F6" stroke={C.black} strokeWidth="1" />
        <circle cx="10" cy="9" r="1.5" fill={C.red} />
        <circle cx="15" cy="9" r="1.5" fill={C.amber} />
        <circle cx="20" cy="9" r="1.5" fill={C.green} />
        <rect x="10" y="20" width="30" height="3" rx="1" fill={C.gray} opacity="0.5" />
        <rect x="10" y="26" width="44" height="3" rx="1" fill={C.gray} opacity="0.3" />
        <rect x="10" y="32" width="38" height="3" rx="1" fill={C.gray} opacity="0.3" />
        <rect x="10" y="38" width="20" height="6" rx="2" fill={isHighlighted ? C.black : C.blue} opacity="0.6" />
      </svg>
    </motion.div>
  );
}

/** Browser — browser window icon */
function BrowserSvg({ size = 64, isHighlighted }: SvgProps) {
  return <WebpageSvg size={size} isHighlighted={isHighlighted} />;
}

/** Request — arrow going right (outgoing) */
function RequestSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { x: [0, 4, 0] } : {}} transition={{ duration: 0.8, repeat: Infinity }}>
      <svg width={size} height={size * 0.6} viewBox="0 0 64 40" fill="none">
        <rect x="4" y="10" width="40" height="20" rx="4" fill={isHighlighted ? C.black : C.blue} stroke={C.black} strokeWidth="2" />
        <text x="24" y="24" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.white}>REQ</text>
        <line x1="44" y1="20" x2="58" y2="20" stroke={C.black} strokeWidth="2.5" strokeLinecap="round" />
        <polyline points="52 14, 60 20, 52 26" stroke={C.black} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </motion.div>
  );
}

/** Response — arrow going left (incoming) */
function ResponseSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { x: [0, -4, 0] } : {}} transition={{ duration: 0.8, repeat: Infinity }}>
      <svg width={size} height={size * 0.6} viewBox="0 0 64 40" fill="none">
        <line x1="6" y1="20" x2="20" y2="20" stroke={C.black} strokeWidth="2.5" strokeLinecap="round" />
        <polyline points="12 14, 4 20, 12 26" stroke={C.black} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="20" y="10" width="40" height="20" rx="4" fill={isHighlighted ? C.black : C.green} stroke={C.black} strokeWidth="2" />
        <text x="40" y="24" textAnchor="middle" fontSize="9" fontWeight="bold" fill={C.white}>RES</text>
      </svg>
    </motion.div>
  );
}

/** Router — network router with antennas */
function RouterSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="10" y="30" width="44" height="20" rx="4" fill={isHighlighted ? C.black : "#F3F4F6"} stroke={C.black} strokeWidth="2" />
        <circle cx="18" cy="40" r="2" fill={C.green} />
        <circle cx="26" cy="40" r="2" fill={C.amber} />
        <line x1="20" y1="30" x2="16" y2="14" stroke={C.black} strokeWidth="2" strokeLinecap="round" />
        <line x1="32" y1="30" x2="32" y2="10" stroke={C.black} strokeWidth="2" strokeLinecap="round" />
        <line x1="44" y1="30" x2="48" y2="14" stroke={C.black} strokeWidth="2" strokeLinecap="round" />
        <motion.circle cx="16" cy="10" r="2" fill={C.blue} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }} />
        <motion.circle cx="32" cy="6" r="2" fill={C.blue} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.3 }} />
        <motion.circle cx="48" cy="10" r="2" fill={C.blue} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.6 }} />
      </svg>
    </motion.div>
  );
}

/** Firewall — brick wall with flame */
function FirewallSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="8" y="20" width="48" height="32" rx="2" fill={isHighlighted ? C.black : "#F3F4F6"} stroke={C.black} strokeWidth="2" />
        <line x1="8" y1="30" x2="56" y2="30" stroke={C.black} strokeWidth="1" />
        <line x1="8" y1="40" x2="56" y2="40" stroke={C.black} strokeWidth="1" />
        <line x1="20" y1="20" x2="20" y2="30" stroke={C.black} strokeWidth="1" />
        <line x1="36" y1="20" x2="36" y2="30" stroke={C.black} strokeWidth="1" />
        <line x1="14" y1="30" x2="14" y2="40" stroke={C.black} strokeWidth="1" />
        <line x1="28" y1="30" x2="28" y2="40" stroke={C.black} strokeWidth="1" />
        <line x1="42" y1="30" x2="42" y2="40" stroke={C.black} strokeWidth="1" />
        <path d="M32 8 Q28 14, 30 18 Q32 16, 34 18 Q36 14, 32 8 Z" fill={C.red} stroke={C.black} strokeWidth="1" />
      </svg>
    </motion.div>
  );
}

/** Code — code window with syntax highlighting */
function CodeSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.03, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.8} viewBox="0 0 64 52" fill="none">
        <rect x="4" y="4" width="56" height="44" rx="4" fill={isHighlighted ? C.black : "#1F2937"} stroke={C.black} strokeWidth="2" />
        <rect x="4" y="4" width="56" height="8" rx="4" fill="#374151" />
        <text x="12" y="22" fontSize="7" fontFamily="monospace" fill={C.green}>{`</>`}</text>
        <rect x="10" y="26" width="20" height="2" fill={C.blue} opacity="0.6" />
        <rect x="14" y="30" width="30" height="2" fill={C.amber} opacity="0.6" />
        <rect x="10" y="34" width="16" height="2" fill={C.green} opacity="0.6" />
        <rect x="14" y="38" width="24" height="2" fill={C.blue} opacity="0.6" />
      </svg>
    </motion.div>
  );
}

/** API — API endpoint icon */
function ApiSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="8" y="20" width="48" height="24" rx="4" fill={isHighlighted ? C.black : C.blue} stroke={C.black} strokeWidth="2" />
        <text x="32" y="36" textAnchor="middle" fontSize="10" fontWeight="bold" fill={C.white} fontFamily="monospace">API</text>
        <motion.circle cx="16" cy="14" r="3" fill={C.green} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }} />
        <line x1="16" y1="17" x2="16" y2="20" stroke={C.black} strokeWidth="1.5" />
      </svg>
    </motion.div>
  );
}

/** URL — link icon */
function UrlSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.6} viewBox="0 0 64 40" fill="none">
        <rect x="4" y="10" width="56" height="20" rx="4" fill={isHighlighted ? C.black : "#F3F4F6"} stroke={C.black} strokeWidth="2" />
        <text x="32" y="24" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill={isHighlighted ? C.white : C.black}>https://</text>
      </svg>
    </motion.div>
  );
}

/** Thumbnail — video thumbnail with play overlay */
function ThumbnailSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.7} viewBox="0 0 64 44" fill="none">
        <rect x="4" y="4" width="56" height="36" rx="4" fill={isHighlighted ? "#000000" : "#F3F4F6"} stroke="#000000" strokeWidth="2" />
        <rect x="4" y="4" width="56" height="12" fill="#000000" opacity="0.1" />
        <polygon points="26,16 26,30 38,23" fill={isHighlighted ? "#FFFFFF" : "#000000"} />
        <rect x="4" y="34" width="56" height="6" fill="#000000" opacity="0.05" />
      </svg>
    </motion.div>
  );
}

/** Video — video camera / film */
function VideoSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.8} viewBox="0 0 64 52" fill="none">
        <rect x="6" y="12" width="40" height="28" rx="4" fill={isHighlighted ? "#000000" : "#F3F4F6"} stroke="#000000" strokeWidth="2" />
        <polygon points="46,20 58,14 58,38 46,32" fill={isHighlighted ? "#000000" : "#F3F4F6"} stroke="#000000" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="20" cy="26" r="6" fill={isHighlighted ? "#FFFFFF" : "#000000"} opacity="0.3" />
      </svg>
    </motion.div>
  );
}

/** Player — video player window */
function PlayerSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.03, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.75} viewBox="0 0 64 48" fill="none">
        <rect x="4" y="4" width="56" height="40" rx="4" fill="#000000" stroke="#000000" strokeWidth="2" />
        <polygon points="26,16 26,32 40,24" fill="#FFFFFF" />
        <rect x="8" y="38" width="48" height="3" rx="1" fill="#FFFFFF" opacity="0.3" />
        <motion.rect x="8" y="38" width="16" height="3" rx="1" fill="#FFFFFF"
          animate={{ width: [8, 24, 8] }} transition={{ duration: 3, repeat: Infinity }} />
      </svg>
    </motion.div>
  );
}

/** Image — picture icon */
function ImageSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="8" y="8" width="48" height="48" rx="4" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
        <circle cx="22" cy="22" r="5" fill={isHighlighted ? "#000000" : "#F59E0B"} />
        <path d="M8 44 L24 30 L34 40 L48 26 L56 34 L56 56 L8 56 Z" fill={isHighlighted ? "#000000" : "#10B981"} opacity="0.6" stroke="#000000" strokeWidth="1" />
      </svg>
    </motion.div>
  );
}

/** Play — play button */
function PlaySvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 0.8, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="26" fill={isHighlighted ? "#000000" : "#3B82F6"} stroke="#000000" strokeWidth="2" />
        <polygon points="26,20 26,44 44,32" fill="#FFFFFF" />
      </svg>
    </motion.div>
  );
}

/** Text — text lines */
function TextSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { y: [0, -2, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }}>
      <svg width={size} height={size * 0.7} viewBox="0 0 64 44" fill="none">
        <rect x="6" y="6" width="52" height="32" rx="3" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
        <line x1="12" y1="14" x2="50" y2="14" stroke={isHighlighted ? "#000000" : "#9CA3AF"} strokeWidth="2" strokeLinecap="round" />
        <line x1="12" y1="20" x2="44" y2="20" stroke={isHighlighted ? "#000000" : "#9CA3AF"} strokeWidth="2" strokeLinecap="round" />
        <line x1="12" y1="26" x2="48" y2="26" stroke={isHighlighted ? "#000000" : "#9CA3AF"} strokeWidth="2" strokeLinecap="round" />
        <line x1="12" y1="32" x2="38" y2="32" stroke={isHighlighted ? "#000000" : "#9CA3AF"} strokeWidth="2" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

/** Input — text input field */
function InputSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.03, 1] } : {}} transition={{ duration: 1, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.5} viewBox="0 0 64 32" fill="none">
        <rect x="4" y="6" width="56" height="20" rx="4" fill="#FFFFFF" stroke={isHighlighted ? "#000000" : "#D1D5DB"} strokeWidth="2" />
        <motion.line x1="12" y1="10" x2="12" y2="22" stroke="#000000" strokeWidth="1.5"
          animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
        <line x1="16" y1="16" x2="40" y2="16" stroke="#9CA3AF" strokeWidth="1.5" />
      </svg>
    </motion.div>
  );
}

/** Document — document with lines */
function DocumentSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { y: [0, -3, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M14 6 L42 6 L54 18 L54 58 L14 58 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="2" strokeLinejoin="round" />
        <path d="M42 6 L42 18 L54 18" stroke="#000000" strokeWidth="2" fill="none" strokeLinejoin="round" />
        <line x1="20" y1="26" x2="46" y2="26" stroke="#9CA3AF" strokeWidth="1.5" />
        <line x1="20" y1="32" x2="46" y2="32" stroke="#9CA3AF" strokeWidth="1.5" />
        <line x1="20" y1="38" x2="40" y2="38" stroke="#9CA3AF" strokeWidth="1.5" />
        <line x1="20" y1="44" x2="44" y2="44" stroke="#9CA3AF" strokeWidth="1.5" />
      </svg>
    </motion.div>
  );
}

/** File — file icon */
function FileSvg({ size = 64, isHighlighted }: SvgProps) {
  return <DocumentSvg size={size} isHighlighted={isHighlighted} />;
}

/** Folder — folder icon */
function FolderSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.8} viewBox="0 0 64 52" fill="none">
        <path d="M6 12 L24 12 L28 18 L58 18 L58 46 L6 46 Z" fill={isHighlighted ? "#000000" : "#F59E0B"} stroke="#000000" strokeWidth="2" strokeLinejoin="round" />
        <rect x="6" y="18" width="52" height="4" fill="#000000" opacity="0.1" />
      </svg>
    </motion.div>
  );
}

/** Star */
function StarSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { rotate: [0, 10, -10, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M32 4 L39 24 L60 24 L43 36 L49 56 L32 44 L15 56 L21 36 L4 24 L25 24 Z" fill={isHighlighted ? "#000000" : "#F59E0B"} stroke="#000000" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </motion.div>
  );
}

/** Heart */
function HeartSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.8, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M32 56 Q6 40 6 22 Q6 10 18 10 Q28 10 32 20 Q36 10 46 10 Q58 10 58 22 Q58 40 32 56 Z" fill={isHighlighted ? "#000000" : "#EF4444"} stroke="#000000" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </motion.div>
  );
}

/** Check — checkmark badge */
function CheckSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.1, 1] } : {}} transition={{ duration: 0.8, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="26" fill={isHighlighted ? "#000000" : "#10B981"} stroke="#000000" strokeWidth="2" />
        <polyline points="20,33 28,41 44,25" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </motion.div>
  );
}

/** Warning — warning triangle */
function WarningSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { rotate: [0, 5, -5, 0] } : {}} transition={{ duration: 1, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M32 6 L58 52 L6 52 Z" fill={isHighlighted ? "#000000" : "#F59E0B"} stroke="#000000" strokeWidth="2" strokeLinejoin="round" />
        <line x1="32" y1="24" x2="32" y2="38" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="46" r="2.5" fill="#FFFFFF" />
      </svg>
    </motion.div>
  );
}

/** Bell — notification bell */
function BellSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { rotate: [0, 10, -10, 0] } : {}} transition={{ duration: 0.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M32 8 Q20 8 20 24 L20 38 L14 46 L50 46 L44 38 L44 24 Q44 8 32 8 Z" fill={isHighlighted ? "#000000" : "#F59E0B"} stroke="#000000" strokeWidth="2" strokeLinejoin="round" />
        <path d="M28 46 Q28 52 32 52 Q36 52 36 46" stroke="#000000" strokeWidth="2" fill="none" />
      </svg>
    </motion.div>
  );
}

/** Cart — shopping cart */
function CartSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { x: [0, 3, 0] } : {}} transition={{ duration: 1, repeat: Infinity }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M6 10 L14 10 L20 40 L50 40 L56 18 L18 18" stroke="#000000" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="50" r="5" fill={isHighlighted ? "#000000" : "#000000"} />
        <circle cx="46" cy="50" r="5" fill={isHighlighted ? "#000000" : "#000000"} />
      </svg>
    </motion.div>
  );
}

/** Calendar */
function CalendarSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="8" y="12" width="48" height="44" rx="4" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
        <rect x="8" y="12" width="48" height="10" fill={isHighlighted ? "#000000" : "#F3F4F6"} stroke="#000000" strokeWidth="2" />
        <line x1="18" y1="8" x2="18" y2="16" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="46" y1="8" x2="46" y2="16" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="14" y="28" width="6" height="6" fill="#3B82F6" opacity="0.4" />
        <rect x="24" y="28" width="6" height="6" fill="#9CA3AF" opacity="0.3" />
        <rect x="34" y="28" width="6" height="6" fill="#9CA3AF" opacity="0.3" />
        <rect x="44" y="28" width="6" height="6" fill="#9CA3AF" opacity="0.3" />
        <rect x="14" y="38" width="6" height="6" fill="#9CA3AF" opacity="0.3" />
        <rect x="24" y="38" width="6" height="6" fill={isHighlighted ? "#000000" : "#10B981"} opacity="0.6" />
      </svg>
    </motion.div>
  );
}

/** Chart — bar chart */
function ChartSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="8" y="8" width="48" height="48" rx="4" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
        <motion.rect x="16" y="36" width="8" height="14" fill={isHighlighted ? "#000000" : "#3B82F6"}
          animate={{ height: [14, 20, 14] }} transition={{ duration: 2, repeat: Infinity }} />
        <rect x="28" y="28" width="8" height="22" fill={isHighlighted ? "#000000" : "#10B981"} />
        <rect x="40" y="20" width="8" height="30" fill={isHighlighted ? "#000000" : "#F59E0B"} />
      </svg>
    </motion.div>
  );
}

/** List — checklist */
function ListSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.03, 1] } : {}} transition={{ duration: 1.5, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="8" y="8" width="48" height="48" rx="4" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
        <circle cx="18" cy="20" r="3" fill={isHighlighted ? "#000000" : "#10B981"} />
        <line x1="26" y1="20" x2="48" y2="20" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />
        <circle cx="18" cy="32" r="3" fill={isHighlighted ? "#000000" : "#10B981"} />
        <line x1="26" y1="32" x2="48" y2="32" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />
        <circle cx="18" cy="44" r="3" fill="#D1D5DB" />
        <line x1="26" y1="44" x2="44" y2="44" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </motion.div>
  );
}

/** Password — password field with dots */
function PasswordSvg({ size = 64, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { scale: [1, 1.03, 1] } : {}} transition={{ duration: 1, repeat: Infinity }} style={{ transformOrigin: "center" }}>
      <svg width={size} height={size * 0.6} viewBox="0 0 64 40" fill="none">
        <rect x="4" y="8" width="56" height="24" rx="4" fill="#FFFFFF" stroke={isHighlighted ? "#000000" : "#D1D5DB"} strokeWidth="2" />
        <circle cx="16" cy="20" r="3" fill="#000000" />
        <circle cx="26" cy="20" r="3" fill="#000000" />
        <circle cx="36" cy="20" r="3" fill="#000000" />
        <circle cx="46" cy="20" r="3" fill="#000000" />
        <motion.circle cx="46" cy="20" r="3" fill="#000000"
          animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1, repeat: Infinity }} />
      </svg>
    </motion.div>
  );
}

/** Default — premium card with dot */
function DefaultSvg({ size = 56, isHighlighted }: SvgProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
      <rect x="4" y="4" width="48" height="48" rx="8" fill={C.white} stroke={isHighlighted ? C.black : C.gray} strokeWidth="2" />
      <circle cx="28" cy="28" r="8" fill={isHighlighted ? C.black : C.gray} />
    </svg>
  );
}

/** Brand icon renderer — shows real brand SVGs (Google, JavaScript, React, etc.) */
function BrandIconSvg({ svg, size, isHighlighted }: { svg: string; size: number; isHighlighted: boolean }) {
  return (
    <motion.div
      animate={isHighlighted ? { scale: [1, 1.1, 1] } : {}}
      transition={{ duration: 1, repeat: Infinity }}
      style={{ transformOrigin: "center", width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: svg.replace(/<svg /, `<svg width="${size}" height="${size}" `) }}
    />
  );
}

/** Main renderer — checks brand icons FIRST, then falls back to kind-based SVGs */
export function PremiumObjectSvg({
  kind,
  size = 64,
  isHighlighted = false,
  animate = true,
  description,
}: {
  kind: SvgKind;
  size?: number;
  isHighlighted?: boolean;
  animate?: boolean;
  description?: string;
}) {
  const props = { size, isHighlighted, animate, description };

  // Try Iconify API (200k+ icons) — non-blocking, upgrades after load
  const [iconifySvg, setIconifySvg] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    if (description) {
      fetchIconifyIcon(description).then((svg) => {
        if (!cancelled) setIconifySvg(svg);
      });
    }
    return () => { cancelled = true; };
  }, [description]);

  // Check for brand icons first (Google, JavaScript, React, etc.)
  if (description) {
    const brand = matchBrandIcon(description);
    if (brand) {
      return <BrandIconSvg svg={brand.svg} size={size} isHighlighted={isHighlighted} />;
    }
  }

  // If Iconify returned an icon, use it (upgrades from local SVG)
  if (iconifySvg) {
    return <BrandIconSvg svg={iconifySvg} size={size} isHighlighted={isHighlighted} />;
  }

  // Otherwise render local SVG immediately (no waiting)
  switch (kind) {
    case "apple": return <AppleSvg {...props} />;
    case "letter": return <LetterSvg {...props} />;
    case "envelope": return <EnvelopeSvg {...props} />;
    case "mail": return <EnvelopeSvg {...props} />;
    case "package": return <BoxSvg {...props} />;
    case "person": return <PersonSvg {...props} />;
    case "child": return <PersonSvg {...props} />;
    case "chef": return <PersonSvg {...props} />;
    case "worker": return <PersonSvg {...props} />;
    case "librarian": return <PersonSvg {...props} />;
    case "server": return <ServerSvg {...props} />;
    case "database": return <DatabaseSvg {...props} />;
    case "button": return <ButtonSvg {...props} />;
    case "message": return <MessageSvg {...props} />;
    case "email": return <EnvelopeSvg {...props} />;
    case "chat": return <MessageSvg {...props} />;
    case "book": return <BookSvg {...props} />;
    case "shelf": return <BookSvg {...props} />;
    case "house": return <HouseSvg {...props} />;
    case "building": return <BuildingSvg {...props} />;
    case "sun": return <SunSvg {...props} />;
    case "cloud": return <CloudSvg {...props} />;
    case "plant": return <PlantSvg {...props} />;
    case "tree": return <PlantSvg {...props} />;
    case "flower": return <PlantSvg {...props} />;
    case "clock": return <ClockSvg {...props} />;
    case "arrow": return <ArrowSvg {...props} />;
    case "counter": return <CounterSvg {...props} />;
    case "plus": return <PlusSvg {...props} />;
    case "minus": return <MinusSvg {...props} />;
    case "equals": return <EqualsSvg {...props} />;
    case "number": return <NumberSvg {...props} />;
    case "result": return <ResultSvg {...props} />;
    case "sum": return <SumSvg {...props} />;
    case "total": return <SumSvg {...props} />;
    case "basket": return <BasketSvg {...props} />;
    case "group": return <GroupSvg {...props} />;
    case "sign": return <SignSvg {...props} />;
    case "searchbar": return <SearchbarSvg {...props} />;
    case "query": return <QuerySvg {...props} />;
    case "webpage": return <WebpageSvg {...props} />;
    case "browser": return <BrowserSvg {...props} />;
    case "request": return <RequestSvg {...props} />;
    case "response": return <ResponseSvg {...props} />;
    case "router": return <RouterSvg {...props} />;
    case "firewall": return <FirewallSvg {...props} />;
    case "code": return <CodeSvg {...props} />;
    case "api": return <ApiSvg {...props} />;
    case "url": return <UrlSvg {...props} />;
    case "thumbnail": return <ThumbnailSvg {...props} />;
    case "video": return <VideoSvg {...props} />;
    case "player": return <PlayerSvg {...props} />;
    case "image": return <ImageSvg {...props} />;
    case "play": return <PlaySvg {...props} />;
    case "pause": return <PlaySvg {...props} />;
    case "stop": return <PlaySvg {...props} />;
    case "text": return <TextSvg {...props} />;
    case "input": return <InputSvg {...props} />;
    case "form": return <InputSvg {...props} />;
    case "menu": return <InputSvg {...props} />;
    case "icon": return <StarSvg {...props} />;
    case "notification": return <BellSvg {...props} />;
    case "bell": return <BellSvg {...props} />;
    case "document": return <DocumentSvg {...props} />;
    case "file": return <FileSvg {...props} />;
    case "folder": return <FolderSvg {...props} />;
    case "calendar": return <CalendarSvg {...props} />;
    case "chart": return <ChartSvg {...props} />;
    case "graph": return <ChartSvg {...props} />;
    case "cart": return <CartSvg {...props} />;
    case "store": return <CartSvg {...props} />;
    case "shop": return <CartSvg {...props} />;
    case "tag": return <SignSvg {...props} />;
    case "price": return <SignSvg {...props} />;
    case "receipt": return <DocumentSvg {...props} />;
    case "table": return <BookSvg {...props} />;
    case "chair": return <BookSvg {...props} />;
    case "door": return <DefaultSvg {...props} />;
    case "window": return <DefaultSvg {...props} />;
    case "food": return <AppleSvg {...props} />;
    case "cup": return <DefaultSvg {...props} />;
    case "plate": return <DefaultSvg {...props} />;
    case "list": return <ListSvg {...props} />;
    case "map": return <DefaultSvg {...props} />;
    case "globe": return <DefaultSvg {...props} />;
    case "star": return <StarSvg {...props} />;
    case "heart": return <HeartSvg {...props} />;
    case "eye": return <DefaultSvg {...props} />;
    case "brain": return <DefaultSvg {...props} />;
    case "check": return <CheckSvg {...props} />;
    case "warning": return <WarningSvg {...props} />;
    case "info": return <DefaultSvg {...props} />;
    case "password": return <PasswordSvg {...props} />;
    case "wallet": return <DefaultSvg {...props} />;
    case "box": return <BoxSvg {...props} />;
    default: return <DefaultSvg {...props} />;
  }
}

function BoxSvg({ size = 56, isHighlighted }: SvgProps) {
  return (
    <motion.div animate={isHighlighted ? { y: [0, -2, 0] } : {}} transition={{ duration: 1.5, repeat: Infinity }}>
      <svg width={size} height={size} viewBox="0 0 56 56" fill="none">
        <path d="M10 18 L28 8 L46 18 L46 42 L28 52 L10 42 Z" fill={C.amber} stroke={C.black} strokeWidth="2" strokeLinejoin="round" />
        <path d="M10 18 L28 28 L46 18" stroke={C.black} strokeWidth="2" fill="none" />
        <line x1="28" y1="28" x2="28" y2="52" stroke={C.black} strokeWidth="2" />
      </svg>
    </motion.div>
  );
}
