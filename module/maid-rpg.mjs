import {MaidActor, MaidItem} from "./documents/_module.mjs";
import {
    ButlerActorData,
    MaidActorData,
    MaidItemData,
    MaidUniformData,
    MasterActorData,
    NpcActorData
} from "./data/_module.mjs";
import {MaidActorSheet} from "./sheets/maid-sheet.mjs";
import {MaidButlerSheet} from "./sheets/butler-sheet.mjs";
import {MaidMasterSheet} from "./sheets/master-sheet.mjs";
import {MaidNpcSheet} from "./sheets/npc-sheet.mjs";
import {MaidItemSheet, MaidUniformSheet} from "./sheets/item-sheet.mjs";
import {MAID_RPG} from "./helpers/config.mjs";
import {preloadHandlebarsTemplates} from "./helpers/templates.mjs";
import {registerHandlebarsHelpers} from "./helpers/handlebars.mjs";

function registerFonts() {
    CONFIG.fontDefinitions ??= {};
    CONFIG.fontDefinitions.Gabriela = {
        editor: true,
        fonts: [
            {
                urls: [`systems/${MAID_RPG.id}/assets/fonts/Gabriela.ttf`],
                weight: 400,
                style: "normal"
            }
        ]
    };
    CONFIG.fontDefinitions.Myriad = {
        editor: true,
        fonts: [
            {
                urls: [`systems/${MAID_RPG.id}/assets/fonts/Myriad.ttf`],
                weight: 400,
                style: "normal"
            }
        ]
    };
}

Hooks.once("init", async () => {
    CONFIG.MAID_RPG = MAID_RPG;
    game.maidRpg = {MaidActor, MaidItem, config: MAID_RPG};

    registerFonts();

    CONFIG.Actor.documentClass = MaidActor;
    CONFIG.Item.documentClass = MaidItem;
    Object.assign(CONFIG.Actor.dataModels, {
        maid: MaidActorData,
        butler: ButlerActorData,
        master: MasterActorData,
        npc: NpcActorData
    });
    Object.assign(CONFIG.Item.dataModels, {
        item: MaidItemData,
        uniform: MaidUniformData
    });

    const coreActorSheet = foundry.appv1?.sheets?.ActorSheet ?? foundry.applications.sheets.ActorSheetV2;
    foundry.documents.collections.Actors.unregisterSheet("core", coreActorSheet);
    foundry.documents.collections.Actors.registerSheet(MAID_RPG.id, MaidActorSheet, {
        types: ["maid"], makeDefault: true, label: "TYPES.Actor.maid"
    });
    foundry.documents.collections.Actors.registerSheet(MAID_RPG.id, MaidNpcSheet, {
        types: ["npc"], makeDefault: true, label: "TYPES.Actor.npc"
    });
    foundry.documents.collections.Actors.registerSheet(MAID_RPG.id, MaidButlerSheet, {
        types: ["butler"], makeDefault: true, label: "TYPES.Actor.butler"
    });
    foundry.documents.collections.Actors.registerSheet(MAID_RPG.id, MaidMasterSheet, {
        types: ["master"], makeDefault: true, label: "TYPES.Actor.master"
    });

    const coreItemSheet = foundry.appv1?.sheets?.ItemSheet ?? foundry.applications.sheets.ItemSheetV2;
    foundry.documents.collections.Items.unregisterSheet("core", coreItemSheet);
    foundry.documents.collections.Items.registerSheet(MAID_RPG.id, MaidItemSheet, {
        types: ["item"], makeDefault: true, label: "TYPES.Item.item"
    });
    foundry.documents.collections.Items.registerSheet(MAID_RPG.id, MaidItemSheet, {
        types: ["uniform"], makeDefault: false, label: "TYPES.Item.item"
    });
    foundry.documents.collections.Items.registerSheet(MAID_RPG.id, MaidUniformSheet, {
        types: ["uniform"], makeDefault: true, label: "TYPES.Item.uniform"
    });
    foundry.documents.collections.Items.registerSheet(MAID_RPG.id, MaidUniformSheet, {
        types: ["item"], makeDefault: false, label: "TYPES.Item.uniform"
    });

    registerHandlebarsHelpers();
    await preloadHandlebarsTemplates();
});

Hooks.once("babele.init", (babele) => {
    babele.setSystemTranslationsDir("babele");
});
