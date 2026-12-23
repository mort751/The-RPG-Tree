addLayer("ach", {
    name: "achievements", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "A", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
    }},
    color: "#f7db24",
    type: "none", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    row: "side", // Row the layer is in on the tree (0 is the first row)
    layerShown() { return true },
    tooltip: "Achievements",
    tabFormat: [
    "blank", "blank",
    "achievements"
    ],
    componentStyles: {
    "achievement"() { return {'visibility': 'visible'} },
    },
    achievements: {
    11: {
        name: "It begins",
        done() { return player.e.kills.gte(1) },
        tooltip: "Kill an enemy. <i>Reward: Unlock skills.</i>"
    },
    12: {
        name: "Five Finger Punches",
        done() { return buyableEffect('s', 11).gte(5) },
        tooltip: "Reach Level 5 Strength. <i>Reward: Deal 10% more danage.</i>"
    },
    13: {
        name: "Violence isn't always the answer",
        done() { return player.s.upgrades.length>=1 },
        tooltip: "Unlock a second skill."
    },
    }
})

addLayer("e", {
    name: "enemies", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "E", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
        hp: new Decimal(10),
        kills: new Decimal(0),
        level: new Decimal(1),
        maxLevel: new Decimal(1)
    }},
    color: "#4BDC13",
    requires: new Decimal(10), // Can be a function that takes requirement increases into account
    resource: "souls", // Name of prestige currency
    baseResource: "points", // Name of resource prestige is based on
    baseAmount() { return player.points }, // Get the current amount of baseResource
    type: "none", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    tooltip: "",
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    layerShown() { return true },
    getMaxHp() {
        let x = player[this.layer].level.sub(1).max(0)
        return new Decimal(10).mul(Decimal.pow(1.05, x)).ceil()
    },
    capHp() {
        if(player[this.layer].hp.gt(tmp[this.layer].getMaxHp)) player[this.layer].hp = tmp[this.layer].getMaxHp
    },
    capLevel() {
        if(player[this.layer].level.gt(player[this.layer].maxLevel)) player[this.layer].level = player[this.layer].maxLevel
    },
    killEnemy() {
        if (player[this.layer].hp.lte(0)) {
            player[this.layer].kills = player[this.layer].kills.add(tmp[this.layer].killGain)
            player[this.layer].points = player[this.layer].points.add(tmp[this.layer].gainMult.pow(tmp[this.layer].gainExp))
            player[this.layer].hp = tmp[this.layer].getMaxHp.mul(2)
            player[this.layer].maxLevel = player[this.layer].maxLevel.add(1)
            if(player[this.layer].level.eq(player[this.layer].maxLevel.sub(1))) player[this.layer].level = player[this.layer].level.add(1)
            player.points = player.points.add(getKillGain())
        }
    },
    killGain() {
        let gain = 1
        return gain
    },
    update(diff) {
        player[this.layer].hp = player[this.layer].hp.sub((getDamage().mul(getAttackSpeed())).mul(diff))
    },
    tabFormat: [
    "blank",
    ["bar", "hpBar"],
    "blank", 
    ["display-text", function() { return "Enemy Level: " + player.e.level + "/" + player.e.maxLevel }],
    "blank",
    ['clickable', 11],
    "blank",
    ["display-text", function() { return "You have killed " + player.e.kills + " " + (player.e.kills.eq(1)? "enemy":"enemies") }],
    ],
    bars: {
    hpBar: {
        direction: RIGHT,
        width: 300,
        height: 30,
        progress() { return player[this.layer].hp.div(tmp[this.layer].getMaxHp) },
        fillStyle: {"background-color": "#b40f0f"},
        display() { return format(player[this.layer].hp) + "/" + format(tmp[this.layer].getMaxHp) }
    },
    },
    clickables: {
    11: {
        display() { return "Deal " + format(getDamage()) + " damage" },
        canClick() { return true },
        onClick() { player[this.layer].hp = player[this.layer].hp.sub(getDamage()) }
    },
    21: {
        display() { return "Go back 1 Level" },
        canClick() { return true },
        onClick() { 
            player[this.layer].level = player[this.layer].level.sub(1) 
            player[this.layer].hp = tmp[this.layer].getMaxHp.mul(2)
        }
    },
    22: {
        display() { return "Go back to Level 1" },
        canClick() { return true },
        onClick() { 
            player[this.layer].level = new Decimal(1) 
            player[this.layer].hp = tmp[this.layer].getMaxHp.mul(2)
        }
    },
    23: {
        display() { return "Go forward 1 Level" },
        canClick() { return true },
        onClick() { 
            player[this.layer].level = player[this.layer].level.add(1) 
            player[this.layer].hp = tmp[this.layer].getMaxHp.mul(2)
        }
    },
    24: {
        display() { return "Go to Max Level" },
        canClick() { return true },
        onClick() { 
            player[this.layer].level = player[this.layer].maxLevel 
            player[this.layer].hp = tmp[this.layer].getMaxHp.mul(2)
        }
    },
    }
})

