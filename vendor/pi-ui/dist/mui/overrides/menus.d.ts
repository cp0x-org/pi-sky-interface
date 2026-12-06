export declare const menus: {
    MuiMenu: {
        styleOverrides: {
            paper: {
                backgroundColor: "#20202b";
                backgroundImage: string;
                border: number;
                borderRadius: 14;
                boxShadow: "0 18px 40px rgba(0,0,0,.55)";
            };
        };
    };
    MuiPopover: {
        styleOverrides: {
            paper: {
                backgroundColor: "#20202b";
                backgroundImage: string;
                border: number;
                borderRadius: 14;
                boxShadow: "0 18px 40px rgba(0,0,0,.55)";
            };
        };
    };
    MuiMenuItem: {
        styleOverrides: {
            root: {
                "&:hover, &.Mui-focusVisible": {
                    backgroundColor: "#2a2a37";
                };
                "&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible": {
                    color: "#00d4ff";
                    backgroundColor: "#0d2a34";
                    boxShadow: string;
                };
                "&:focus-visible, &.Mui-focusVisible": {
                    outlineOffset: number;
                };
            };
        };
    };
    MuiAutocomplete: {
        styleOverrides: {
            paper: {
                backgroundColor: "#20202b";
                backgroundImage: string;
                border: number;
                borderRadius: 14;
                boxShadow: "0 18px 40px rgba(0,0,0,.55)";
            };
            listbox: {
                "& .MuiAutocomplete-option": {
                    "&:hover, &.Mui-focused, &.Mui-focusVisible": {
                        backgroundColor: "#2a2a37";
                    };
                    '&[aria-selected="true"], &[aria-selected="true"].Mui-focused, &[aria-selected="true"].Mui-focusVisible': {
                        color: "#00d4ff";
                        backgroundColor: "#0d2a34";
                        boxShadow: string;
                    };
                    "&.Mui-focusVisible": {
                        outline: string;
                        outlineOffset: number;
                    };
                };
            };
        };
    };
    MuiTooltip: {
        styleOverrides: {
            tooltip: {
                backgroundColor: "#20202b";
                color: "#e8e8ef";
                borderRadius: 10;
                boxShadow: "0 18px 40px rgba(0,0,0,.55)";
            };
            arrow: {
                color: "#20202b";
            };
        };
    };
};
