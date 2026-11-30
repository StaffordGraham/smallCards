// Defenders' leads: a lead specified for the deal comes first; otherwise partner's suit (the
// first suit partner led, which partner logs when the card is led) while the player holds it;
// otherwise the existing choice.
//
// Tricks are played through playCard, the page's own route for every card, so the logging is
// tested as it happens in play.
//
// Run from the smallCards folder:
//   node --test tests/defence_leads.test.js tests/defence_ruffing.test.js tests/trick_state.test.js

const { test, beforeEach } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")

const ROOT = path.join(__dirname, "..")
const SOUTH = 0, WEST = 1, NORTH = 2, EAST = 3

function fakeElement() {
	return {
		style: {}, classList: { add() {}, remove() {}, contains: () => false }, addEventListener() {},
		removeEventListener() {}, appendChild() {}, remove() {}, setAttribute() {}, getAttribute: () => null,
		replaceWith() {}, cloneNode: () => fakeElement(), querySelectorAll: () => [], querySelector: () => null,
		getBoundingClientRect: () => ({ width: 1000, height: 800, top: 0, left: 0 }),
	}
}

let ctx
const run = code => vm.runInContext(code, ctx)

beforeEach(() => {
	ctx = {
		console: { log() {}, warn() {}, error: console.error },
		document: { getElementById: () => fakeElement(), querySelector: () => null, querySelectorAll: () => [],
			createElement: () => fakeElement(), addEventListener() {} },
		window: { innerWidth: 1000, innerHeight: 800, addEventListener() {} },
		requestAnimationFrame: fn => { fn(); return 0 }, cancelAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {},
		flag: false, noClicking: false, autoPlay: false, trickCollected: false, restoringTrick: false,
		zIndexCounter: 0, timeoutIDs: [], rafIDs: [], Tricks: [], Scores: [], Deals: [], Players: [],
		tempAutos: [[], [], [], []],
	}
	ctx.globalThis = ctx
	vm.createContext(ctx)
	for (const f of ["Card.js", "Player.js", "Trick.js", "Defence.js", "Routines.js"]) {
		vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f })
	}
	run(`
		var South = new Player("South", 0), West = new Player("West", 1)
		var North = new Player("North", 2), East = new Player("East", 3)
		Players.push(South, West, North, East)
		Deals.push({ bidSuit: "S", bidSuitNumber: 0, checkpoints: [] })
		// What the rest of the page would supply; the page's own trick flow is stubbed out.
		var showToast = () => {}
		var checkKeyPlay = () => true
		var disableTrickButtons = () => {}
		var enableTrickButtons = () => {}
		var newContinuePlay = () => {}
		var moveCardToCentre = () => Promise.resolve()
		var calcCentrePositions = () => ({ left: 0, top: 0 })
		var defenderCardonTable = () => {}
		var changeEventListeners = () => {}
		var voidInSuit = (suitNumber, holder) => !Players[holder].Suits[suitNumber].length
		Player.prototype.computeLayoutMetrics = () => ({})
		Player.prototype.removeCardBack = () => {}
		Player.prototype.removeFaceUpCard = () => {}
	`)
})

const SUITS = "♠♥♦♣", RANKS = "23456789TJQKA"
const num = card => SUITS.indexOf(card[0]) * 13 + RANKS.indexOf(card.slice(1))
const name = n => SUITS[Math.floor(n / 13)] + RANKS[n % 13]

function hand(holder, cards) {
	for (const c of cards.split(" ")) run(`Players[${holder}].addCard(${num(c)})`)
}

// A finished trick: leader, then the four cards in the order played. Each card is given to its
// player and played through playCard.
async function played(leader, cards) {
	run(`Tricks.push(new Trick(${leader}))`)
	let seat = leader
	for (const c of cards.split(" ")) {
		run(`Players[${seat}].addCard(${num(c)})`)
		const before = run("Tricks[Tricks.length - 1].cardArray.length")
		await run(`playCard(${num(c)}, ${seat}, true)`)
		assert.equal(run("Tricks[Tricks.length - 1].cardArray.length"), before + 1, `could not play ${c}`)
		seat = (seat + 1) % 4
	}
}

