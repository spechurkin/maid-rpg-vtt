const {
    HTMLField,
    StringField
} = foundry.data.fields;

function htmlField() {
    return new HTMLField({required: true, nullable: false, blank: true, initial: ""});
}

function stringField(initial = "") {
    return new StringField({required: true, nullable: false, initial});
}

class BaseItemData extends foundry.abstract.TypeDataModel {
    static defineSchema() {
        return {
            description: htmlField(),
            tags: stringField(),
            itemType: stringField(),
            cost: stringField("0"),
            requirements: stringField(),
            restrictions: htmlField(),
            benefits: htmlField(),
            notes: htmlField()
        };
    }
}

export class MaidItemData extends BaseItemData {
}

export class MaidUniformData extends BaseItemData {
}
