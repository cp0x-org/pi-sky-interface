export declare const fieldSurface: {
    backgroundColor: "#1c1c27";
    color: "#e8e8ef";
    border: number;
    borderRadius: string;
};
export declare const fields: {
    MuiOutlinedInput: {
        styleOverrides: {
            root: {
                "& .MuiOutlinedInput-notchedOutline, &:hover .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderWidth: number;
                };
                "&.Mui-error .MuiOutlinedInput-notchedOutline": {
                    border: string;
                };
                "&.Mui-focused": {
                    outline: string;
                    outlineOffset: number;
                };
                "&.Mui-disabled": {
                    opacity: number;
                    backgroundColor: "#1c1c27";
                };
                "&:hover": {
                    backgroundColor: "#1c1c27";
                };
                backgroundColor: "#1c1c27";
                color: "#e8e8ef";
                border: number;
                borderRadius: string;
            };
            notchedOutline: {
                border: number;
            };
        };
    };
    MuiInput: {
        defaultProps: {
            disableUnderline: true;
        };
        styleOverrides: {
            root: {
                "&.Mui-error": {
                    boxShadow: string;
                };
                "&.Mui-focused": {
                    outline: string;
                    outlineOffset: number;
                };
                "&.Mui-disabled": {
                    opacity: number;
                    backgroundColor: "#1c1c27";
                };
                "&:hover": {
                    backgroundColor: "#1c1c27";
                };
                backgroundColor: "#1c1c27";
                color: "#e8e8ef";
                border: number;
                borderRadius: string;
            };
            input: {
                paddingInline: number;
            };
        };
    };
    MuiFilledInput: {
        defaultProps: {
            disableUnderline: true;
        };
        styleOverrides: {
            root: {
                "&.Mui-error": {
                    boxShadow: string;
                };
                "&.Mui-focused": {
                    outline: string;
                    outlineOffset: number;
                };
                "&.Mui-disabled": {
                    opacity: number;
                    backgroundColor: "#1c1c27";
                };
                "&:hover": {
                    backgroundColor: "#1c1c27";
                };
                backgroundColor: "#1c1c27";
                color: "#e8e8ef";
                border: number;
                borderRadius: string;
            };
        };
    };
    MuiInputBase: {
        styleOverrides: {
            input: {
                caretColor: "#00d4ff";
                "&::placeholder": {
                    color: "#4c4c5e";
                    opacity: number;
                };
                "&.Mui-disabled": {
                    WebkitTextFillColor: "#e8e8ef";
                };
                "&:focus-visible": {
                    outline: string;
                };
            };
        };
    };
    MuiInputLabel: {
        styleOverrides: {
            root: {
                "&.Mui-focused": {
                    color: "#8a8a9c";
                };
                "&.Mui-error": {
                    color: "#ff5c6f";
                };
            };
            outlined: {
                "&.MuiInputLabel-shrink.Mui-focused": {
                    backgroundColor: "#1c1c27";
                    marginInlineStart: number;
                    paddingInline: number;
                };
            };
        };
    };
    MuiSelect: {
        styleOverrides: {
            select: {
                "&:focus, &:focus-visible": {
                    backgroundColor: string;
                    outline: string;
                };
            };
            icon: {
                color: "#8a8a9c";
            };
        };
    };
    MuiNativeSelect: {
        styleOverrides: {
            select: {
                "&:focus, &:focus-visible": {
                    backgroundColor: string;
                    outline: string;
                };
            };
            icon: {
                color: "#8a8a9c";
            };
        };
    };
};
