/**
 * Loading placeholders that keep the shape of what is coming — never an empty
 * slab (apps/mobile/components/Skeleton.tsx).
 */
import type { ReviewSkeletonProps, SkeletonProps } from "../contracts.js";
/** One breathing bar; decorative, the surrounding status text names the wait. */
export declare function Skeleton({ width, height, radius, style }: SkeletonProps): import("react").JSX.Element;
/** A review card while its quote is prepared: label-left / value-right rows plus what is happening. */
export declare function ReviewSkeleton({ rows, label }: ReviewSkeletonProps): import("react").JSX.Element;
