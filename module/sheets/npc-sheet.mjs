import {MaidActorSheet} from "./maid-sheet.mjs";

export class MaidNpcSheet extends MaidActorSheet {
    static DEFAULT_OPTIONS = {
        classes: ["npc"],
        position: {
            width: 620,
            height: 680
        }
    };

    static PARTS = {
        sheet: {
            template: "systems/maid-rpg-vtt/templates/actor/npc-sheet.hbs",
            scrollable: [""]
        }
    };

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const enrichOptions = {async: true, secrets: this.actor.isOwner};
        context.enrichedAbilities = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
            this.actor.system.abilities ?? "",
            enrichOptions
        );
        return context;
    }
}
