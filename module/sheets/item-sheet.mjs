const {api, sheets, ux} = foundry.applications;

export class MaidItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
    static sheetType = "item";

    static DEFAULT_OPTIONS = {
        tag: "form",
        classes: ["maid-rpg", "sheet", "item"],
        position: {
            width: 720,
            height: 640
        },
        window: {
            resizable: true
        },
        form: {
            submitOnChange: true,
            closeOnSubmit: false
        },
        actions: {
            editImage: this._onEditImage
        }
    };

    static PARTS = {
        sheet: {
            template: "systems/maid-rpg-vtt/templates/item/item-sheet.hbs",
            scrollable: [""]
        }
    };

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        context.config = CONFIG.MAID_RPG;
        context.item = this.item;
        context.system = this.item.system;
        context.systemFields = this.item.system.schema.fields;
        context.sheetType = this.constructor.sheetType;
        context.editable = this.isEditable;
        context.owner = this.item.isOwner;
        const enrichOptions = {async: true, secrets: this.item.isOwner};
        context.enrichedDescription = await ux.TextEditor.implementation.enrichHTML(
            this.item.system.description ?? "",
            enrichOptions
        );
        context.enrichedRestrictions = await ux.TextEditor.implementation.enrichHTML(
            this.item.system.restrictions ?? "",
            enrichOptions
        );
        context.enrichedBenefits = await ux.TextEditor.implementation.enrichHTML(
            this.item.system.benefits ?? "",
            enrichOptions
        );
        return context;
    }

    static async _onEditImage(event, target) {
        event.preventDefault();
        if (!this.isEditable) return null;

        const field = target.dataset.edit ?? "img";
        const picker = new foundry.applications.apps.FilePicker.implementation({
            type: "image",
            current: foundry.utils.getProperty(this.document, field),
            callback: (path) => this.document.update({[field]: path})
        });
        return picker.render({force: true});
    }
}

export class MaidUniformSheet extends MaidItemSheet {
    static sheetType = "uniform";
}
