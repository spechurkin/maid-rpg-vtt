import {test} from "node:test";
import {readdir, readFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import Handlebars from "handlebars";

async function* templates(directory) {
    for (const entry of await readdir(directory, {withFileTypes: true})) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) yield* templates(path);
        else if (entry.isFile() && entry.name.endsWith(".hbs")) yield path;
    }
}

test("all Handlebars templates parse successfully", async (t) => {
    const root = new URL("../templates/", import.meta.url);
    for await (const path of templates(fileURLToPath(root))) {
        await t.test(path, async () => {
            Handlebars.parse(await readFile(path, "utf8"));
        });
    }
});
