import { mergeConfig } from "vite";
import { valexPage } from "../../../../ui/vite";

export default mergeConfig(valexPage(), {
    build: { rollupOptions: { input: { index: "index.html", board: "board.html" } } },
});
