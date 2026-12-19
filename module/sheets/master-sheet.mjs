import {MaidActorSheet} from "./maid-sheet.mjs";

export class MaidMasterSheet extends MaidActorSheet {
    static DEFAULT_OPTIONS = {
        classes: ["master"],
        position: {
            width: 1120,
            height: 620
        }
    };

    static PARTS = {
        sheet: {
            template: "systems/maid-rpg-vtt/templates/actor/master-sheet.hbs",
            scrollable: [""]
        }
    };
}
