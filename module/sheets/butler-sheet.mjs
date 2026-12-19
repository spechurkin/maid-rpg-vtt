import {MaidActorSheet} from "./maid-sheet.mjs";

export class MaidButlerSheet extends MaidActorSheet {
    static DEFAULT_OPTIONS = {
        classes: ["butler"],
        position: {
            width: 900,
            height: 620
        }
    };

    static PARTS = {
        sheet: {
            template: "systems/maid-rpg-vtt/templates/actor/butler-sheet.hbs",
            scrollable: [""]
        }
    };
}
