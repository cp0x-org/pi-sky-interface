export declare const buttons: {
    MuiButtonBase: {
        defaultProps: {
            disableRipple: true;
        };
        styleOverrides: {
            root: {
                "&:focus-visible, &.Mui-focusVisible": {
                    outline: string;
                    outlineOffset: number;
                };
                "&.Mui-disabled": {
                    opacity: number;
                };
            };
        };
    };
    MuiButton: {
        styleOverrides: {
            root: {
                borderRadius: 14;
                minHeight: number;
                paddingInline: number;
                "&.MuiButton-loadingPositionCenter.Mui-disabled": {
                    color: string;
                };
            };
            sizeSmall: {
                minHeight: number;
            };
            sizeLarge: {
                minHeight: number;
            };
            contained: {
                backgroundColor: "#1d1d28";
                color: "#e8e8ef";
                boxShadow: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
                "&:hover, &:active": {
                    backgroundColor: "#2a2a37";
                    boxShadow: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
                };
                "&.Mui-focusVisible": {
                    boxShadow: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
                };
                "&.Mui-disabled": {
                    backgroundColor: "#1d1d28";
                    color: "#e8e8ef";
                    boxShadow: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
                };
            };
            containedPrimary: {
                backgroundColor: "#00d4ff";
                color: "#06131a";
                boxShadow: "0 14px 26px -12px rgba(0,0,0,.85), 0 3px 8px -3px rgba(0,0,0,.45), inset 0 1.5px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,40,52,.18)";
                "&:hover, &:active": {
                    backgroundColor: "#4ce2ff";
                    boxShadow: "0 14px 26px -12px rgba(0,0,0,.85), 0 3px 8px -3px rgba(0,0,0,.45), inset 0 1.5px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,40,52,.18)";
                };
                "&.Mui-focusVisible": {
                    boxShadow: "0 14px 26px -12px rgba(0,0,0,.85), 0 3px 8px -3px rgba(0,0,0,.45), inset 0 1.5px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,40,52,.18)";
                };
            };
            outlined: {
                border: number;
                "&.Mui-disabled": {
                    border: number;
                    backgroundColor: "#1d1d28";
                    color: "#e8e8ef";
                    boxShadow: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
                };
                backgroundColor: "#1d1d28";
                color: "#e8e8ef";
                boxShadow: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
                "&:hover, &:active": {
                    backgroundColor: "#2a2a37";
                    boxShadow: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
                };
                "&.Mui-focusVisible": {
                    boxShadow: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
                };
            };
            text: {
                backgroundColor: "transparent";
                color: "#c9c9d6";
                "&:hover, &:active": {
                    backgroundColor: "#2a2a37";
                };
                "&.Mui-disabled": {
                    color: "#c9c9d6";
                };
            };
            disableElevation: {
                boxShadow: "none";
                "&:hover, &:active, &.Mui-focusVisible, &.Mui-disabled": {
                    boxShadow: string;
                };
            };
        };
    };
    MuiIconButton: {
        styleOverrides: {
            root: {
                color: "#c9c9d6";
                "&:hover": {
                    backgroundColor: "#2a2a37";
                };
                "&.Mui-disabled": {
                    color: "#c9c9d6";
                };
            };
        };
    };
    MuiLink: {
        defaultProps: {
            underline: "hover";
        };
        styleOverrides: {
            root: {
                color: "#00d4ff";
                "&:focus-visible": {
                    outline: string;
                    outlineOffset: number;
                };
            };
        };
    };
};
