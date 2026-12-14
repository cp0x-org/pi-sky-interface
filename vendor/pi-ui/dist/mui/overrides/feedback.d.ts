export declare const feedback: {
    MuiChip: {
        styleOverrides: {
            root: {
                height: string;
                border: number;
                borderRadius: 6;
                "&.MuiChip-colorPrimary, &.MuiChip-colorInfo": {
                    color: "#00d4ff";
                    backgroundColor: "#0d2a34";
                };
                "&.MuiChip-colorSuccess": {
                    color: "#3ddc97";
                    backgroundColor: "#182a22";
                };
                "&.MuiChip-colorWarning": {
                    color: "#e0a83c";
                    backgroundColor: string;
                };
                "&.MuiChip-colorError": {
                    color: "#ff5c6f";
                    backgroundColor: string;
                };
                "&.MuiChip-clickable:hover, &.MuiChip-deletable:hover": {
                    backgroundColor: "#2a2a37";
                };
                "&.MuiChip-colorDefault.MuiChip-clickable:hover, &.MuiChip-colorDefault.MuiChip-deletable:hover": {
                    color: "#c9c9d6";
                };
                "&.Mui-focusVisible, &:active": {
                    boxShadow: string;
                };
                "& .MuiChip-icon, & .MuiChip-deleteIcon": {
                    color: string;
                };
                "&.Mui-disabled": {
                    opacity: number;
                };
                color: "#8a8a9c";
                backgroundColor: "#22222d";
                fontFamily: string;
                fontSize: string;
                fontWeight: 400 | 500 | 600;
                letterSpacing: string;
                lineHeight: string | number;
                textTransform: "none" | "uppercase";
            };
            label: {
                padding: string;
            };
        };
    };
    MuiAlert: {
        styleOverrides: {
            root: {
                border: number;
                borderRadius: 14;
                boxShadow: "none";
                "&.MuiAlert-colorInfo": {
                    color: "#00d4ff";
                    backgroundColor: "#0d2a34";
                };
                "&.MuiAlert-colorSuccess": {
                    color: "#3ddc97";
                    backgroundColor: "#182a22";
                };
                "&.MuiAlert-colorWarning": {
                    color: "#e0a83c";
                    backgroundColor: string;
                };
                "&.MuiAlert-colorError": {
                    color: "#ff5c6f";
                    backgroundColor: string;
                };
                "& .MuiAlert-icon": {
                    color: string;
                    opacity: number;
                };
            };
            action: {
                "& .MuiIconButton-root": {
                    color: string;
                };
            };
        };
    };
    MuiSnackbarContent: {
        styleOverrides: {
            root: {
                borderRadius: 14;
                boxShadow: "0 18px 40px rgba(0,0,0,.55)";
                color: "#00d4ff";
                backgroundColor: "#0d2a34";
            };
        };
    };
};
