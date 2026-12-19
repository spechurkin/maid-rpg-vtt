import {test} from "node:test";
import assert from "node:assert/strict";
import {access, readFile} from "node:fs/promises";

class ActorSheetV2 {
    async _onDropItem(_event, item) {
        return item;
    }

    async _onDropFolder(_event, folder) {
        return folder;
    }

    changeTab(tab, group) {
        this.changedTab = [tab, group];
    }
}

globalThis.foundry = {
    applications: {
        api: {HandlebarsApplicationMixin: (base) => base},
        sheets: {ActorSheetV2},
        ux: {}
    }
};
globalThis.CONFIG = {MAID_RPG: {itemTypes: {item: "item"}}};
globalThis.game = {i18n: {localize: (value) => value}};

const {MaidActorSheet} = await import("../module/sheets/maid-sheet.mjs");

test("inventory follows Foundry sort order without changing the collection", () => {
    const sheet = new MaidActorSheet();
    const items = [
        {id: "later", sort: 200, type: "item", system: {}},
        {id: "first", sort: 100, type: "item", system: {}}
    ];
    sheet.actor = {type: "maid", items: {contents: items}};
    assert.deepEqual(sheet._prepareInventoryItems().map((item) => item.id), ["first", "later"]);
    assert.equal(items[0].id, "later");
});

test("drops use the V2 document handlers and open inventory", async () => {
    const sheet = new MaidActorSheet();
    const item = {id: "item"};
    assert.equal(await sheet._onDropItem({}, item), item);
    assert.deepEqual(sheet.changedTab, ["inventory", "primary"]);
    sheet.changedTab = null;
    const folder = {type: "Item"};
    assert.equal(await sheet._onDropFolder({}, folder), folder);
    assert.deepEqual(sheet.changedTab, ["inventory", "primary"]);
});

test("manifest packs and keyboard-scrollable sheet templates exist", async () => {
    const manifest = JSON.parse(await readFile(new URL("../system.json", import.meta.url)));
    for (const pack of manifest.packs) await access(new URL(`../${pack.path}/CURRENT`, import.meta.url));
    for (const sheet of ["actor/maid", "actor/butler", "actor/master", "actor/npc", "item/item"]) {
        const template = await readFile(new URL(`../templates/${sheet}-sheet.hbs`, import.meta.url), "utf8");
        assert.match(template, /^<div\b[^>]*class="[^"]*scrollable[^"]*"[^>]*tabindex="0"/);
    }
});