addLayer("s", {
    name: "skills", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "S", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#13c5dc",
    requires: new Decimal(10), // Can be a function that takes requirement increases into account
    resource: "prestige points", // Name of prestige currency
    baseResource: "points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "none", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    branches: ['e'],
    tooltip: "",
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 1, // Row the layer is in on the tree (0 is the first row)
    layerShown() { return player.e.kills.gte(1) },
    maxStatLevel() {
        let max = new Decimal(100)
        return max.ceil()
    },
    tabFormat: [
    "blank",
    "buyables",
    "blank",
    "upgrades"
    ],
    componentStyles: {
    "buyable"() { return {'height': '100px'} },
    },
    buyables: {
    11: {
        title: "Strength",
        cost(x) { 
            if (x.gte(tmp[this.layer].maxStatLevel)) return new Decimal("1e308p1")
            return new Decimal(5).mul(Decimal.pow(1.1, x)) 
        },
        display() { 
            let x = getBuyableAmount(this.layer, this.id)
            return (getBuyableAmount(this.layer, this.id).lt(tmp[this.layer].maxStatLevel) ? "Cost: " + format(this.cost())  + " points": "Maxxed!") + "<br>Effect: +" + format(this.effect()) + " > +" + format(this.effect(x.add(1))) + " damage<br>Level: " + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].maxStatLevel) },
        canAfford() { return player.points.gte(this.cost()) },
        buy() {
            player.points = player.points.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        effect(x) {
            return x
        },
    },
    12: {
        title: "Looting",
        cost(x) { 
            if (x.gte(tmp[this.layer].maxStatLevel)) return new Decimal("1e308p1")
            return new Decimal(10).mul(Decimal.pow(1.25, x)) 
        },
        display() { 
            let x = getBuyableAmount(this.layer, this.id)
            return (getBuyableAmount(this.layer, this.id).lt(tmp[this.layer].maxStatLevel) ? "Cost: " + format(this.cost())  + " points": "Maxxed!") + "<br>Effect: " + format(this.effect()) + "x > " + format(this.effect(x.add(1))) + "x points per kill<br>Level: " + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].maxStatLevel) },
        canAfford() { return player.points.gte(this.cost()) },
        buy() {
            player.points = player.points.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        effect(x) {
            return Decimal.pow(1.5, x)
        },
        unlocked() { return hasUpgrade(this.layer, 11) },
    },
    13: {
        title: "Agility",
        cost(x) { 
            if (x.gte(tmp[this.layer].maxStatLevel)) return new Decimal("1e308p1")
            return new Decimal(10).mul(Decimal.pow(1.5, x)) 
        },
        display() { 
            let x = getBuyableAmount(this.layer, this.id)
            let d = getDamage()
            return (getBuyableAmount(this.layer, this.id).lt(tmp[this.layer].maxStatLevel) ? "Cost: " + format(this.cost())  + " points": "Maxxed!") + "<br>Effect: +" + format(this.effect().mul(d)) + " > +" + format(this.effect(x.add(1)).mul(d)) + " passive dps<br>Level: " + formatWhole(getBuyableAmount(this.layer, this.id)) + "/" + formatWhole(tmp[this.layer].maxStatLevel) },
        canAfford() { return player.points.gte(this.cost()) },
        buy() {
            player.points = player.points.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        effect(x) {
            return x
        },
        unlocked() { return hasUpgrade(this.layer, 12) },
    },
    },
    upgrades: {
    11: {
        title: "Looting",
        description: "Unlock the Looting skill.",
        cost: new Decimal(20),
        currencyDisplayName: "points",
        currencyInternalName: "points"
    },
    12: {
        title: "Agility",
        description: "Unlock the Agility skill.",
        cost: new Decimal(20),
        currencyDisplayName: "points",
        currencyInternalName: "points"
    },
    }
})