// The card the defender on lead chooses, through dfplay - the page's own route to a defender's card.
function leadBy(holder) {
	run(`Tricks.push(new Trick(${holder}))`)
	const choice = run("dfplay()")
	assert.ok(run(`Players[${holder}].Suits.flat().includes(${choice})`), `chose ${choice}, which is not in the hand`)
	return name(choice)
}

test("returns partner's suit: West led hearts, East leads a heart", async () => {
	await played(WEST, "♥Q ♥2 ♥3 ♥A")                         // West leads ♥Q, South wins
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")                         // West wins the club...
	await played(WEST, "♦2 ♦3 ♦A ♦4")                          // ...leads a diamond, East wins
	hand(EAST, "♠9 ♥K ♥9 ♥5 ♦7")
	hand(NORTH, "♠4 ♥8 ♦8")
	assert.equal(leadBy(EAST), "♥5")
})

test("it is the first suit partner led, not the latest", async () => {
	await played(WEST, "♥Q ♥2 ♥3 ♥A")
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")
	await played(WEST, "♦2 ♦3 ♦A ♦4")                          // West's latest lead is a diamond
	hand(EAST, "♥K ♥5 ♦7 ♦5")
	hand(NORTH, "♥8 ♦8")
	assert.equal(leadBy(EAST), "♥5")
})

test("West returns East's suit just the same", async () => {
	await played(WEST, "♠2 ♠3 ♠5 ♠4")                          // East wins the opening lead
	await played(EAST, "♦K ♦2 ♦3 ♦4")                          // East leads diamonds; West wins a later trick
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")
	hand(WEST, "♥7 ♦9 ♦6 ♣8")
	hand(NORTH, "♥8 ♦8 ♣9")
	assert.equal(leadBy(WEST), "♦6")
})

test("a lead specified for the deal comes first", async () => {
	await played(WEST, "♥Q ♥2 ♥3 ♥A")
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")
	await played(WEST, "♦2 ♦3 ♦A ♦4")
	hand(EAST, "♥K ♥5 ♦7 ♣9")
	hand(NORTH, "♥8 ♦8 ♣T")
	run(`Players[${EAST}].leads = [${num("♣9")}]`)
	assert.equal(leadBy(EAST), "♣9")
	assert.equal(run(`Players[${EAST}].leads.length`), 0)   // the planned lead is used up
})

test("void in partner's suit: the usual choice applies", async () => {
	await played(WEST, "♥Q ♥2 ♥3 ♥A")
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")
	await played(WEST, "♦2 ♦3 ♦A ♦4")
	hand(EAST, "♠9 ♠6 ♦7 ♦5")                            // no hearts left
	hand(NORTH, "♥8 ♦8")                                  // dummy is void in spades
	assert.equal(leadBy(EAST), "♦5")                     // first suit dummy can follow
})

test("partner has not led: East continues East's own opening lead", async () => {
	await played(EAST, "♥Q ♥2 ♥3 ♥A")                          // East made the opening lead
	await played(NORTH, "♦2 ♦A ♦3 ♦4")                         // declarer's side's lead does not count
	hand(EAST, "♠9 ♥K ♥5 ♦7")
	hand(NORTH, "♠4 ♥8 ♦8")
	assert.equal(leadBy(EAST), "♥5")
})

test("West regains the lead and continues the opening lead suit", async () => {
	await played(WEST, "♥Q ♥2 ♥3 ♥A")                          // West's opening lead, South wins
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")                         // West wins; East has not led yet
	hand(WEST, "♠9 ♥J ♥6 ♦7")
	hand(NORTH, "♠4 ♥8 ♦8")
	assert.equal(leadBy(WEST), "♥6")                     // low card of the opening suit
})

