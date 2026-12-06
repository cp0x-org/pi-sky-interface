import type { Breakpoint } from "../contracts.js";
/** The current class; "desktop" where matchMedia does not exist (tests, prerender). */
export declare function currentBreakpoint(): Breakpoint;
/** phone < 640 ≤ tablet < 1024 ≤ desktop; re-renders when the viewport crosses an edge. */
export declare function useBreakpoint(): Breakpoint;
