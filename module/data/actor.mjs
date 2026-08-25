const {
    ArrayField,
    HTMLField,
    NumberField,
    SchemaField,
    StringField
} = foundry.data.fields;

function htmlField() {
    return new HTMLField({required: true, nullable: false, blank: true, initial: ""});
}

function numberField(initial) {
    return new NumberField({required: true, nullable: false, initial});
}

function stringField(initial = "") {
    return new StringField({required: true, nullable: false, initial});
}

function stringArray(initial) {
    return new ArrayField(
        new StringField({required: true, nullable: false}),
        {required: true, nullable: false, initial}
    );
}

function colorsSchema({clothes = true} = {}) {
    const schema = {
        eyes: stringField(),
        hair: stringField()
    };
    if (clothes) schema.clothes = stringField();
    return new SchemaField(schema);
}

class BaseActorData extends foundry.abstract.TypeDataModel {
    static defineSchema() {
        const attributes = {
            athletics: numberField(1),
            affection: numberField(1),
            skill: numberField(1),
            cunning: numberField(1),
            luck: numberField(1),
            will: numberField(1)
        };
        const attributeMods = Object.fromEntries(
            Object.keys(attributes).map((key) => [key, numberField(0)])
        );

        return {
            description: htmlField(),
            notes: htmlField(),
            attributes: new SchemaField(attributes),
            resolve: new SchemaField({
                value: numberField(10),
                max: numberField(10)
            }),
            stress: new SchemaField({
                value: numberField(0),
                max: numberField(20)
            }),
            attributeMods: new SchemaField(attributeMods)
        };
    }
}

export class MaidActorData extends BaseActorData {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            feature: stringField("pure"),
            maidTypes: stringArray(["", ""]),
            specialQualities: stringArray(["", "", ""]),
            root: stringField(),
            stressExplosion: stringField(),
            maidPower: stringField(),
            colors: colorsSchema(),
            age: stringField(),
            startingFavor: numberField(0),
            rootDescription: stringField(),
            stressExplosionDescription: stringField(),
            maidPowerDescription: stringField(),
            specialQualityDescriptions: stringArray(["", "", ""]),
            stressNotes: stringField(),
            favorNotes: stringField(),
            maidWeapons: stringField(),
            trauma: stringField(),
            seduction: stringField()
        };
    }
}

export class ButlerActorData extends BaseActorData {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            favor: numberField(0),
            authority: numberField(1),
            butlerTypes: stringArray(["", ""]),
            specialQualities: stringArray(["", "", ""]),
            root: stringField(),
            butlerPowers: stringArray(["", ""]),
            colors: colorsSchema(),
            age: stringField(),
            rootDescription: stringField(),
            butlerPowerDescriptions: stringArray(["", ""]),
            specialQualityDescriptions: stringArray(["", "", ""]),
            stressNotes: stringField(),
            favorNotes: stringField(),
            maidWeapons: stringField(),
            trauma: stringField(),
            seduction: stringField(),
            veteranBonusAttribute: stringField(),
            veteranBonusAttribute2: stringField()
        };
    }
}

export class NpcActorData extends BaseActorData {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            threat: numberField(1),
            spirit: numberField(0),
            kind: stringField(),
            abilities: htmlField(),
            age: stringField()
        };
    }
}

export class MasterActorData extends BaseActorData {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            favor: numberField(10),
            authority: numberField(2),
            mood: stringField("neutral"),
            masterType: stringField(),
            faveMaidType: stringField(),
            colors: colorsSchema({clothes: false}),
            age: stringField(),
            powerSources: stringArray(["", ""]),
            powerSourceDescriptions: stringArray(["", ""]),
            stressExplosion: stringField(),
            stressExplosionDescription: stringField(),
            specialQualities: stringArray(["", "", ""]),
            specialQualityDescriptions: stringArray(["", "", ""]),
            stressNotes: stringField(),
            trauma: stringField(),
            seduction: stringField(),
            mansion: stringField(),
            encounterTable: stringField()
        };
    }
}
