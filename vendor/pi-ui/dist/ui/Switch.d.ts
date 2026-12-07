/** The on/off control ("Send to another address"): a real button with role="switch", so Space/Enter toggle it. */
import type { SwitchProps } from "../contracts.js";
/** Switch props plus pass-through ids for tests and label wiring. */
export interface SwitchExtraProps extends SwitchProps {
    id?: string;
    "data-testid"?: string;
    "aria-describedby"?: string;
}
export declare function Switch({ checked, onChange, disabled, ...attrs }: SwitchExtraProps): import("react").JSX.Element;