test("partner's suit still comes before the opening lead suit", async () => {
	await played(WEST, "♠2 ♠3 ♠5 ♠4")                          // East wins the opening lead
	await played(EAST, "♦K ♦2 ♦3 ♦4")                          // East leads diamonds
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")                         // West wins
	hand(WEST, "♠9 ♠7 ♦9 ♦6")
	hand(NORTH, "♠8 ♦8")
	assert.equal(leadBy(WEST), "♦6")
})

test("void in partner's suit: the opening lead suit is continued", async () => {
	await played(WEST, "♥Q ♥2 ♥3 ♥A")
	await played(SOUTH, "♣2 ♣3 ♣A ♣4")                         // East wins
	await played(EAST, "♦K ♦2 ♦3 ♦A")                          // East switches to diamonds, South wins
	await played(SOUTH, "♣5 ♣6 ♣7 ♣K")                         // West wins
	hand(WEST, "♠9 ♥J ♥6")                               // no diamonds
	hand(NORTH, "♠4 ♥8")
	assert.equal(leadBy(WEST), "♥6")
})

test("void in the opening lead suit: the usual choice applies", async () => {
	await played(WEST, "♥Q ♥2 ♥3 ♥A")
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")
	hand(WEST, "♠9 ♦7")
	hand(NORTH, "♠4 ♦8")
	assert.equal(leadBy(WEST), "♠9")
})

test("a trick taken back no longer counts as partner's lead", async () => {
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")
	await played(WEST, "♥Q ♥2 ♥3 ♥A")
	assert.equal(run(`Players[${EAST}].partnerLeadSuit`), "H")
	run("Tricks.pop(); relogPartnerLeads()")              // what Back does: West's heart lead is undone
	assert.equal(run(`Players[${EAST}].partnerLeadSuit`), "")
	hand(EAST, "♠9 ♥K ♥5")
	hand(NORTH, "♠4 ♥8")
	assert.equal(leadBy(EAST), "♠9")
})

test("partner logs the suit the moment it is led, and keeps the first one", async () => {
	run(`Tricks.push(new Trick(${WEST})); Players[${WEST}].addCard(${num("♥Q")})`)
	await run(`playCard(${num("♥Q")}, ${WEST}, true)`)
	assert.equal(run(`Players[${EAST}].partnerLeadSuit`), "H")    // logged before the trick is finished
	assert.equal(run(`Players[${NORTH}].partnerLeadSuit`), "")    // only partner logs it
	assert.equal(run(`Players[${SOUTH}].partnerLeadSuit`), "")
	for (const [seat, c] of [[NORTH, "♥2"], [EAST, "♥3"], [SOUTH, "♥A"]]) {
		run(`Players[${seat}].addCard(${num(c)})`)
		await run(`playCard(${num(c)}, ${seat}, true)`)
	}
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")                   // South's lead is logged by North
	await played(WEST, "♦2 ♦3 ♦A ♦4")                    // West leads again: East keeps hearts
	assert.equal(run(`Players[${NORTH}].partnerLeadSuit`), "C")
	assert.equal(run(`Players[${EAST}].partnerLeadSuit`), "H")
})

test("Back rebuilds the logs from the tricks still played", async () => {
	await played(WEST, "♥Q ♥2 ♥3 ♥A")
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")
	await played(WEST, "♦2 ♦3 ♦A ♦4")
	run("Tricks.pop(); relogPartnerLeads()")
	assert.deepEqual(run("Players.map(p => p.partnerLeadSuit)"), ["", "", "C", "H"])
	run("Tricks.length = 1; relogPartnerLeads()")
	assert.deepEqual(run("Players.map(p => p.partnerLeadSuit)"), ["", "", "", "H"])
})

test("partner's suit is led even when it is trumps", async () => {
	await played(WEST, "♠Q ♠2 ♠3 ♠A")
	await played(SOUTH, "♣2 ♣A ♣3 ♣4")
	await played(WEST, "♦2 ♦3 ♦A ♦4")
	hand(EAST, "♠9 ♠6 ♥5 ♦7")
	hand(NORTH, "♠4 ♥8 ♦8")
	assert.equal(leadBy(EAST), "♠6")
})
