const {api, sheets, ux} = foundry.applications;

export class MaidActorSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
    static DEFAULT_OPTIONS = {
        tag: "form",
        classes: ["maid-rpg", "sheet", "actor"],
        position: {
            width: 620,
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
        },
        dragDrop: [{dragSelector: ".inventory-item", dropSelector: ".maid-character-sheet"}]
    };

    static PARTS = {
        sheet: {
            template: "systems/maid-rpg-vtt/templates/actor/maid-sheet.hbs",
            scrollable: [""]
        }
    };

    #dragDrop;

    constructor(options = {}) {
        super(options);
        this.#dragDrop = this._createDragDropHandlers();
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

    _onRender(context, options) {
        super._onRender(context, options);
        this.#dragDrop.forEach((dragDrop) => dragDrop.bind(this.element));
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

    _prepareInventoryItems() {
        if (this.actor.type === "npc") return [];
        return this.actor.items.contents.map((item) => {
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

    _createDragDropHandlers() {
        return this.options.dragDrop.map((config) => {
            config.permissions = {
                dragstart: this._canDragStart.bind(this),
                drop: this._canDragDrop.bind(this)
            };
            config.callbacks = {
                dragstart: this._onDragStart.bind(this),
                dragover: this._onDragOver.bind(this),
                drop: this._onDrop.bind(this)
            };
            return new DragDrop(config);
        });
    }

    _canDragStart() {
        return this.actor.type !== "npc" && this.isEditable;
    }

    _canDragDrop() {
        return this.actor.type !== "npc" && this.isEditable;
    }

    _onDragStart(event) {
        const item = this._getInventoryItem(event.currentTarget);
        if (!item) return;
        event.dataTransfer.setData("text/plain", JSON.stringify(item.toDragData()));
    }

    _onDragOver() {
    }

    async _onDrop(event) {
        const data = ux.TextEditor.implementation.getDragEventData(event);
        const allowed = Hooks.call("dropActorSheetData", this.actor, this, data);
        if (allowed === false) return false;

        if (data.type === "Item") return this._onDropItem(event, data);
        if (data.type === "Folder") return this._onDropFolder(event, data);
        return false;
    }

    async _onDropItem(event, data) {
        if (this.actor.type === "npc" || !this.isEditable) return false;
        const item = await Item.implementation.fromDropData(data);
        let created;

        if (this.actor.uuid === item.parent?.uuid) {
            created = await this._onSortItem(event, item);
        } else {
            created = await this._onDropItemCreate(item);
        }

        this._activateInventoryTab();
        return created;
    }

    async _onDropFolder(event, data) {
        if (this.actor.type === "npc" || !this.isEditable) return [];
        const folder = await Folder.implementation.fromDropData(data);
        if (folder.type !== "Item") return [];
        const created = await this._onDropItemCreate(folder.contents);
        this._activateInventoryTab();
        return created;
    }

    _onDropItemCreate(itemData) {
        const items = Array.isArray(itemData) ? itemData : [itemData];
        return this.actor.createEmbeddedDocuments(
            "Item",
            items.map((item) => item.toObject ? item.toObject() : item)
        );
    }

    _onSortItem(event, item) {
        const dropTarget = event.target.closest("[data-item-id]");
        if (!dropTarget) return null;

        const target = this.actor.items.get(dropTarget.dataset.itemId);
        if (!target || item.id === target.id) return null;

        const siblings = Array.from(dropTarget.parentElement.children)
            .map((element) => element.dataset.itemId)
            .filter((id) => id && id !== item.id)
            .map((id) => this.actor.items.get(id));
        const updates = SortingHelpers.performIntegerSort(item, {target, siblings}).map(({target: document, update}) => ({
            ...update,
            _id: document.id
        }));
        return this.actor.updateEmbeddedDocuments("Item", updates);
    }

    _activateInventoryTab() {
        this.changeTab("inventory", "primary");
    }
}
