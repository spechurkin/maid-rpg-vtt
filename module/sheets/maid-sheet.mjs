const {api, sheets, ux} = foundry.applications;

export class MaidActorSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
    static DEFAULT_OPTIONS = {
        tag: "form",
        classes: ["maid-rpg", "sheet", "actor"],
        position: {
            width: 840,
            height: 680
        },
        window: {
            resizable: true
        },
        form: {
            submitOnChange: true,
            closeOnSubmit: false
        },
        actions: {
            editImage: this._onEditImage,
            inventoryItem: this._onInventoryItemAction,
            rollAttribute: this._onRollAttribute,
            rollFormula: this._onRollFormula
        }
    };

    static PARTS = {
        sheet: {
            template: "systems/maid-rpg-vtt/templates/actor/maid-sheet.hbs",
            scrollable: [""]
        }
    };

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

    static _onRollAttribute(event, target) {
        event.preventDefault();
        if (!this.isEditable) return null;
        return this.actor.rollAttribute(target.dataset.rollAttribute);
    }

    static _onRollFormula(event, target) {
        event.preventDefault();
        if (!this.isEditable) return null;
        return this.actor.rollDice(target.dataset.rollFormula);
    }

    static _onInventoryItemAction(event, target) {
        return this._handleInventoryItemAction(event, target);
    }

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        context.config = CONFIG.MAID_RPG;
        context.actor = this.actor;
        context.system = this.actor.system;
        context.systemFields = this.actor.system.schema.fields;
        context.editable = this.isEditable;
        context.owner = this.actor.isOwner;
        context.activeTab = this.tabGroups.primary ??= "main";
        context.inventoryItems = this._prepareInventoryItems();
        context.hasInventoryItems = context.inventoryItems.length > 0;
        const enrichOptions = {async: true, secrets: this.actor.isOwner};
        context.enrichedDescription = await ux.TextEditor.implementation.enrichHTML(
            this.actor.system.description ?? "",
            enrichOptions
        );
        context.enrichedNotes = await ux.TextEditor.implementation.enrichHTML(
            this.actor.system.notes ?? "",
            enrichOptions
        );
        return context;
    }

    _prepareInventoryItems() {
        if (this.actor.type === "npc") return [];
        return [...this.actor.items.contents].sort((a, b) => a.sort - b.sort).map((item) => {
            const typeLabel = game.i18n.localize(CONFIG.MAID_RPG.itemTypes[item.type] ?? item.type);
            const details = this._prepareInventoryItemDetails(item);
            return {
                details,
                id: item.id,
                img: item.img,
                name: item.name,
                subtitle: item.type === "item" && item.system.itemType ? item.system.itemType : typeLabel,
                type: item.type,
                typeLabel
            };
        });
    }

    _prepareInventoryItemDetails(item) {
        if (item.type !== "uniform") return "";
        const details = [];
        if (item.system.cost !== undefined && item.system.cost !== "") {
            details.push(`${game.i18n.localize("MAID_RPG.Item.Cost")}: ${item.system.cost}`);
        }
        if (item.system.requirements) {
            details.push(`${game.i18n.localize("MAID_RPG.Item.Requirements")}: ${item.system.requirements}`);
        }
        return details.join(" / ");
    }

    async _handleInventoryItemAction(event, target) {
        event.preventDefault();
        const action = target.dataset.itemAction;

        if (!this.isEditable && ["create", "delete"].includes(action)) return null;

        if (action === "create") {
            return this._createInventoryItem(target.dataset.itemType);
        }

        const item = this._getInventoryItem(target);
        if (!item) return null;

        if (action === "edit") {
            item.sheet.render({force: true});
            return item;
        }

        if (action === "delete") {
            const confirmed = await api.DialogV2.confirm({
                window: {title: game.i18n.localize("MAID_RPG.Item.DeleteTitle")},
                content: `<p>${game.i18n.format("MAID_RPG.Item.DeleteConfirm", {name: item.name})}</p>`
            });
            if (confirmed) await item.delete();
        }

        return item;
    }

    async _createInventoryItem(type = "item") {
        const [item] = await this.actor.createEmbeddedDocuments("Item", [{
            img: "icons/svg/item-bag.svg",
            name: game.i18n.localize("MAID_RPG.Item.NewCustomItem"),
            type
        }]);
        item?.sheet.render({force: true});
        return item;
    }

    _getInventoryItem(element) {
        const row = element.closest("[data-item-id]");
        return row ? this.actor.items.get(row.dataset.itemId) : null;
    }

    _canDragStart() {
        return this.actor.type !== "npc" && this.isEditable;
    }

    _canDragDrop() {
        return this.actor.type !== "npc" && this.isEditable;
    }

    async _onDropItem(event, item) {
        const result = await super._onDropItem(event, item);
        if (result) this._activateInventoryTab();
        return result;
    }

    async _onDropFolder(event, folder) {
        const result = await super._onDropFolder(event, folder);
        if (result && folder.type === "Item") this._activateInventoryTab();
        return result;
    }

    _activateInventoryTab() {
        this.changeTab("inventory", "primary");
    }
}
