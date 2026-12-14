export declare const surfaces: {
    MuiCssBaseline: {
        styleOverrides: {
            body: {
                backgroundColor: "#16161f";
                fontFamily: string;
            };
        };
    };
    MuiPaper: {
        styleOverrides: {
            root: {
                backgroundColor: "#1c1c27";
                backgroundImage: string;
                border: number;
                borderRadius: 20;
                boxShadow: "0 18px 36px -16px rgba(0,0,0,.75), 0 4px 10px -4px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.045)";
            };
        };
    };
    MuiCard: {
        styleOverrides: {
            root: {
                backgroundColor: "#1c1c27";
                backgroundImage: string;
                border: number;
                borderRadius: 20;
                boxShadow: "0 18px 36px -16px rgba(0,0,0,.75), 0 4px 10px -4px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.045)";
            };
        };
    };
    MuiDialog: {
        styleOverrides: {
            paper: {
                backgroundColor: "#16161f";
                boxShadow: "0 30px 60px -20px rgba(0,0,0,.85), 0 8px 20px -8px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.06)";
                backgroundImage: string;
                border: number;
                borderRadius: 20;
            };
        };
    };
    MuiBackdrop: {
        styleOverrides: {
            root: {
                "&:not(.MuiBackdrop-invisible)": {
                    backgroundColor: "rgba(0,0,0,.55)";
                };
            };
        };
    };
    MuiTableCell: {
        styleOverrides: {
            root: {
                borderBottom: string;
            };
            head: {
                color: "#8a8a9c";
                fontFamily: string;
                fontSize: string;
                fontWeight: 400 | 500 | 600;
                letterSpacing: string;
                lineHeight: string | number;
                textTransform: "none" | "uppercase";
            };
            stickyHeader: {
                backgroundColor: "#1c1c27";
            };
        };
    };
    MuiTableRow: {
        styleOverrides: {
            root: {
                "&:not(.MuiTableRow-head, .MuiTableRow-footer):hover": {
                    backgroundColor: "#24242f";
                };
                "&.MuiTableRow-hover:hover": {
                    backgroundColor: "#24242f";
                };
                "&.Mui-selected, &.Mui-selected:hover": {
                    backgroundColor: "#0d2a34";
                };
                "&:last-child > .MuiTableCell-body, &:last-child > .MuiTableCell-footer": {
                    borderBottomColor: string;
                };
            };
        };
    };
};
