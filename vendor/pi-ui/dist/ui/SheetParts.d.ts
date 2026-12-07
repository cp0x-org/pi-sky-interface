/**
 * The building blocks every sheet shares (Cp0xSheetParts.tsx, TxReviewCard.tsx):
 * the header with back/close, stat tiles, key/value facts and the review card.
 * Values that a user checks (amounts, addresses) are selectable.
 */
import type { FactsProps, SheetHeaderProps, TilesProps, TxReviewCardProps } from "../contracts.js";
/** Header: optional back, 44 px icon, title (18 px, one line) + sub, optional close. */
export declare function SheetHeader({ title, sub, icon, onClose, onBack }: SheetHeaderProps): import("react").JSX.Element;
/** A row of stat tiles (deposit amount + timer); `action` sits beside the value (copy). */
export declare function Tiles({ tiles }: TilesProps): import("react").JSX.Element;
/** Key/value facts with a divider between rows (deposit details). */
export declare function Facts({ facts }: FactsProps): import("react").JSX.Element;
/**
 * Key/value review rows on one card (review, receipt); values selectable so an address can be checked. A row's note
 * sits dim on the value's line, after a gap rather than a separator (a note that wraps under the value never starts
 * with one), and wraps only when the row is too narrow; its tip is a focusable info mark beside the key.
 */
export declare function TxReviewCard({ rows, compact }: TxReviewCardProps): import("react").JSX.Element;
