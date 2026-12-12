export declare const selected: {
    color: "#00d4ff";
    backgroundColor: "#0d2a34";
    boxShadow: string;
};
export declare const selection: {
    MuiTabs: {
        styleOverrides: {
            root: {
                border: number;
            };
            indicator: {
                display: "none";
            };
            list: {
                gap: number;
            };
        };
    };
    MuiTab: {
        styleOverrides: {
            root: {
                "&:focus-visible, &.Mui-focusVisible": {
                    outlineOffset: number;
                };
                color: "#8a8a9c";
                border: number;
                borderRadius: 14;
                "&:hover": {
                    backgroundColor: "#2a2a37";
                    color: "#c9c9d6";
                };
                "&.Mui-selected, &.Mui-selected:hover": {
                    color: "#00d4ff";
                    backgroundColor: "#0d2a34";
                    boxShadow: string;
                };
                "&.Mui-disabled": {
                    color: "#8a8a9c";
                    border: number;
                };
            };
        };
    };
    MuiToggleButtonGroup: {
        styleOverrides: {
            root: {
                border: number;
                gap: number;
            };
            grouped: {
                border: number;
                borderRadius: 14;
                margin: number;
            };
            firstButton: {
                borderRadius: 14;
            };
            middleButton: {
                "&, &.Mui-disabled": {
                    border: number;
                    borderRadius: 14;
                    margin: number;
                };
            };
            lastButton: {
                "&, &.Mui-disabled": {
                    border: number;
                    borderRadius: 14;
                    margin: number;
                };
            };
        };
    };
    MuiToggleButton: {
        styleOverrides: {
            root: {
                color: "#8a8a9c";
                border: number;
                borderRadius: 14;
                "&:hover": {
                    backgroundColor: "#2a2a37";
                    color: "#c9c9d6";
                };
                "&.Mui-selected, &.Mui-selected:hover": {
                    color: "#00d4ff";
                    backgroundColor: "#0d2a34";
                    boxShadow: string;
                };
                "&.Mui-disabled": {
                    color: "#8a8a9c";
                    border: number;
                };
            };
        };
    };
    MuiSwitch: {
        styleOverrides: {
            root: {
                width: number;
                height: number;
                padding: string;
                overflow: "visible";
                "& .MuiSwitch-switchBase": {
                    inset: number;
                    padding: number;
                    justifyContent: string;
                    borderRadius: 999;
                    "&.Mui-checked": {
                        transform: string;
                    };
                    "&:hover, &.Mui-checked:hover": {
                        backgroundColor: string;
                    };
                    "&:focus-visible, &.Mui-focusVisible": {
                        outline: number;
                    };
                    "&:focus-visible + .MuiSwitch-track, &.Mui-focusVisible + .MuiSwitch-track": {
                        outline: string;
                        outlineOffset: number;
                    };
                    "& .MuiSwitch-input": {
                        inset: number;
                        width: string;
                    };
                    "&.Mui-checked .MuiSwitch-thumb": {
                        marginInlineStart: number;
                    };
                    "&.Mui-checked + .MuiSwitch-track": {
                        backgroundColor: "#00d4ff";
                        opacity: number;
                    };
                    "&:hover:not(.Mui-checked, .Mui-disabled) + .MuiSwitch-track": {
                        backgroundColor: "#2a2a37";
                    };
                    "&.Mui-disabled + .MuiSwitch-track": {
                        opacity: number;
                    };
                };
                "& .MuiSwitch-thumb": {
                    width: number;
                    height: number;
                    backgroundColor: "#e8e8ef";
                    boxShadow: string;
                    transition: string;
                };
                "& .MuiSwitch-track": {
                    backgroundColor: "#22222d";
                    borderRadius: 999;
                    opacity: number;
                    transition: string;
                };
                variants: {
                    props: {
                        disabled: true;
                    };
                    style: {
                        opacity: number;
                        "& .MuiSwitch-switchBase.Mui-disabled": {
                            opacity: number;
                        };
                    };
                }[];
            };
        };
    };
};
