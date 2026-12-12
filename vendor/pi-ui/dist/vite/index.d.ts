type EmitContext = {
    emitFile(file: {
        type: "asset";
        fileName: string;
        source: string | Uint8Array;
    }): unknown;
};
export declare function piUiLicenses(): {
    name: string;
    apply: "build";
    generateBundle(this: EmitContext): void;
};
export {};
