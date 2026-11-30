// const { resolve } = require("path")

if (true==false){newContinuePlay}
if (true==false){dfplay}
if (true==false){cardsInSuit}
if (true==false){playCard}
if (true==false){cardImageonTable}
if(true===false){moveCardToCentre}
if (true==false){suitFromCardNumber}
if (true===false){suitNumberFromCardNumber}
if (true==false){properFollow}
if (true==false){interesection}
if (true==false){noRevoke}
if (true ==false)[suitFromCardNumber]
if (true ==false){ImVoid}
if (true==false){shouldITrump}
if (true==false) showBackCard
if (true==false){scoopTrick}
if (true==false){nextCard}
if (true==false){collectTrick}
if (true==false){handOver}
if (true==false){trickOver}
if (true==false){pause(1)}
if (true==false){nextCard}
if (true===false){voidInSuit}
if (true===false){clearTabledCards}
if (true===false){computeLayoutMetrics}
if (true==false){nextDeal}
if (true==false){testRun}
if(true==false){clearTheBoard}
if(true==false){replayDeal}
if (true===false){resetDeal}
if (true==false){clearTheBoard}
if (true==false){nextCard}


function testRun(){
	const labels=["southAuto","westAuto","northAuto","eastAuto"]
for (let i = 0; i < tempAutos.length; i++) {
	let identifier =playerNames[i]+"auto"
    console.log(`"${labels[i]}": [${tempAutos[i].join(", ")}],`);}


}
function logNorthHand() {
    const northCards = document.querySelectorAll('.playerCard[holderNumber="2"]');

    const values = [];
    northCards.forEach(div => {
        values.push(div.getAttribute('cardNumber'));
    });

}
	


	function pointArrow(){
	return
	nowTp=Tricks[Tricks.length-1].toPlay
	const arrow =document.getElementById("arrow");
	arrow.classList.remove("north","south")

	switch (nowTp){

		case 0:
			arrow.classList.add("south");
			break
		case 2:
			arrow.classList.add("north")
			break
		

	}


	}

// Card sizes and positions for the whole table: gameLayout() in Player.js
function  computeLayoutMetrics() {
	return gameLayout()
}

// ---- Whose turn: the hand to play from, and which of its cards may be played ----------------
// North and South are played by clicking. When it is their turn every card that may be played
// is outlined and the rest are dimmed (they must follow suit when they can).
function markPlayableCards(holderNumber){
	clearPlayableMarks()
	const trick = Tricks[Tricks.length - 1]
	if (!trick || trick.cardArray.length >= 4){ return }
	const mustFollow = trick.cardArray.length > 0 && !voidInSuit(trick.leadSuitNumber, holderNumber)
	document.querySelectorAll(`.playerCard[holderNumber="${holderNumber}"]:not(.tabledCard)`).forEach(el => {
		const suit = Math.floor(Number(el.getAttribute("cardNumber")) / 13)
		const ok = !mustFollow || suit === Number(trick.leadSuitNumber)
		el.classList.add(ok ? "playable" : "not-playable")
	})
}

function clearPlayableMarks(){
	document.querySelectorAll(".playable, .not-playable").forEach(el => {
		el.classList.remove("playable")
		el.classList.remove("not-playable")
	})
}

function selectLead(player) {
  if (flag == true) {
    flag = flag;
  }
PN = Tricks[Tricks.length-1].toPlay
  let cn = 0;

  if (Players[PN].leads.length > 0) {
    cn = Players[PN].leads.shift();
  } else {
    cn = loopThroughSuitsForLead(player);
  }
  return cn;
}//end selectLead



function showAllCards()
{
}
function dfplay(){//start dfplay
	if (flag==true){
		flag=flag
	}
	let cn = 0
	let Suits=['S','H','D','C']

	let firstTrick=false
	let firstCardInTrick=false
	if (Tricks[Tricks.length-1].cardArray.length==0)
	{
		firstCardInTrick=true
	}
	let TL = Tricks.length-1
	if (TL==0){firstTrick=true}
	let position =Tricks[TL].cardArray.length
	let trumpSuit = Tricks[TL].trumpSuit
	let trumpAway=false
	let PN = Tricks[TL].toPlay
	let SN=Suits.indexOf(Tricks[TL].leadSuit)
	if (!firstCardInTrick)
		{
			iCanFollow=canIfollow()
			trumpAway=shouldITrump()


		}
	

	

	switch (position){
	case 0:
		cn=selectLead()
		break;
	default:

		if (iCanFollow)
			{
				cn=followSuit(PN)
			}
		else
		if (trumpAway){
			cn=playTrump()
		}
		else
		{cn=discard(PN)}
}
return cn

}




//  newContinuePlay()
	








function tabledCardsRemove(){
	    const cardsToRemove = document.querySelectorAll(".tabledCard");
		cardsToRemove.forEach((card) => {
      		card.remove();
   		 });

}


function nextCard(){
	if (flag==true){
		flag=flag
	}

let cn = 0
let hn=0;
var last = Tricks.length-1;
		var testNumber = Tricks[last].toPlay;
let nowTp = Tricks[Tricks.length-1].toPlay;
hn=nowTp


					

				switch (nowTp){
				case 0:
					if (!autoPlay){
						South.canclick=true
						North.canclick=false
						markPlayableCards(0)
						return
					}else {
						South.canclick=false;
						North.canclick=false
						cn=Players[0].autoList.shift()
						trkNum=Tricks.length
					}
					break

				case 1:
					if (!autoPlay){
						flag=flag
					cn=dfplay()
					}
					else {

					cn=Players[1].autoList.shift()
					}
		
					break
				case 2: 
				if (!autoPlay){
						South.canclick=false
						North.canclick=true
						markPlayableCards(2)
						return
				} else{
						trkNum=Tricks.length
						cn=Players[2].autoList.shift()
				}
						break
						
				
				case 3:
					if (!autoPlay){
						cn=dfplay()
					}
					else
						{
						cn=Players[3].autoList.shift()
						}
						break
				}
				// Delay before playing card
				safeSetTimeout(function(){
							playCard(cn,nowTp);
				},500);	
			}
			

				


				


					//end nextCard




function newContinuePlay(){
if (flag==true){
		flag=flag

	}	
if (!Array.isArray(Tricks)) {
        return;
    }

if (!Array.isArray(Tricks) || Tricks.length === 0) {
    westLeadBtnFunc();
}
if (Tricks.length === 0) {
        if (restoringTrick) {
           
            const trk = new Trick(1);
            Tricks.push(trk);
            restoringTrick = false;   
        } else {
            // Normal start of a hand
            westLeadBtnFunc();
            return;
        }
	}

	

//Variables
	let trickCount=Tricks.length
	let cardCount =Tricks[Tricks.length-1].cardArray.length
	if (cardCount==4 && !trickCollected){
		return
	}

if (flag){
	flag=flag
}
	if(trickCount>=13 && cardCount==4){
		if (handOverGuard===false){
			handOver()
			return
		}
	}
	if(cardCount==4){
		trickOver()
	}
	else
	{
		var last = Tricks.length-1;
		var testNumber = Tricks[last].toPlay;
		nextCard()
	}
	

}//end newContinuePlay

	
	function clearTheBoard(){
	const container = document.getElementById("imageContainer");

	document.querySelectorAll(".playerCard, .tabledCard").forEach(img => {
    img.replaceWith(img.cloneNode(true));
});
container.querySelectorAll(".collectedCard").forEach(img => {
    img.replaceWith(img.cloneNode(true)); // remove listeners
    img.remove();                         // remove from DOM
});

container.querySelectorAll(".trickDot").forEach(dot => {
    dot.replaceWith(dot.cloneNode(true));
});

	document.getElementById("nsTricks").classList.add("hidden");
	document.getElementById("ewTricks").classList.add("hidden");
	document.getElementById("scoreOverlay").classList.add("hidden")
	let containerLength =document.querySelectorAll("#imageContainer img").length
	
	}

	function nextDeal(){
		clearTheBoard()
	    showLibraryScreen()
	
}


	

	clearTheBoard()
	const container = document.getElementById("imageContainer");
	container.querySelectorAll("img").forEach(img => {
    img.replaceWith(img.cloneNode(true));  // removes all listeners
});


	document.querySelectorAll(".playerCard, .tabledCard").forEach(img => {
    img.replaceWith(img.cloneNode(true));
});


timeoutIDs.forEach(id => clearTimeout(id));
timeoutIDs = [];
rafIDs.forEach(id => cancelAnimationFrame(id));
	rafIDs=[]
 rafIDsLength=rafIDs.length
 timeoutIDsLength=timeoutIDs.length
rafIDsLength=rafIDs.length

	Scores.pop()
	Tricks.length=0
	Players.forEach(player=>player.clearHand())
	document.getElementById("contractLabel").textContent = "";
	void document.getElementById("imageContainer").offsetHeight
	 timeoutIDsLength=timeoutIDs.length
	 rafIDsLength=rafIDs.length




	


function safeSetTimeout(fn,ms){
	  const id = setTimeout(fn, ms);
    timeoutIDs.push(id);
    return id;
}
   function cardsInSuit(holderNumber, suit) {//Start cardsInSuit
  holderNumber = parseInt(holderNumber);
  const players = {
    0: South,
    1: West,
    2: North,
    3: East
  };

 

  const player = players[holderNumber];
  
  if (!player) {
    // Handle invalid holderNumber
    return 0;
  }

  switch (suit) {
    case 'S':
      return player.Spades.length;
    case 'H':
      return player.Hearts.length;
    case 'D':
      return player.Diamonds.length;
    case 'C':
      return player.Clubs.length;
    default:
      // Handle invalid suit
      return 0;
  }
}
//End cardsInSuit

//Start doNothing








function winnerOnTop(){
	let cn =Tricks[Tricks.length-1].winner

}


	
		

	 // end is it holderNumber's turn to play
/************************** */
//code to place the image of the card on the table. This is duplicate of code at 912
// function cardImageonTable(cardNumber,holderNumber){
// 	 let left=0
// 	 switch(holderNumber){
// 		case 3:
// 			left = window.innerWidth-40
// 			break;
// 		case 1:
// 			left = 40
// 			break;
// 	 }
// 	 let ttop=window.innerHeight/2
// 	let crd=new Card(cardNumber,holderNumber)
// 	let pimage = new Image();
// 		pimage.className="playerCard";
// 		pimage.id =crd.name;
// 		pimage.src=crd.src;
// 		pimage.alt="playerCard";
// 		pimage.setAttribute('cardNumber',crd.cardNumber);
// 		pimage.setAttribute('holderNumber',holderNumber);
// 		pimage.setAttribute('collect','collect')
// 		pimage.style.width="85px";
// 		pimage.style.height="120px";
// 		pimage.style.position='absolute';
// 		pimage.style.left = left+"px";
// 		pimage.style.top =ttop +"px";
// 		imageContainer.appendChild(pimage);
// }



// ************************************
// code to 'play' the card and move to the centre of the table




		// const players = {
		// 	0: South,
		// 	1: West,
		// 	2: North,
		// 	3: East
		// };

		
				
			
		
 
		
		

function removeCardFromHand(cardNumber,holderNumber){
	if (flag){
		flag=flag
	}
			Players[holderNumber].removeCard(cardNumber,holderNumber);
			Players[holderNumber].removeCardBack()

let arr = Players[holderNumber].leads
let x = cardNumber
const index = arr.indexOf(x)
if (index !==-1){
	arr.splice(index,1)
	console.log(arr)
}

}

		
		//end switch
	



		function addCardToTrick(cardNumber,holderNumber){

		console.log('In addCardToTrick with',cardNumber,holderNumber)
		var tricksLength = Tricks.length-1;
		var cd = new Card(cardNumber,holderNumber);		
		let testName=cd.name
		Tricks[tricksLength-1].addCard(cd);

		
		
		
		
	}
	
	function computeWestMetrics(){

	const rect = imageContainer.getBoundingClientRect();
	const cardWidth = Math.max(60,rect.width * .06 );
	const cardHeight = cardWidth * 1.4; // preserves aspect ratio
	const overlap = cardWidth * 0.3; // 30% overlap for fans
	const topMargin = cardHeight * 0.1;
	const bottomMargin = cardHeight * 0.1;
	const northOffset = cardHeight * 0.05
	const southOffset = cardHeight * 0.05
	
	return { rect, cardWidth, cardHeight, overlap, topMargin, bottomMargin, northOffset, southOffset };

	 }

	 function voidInSuit(suit,holderNumber){
	
		if (flag){
			flag=flag
		}
		let answer = false
	
		if (Players[holderNumber].Suits[suit].length==0)
		{answer=true}
		return answer

	 }
	

		
		

	async  function  playCard(cardNumber, holderNumber, forced = false) {//start playCard

		
		if (flag==true){
			flag=flag
		}
		
		let cd = new Card(cardNumber,holderNumber);

		
		if (noClicking==true)
		{return}

		holderNumber = +holderNumber;
		cardNumber= +cardNumber;
		// Nothing changes unless the play is valid: the trick decides (Trick.rejectPlay).
		// The lead suit is set by Trick.addCard once the card is accepted.
		if (!Tricks.length) {return}
		const refused = Tricks[Tricks.length-1].rejectPlay(cardNumber, holderNumber, Tricks)
		if (refused){
			if (!forced && !autoPlay && holderNumber%2==0){
				showToast(refused)
			} else {
				console.warn("playCard refused", cardNumber, holderNumber, refused)
			}
			return
		}
		if (!Players[holderNumber].Suits.flat().map(Number).includes(cardNumber)){
			return   // not a card this player holds
		}
		var last = Tricks.length-1;
		var testNumber = Tricks[last].toPlay;
		
		if (holderNumber != testNumber){// is it holderNumber's turn to play
			
			return;

	 }
	 if (Tricks[Tricks.length-1].cardArray.length !=0){
	var a = Tricks.length
	var trk =Tricks[Tricks.length-1]
	 var theLeadSuitNumber = Tricks[Tricks.length-1].leadSuitNumber;
	 var vIS=voidInSuit(theLeadSuitNumber,holderNumber)
	 var theSuit = cd.suitNumber;
	// if Player is not following suit
	 if (theSuit !=theLeadSuitNumber && !vIS){
		return
	 }
	 }
	 // Key decision points: a wrong card stays in the hand (see Coach.js)
	 if (!forced && !autoPlay && holderNumber%2==0){
		if (!checkKeyPlay(cardNumber,holderNumber)){
			return
		}
	 }
	 let crd=new Card(cardNumber,holderNumber)
	 if (!Tricks[Tricks.length-1].addCard(crd)){
		return
	 }
	 if (Tricks[Tricks.length-1].cardArray.length == 1){
		logLeadForPartner(holderNumber, crd.suit)   // partner notes the suit led
	 }
	 clearPlayableMarks()   // the card is played: no hand is waiting to be clicked
	 // No Back or Next while the card is moving: either one mid-move upsets the hands
	 disableTrickButtons()
	 // ...except that Next can be pressed while the card completing the trick moves in: the press
	 // is held and done once the card has landed, so a quick Next is never lost
	 const completesTrick = Tricks[Tricks.length-1].cardArray.length == 4
	 if (completesTrick){ holdNextWhileLanding() }

	const imageContainer=document.getElementById("imageContainer")
if (flag){
	flag=flag
}

	const metrics=Players[holderNumber].computeLayoutMetrics(imageContainer)
	const pos =calcCentrePositions(holderNumber)

	if (holderNumber%2==1){
		defenderCardonTable(metrics,cardNumber,holderNumber)
		// remove the card back as the face appears, before the move to the centre
		Players[holderNumber].removeCardBack(holderNumber)
		Players[holderNumber].removeFaceUpCard(cardNumber)   // when Show All Hands is on

	}
	else{


	}
	 South.canclick = false; 
		  North.canclick = false; 
		  noClicking = false; 

	await moveCardToCentre(pos, cardNumber,holderNumber)
	if (holderNumber==3){

	}
	
	removeCardFromHand(cardNumber,holderNumber)
	if (holderNumber==3){

	}

	changeEventListeners(cardNumber,holderNumber)


	
		
		tempAutos[holderNumber].push(cardNumber)
		// As before: available once the first trick is complete, and from then on
		if (Tricks[Tricks.length-1].cardArray.length==4 || Tricks.length > 1)
		{
					enableTrickButtons()



		}
		  newContinuePlay();
		  if (completesTrick){ releaseHeldNext() }   // Next pressed while the card was landing
	
	 
		 
	}//End playCard function

// Next while the last card of a trick is still moving to the table (playCard).
// The Back/Next bar is disabled during every card move; Next alone is made pressable for this
// move, and a press is only noted (nextHeld). Once the card has landed, releaseHeldNext collects
// the trick if Next was pressed, exactly as pressing Next afterwards would.
var trickLanding = false
var nextHeld = false

function holdNextWhileLanding(){
	trickLanding = true
	nextHeld = false
	const next = document.getElementById("nextTrickBtn")
	if (next && next.style){ next.style.pointerEvents = "auto" }
}

function releaseHeldNext(){
	trickLanding = false
	const next = document.getElementById("nextTrickBtn")
	if (next && next.style){ next.style.pointerEvents = "" }   // back to the bar's own setting
	if (nextHeld){
		nextHeld = false
		clearTabledCards()
	}
}

// The Next button (script.js)
function nextButtonPressed(){
	if (trickLanding){
		nextHeld = true
		return
	}
	clearTabledCards()
}
	






		
	
	 function properFollow(cardNumber,holderNumber){
	
		//If it is the first card in the trick, the issue not arise
		var last = Tricks.length-1;
		var testing = Tricks[last].cardArray.length;
		if (testing ==0){
			return true;
		}
	
		
		var theSuit = cd.suit;
	
		var theLeadSuit = Tricks[Tricks.length-1].leadSuit;
		
		if( theSuit ==theLeadSuit)
		{return true}
		if (doIHaveCardInSuit(theLeadSuit,holderNumber))
		
			
				var bb = this.doIHaveCardInSuit(theLeadSuit,holderNumber);

			//	if (this.doIHaveCardInSuit(theLeadSuit,holderNumber)==false ){
				//return true;}
				//else {return false;}

			}
			
		
function voidInLeadSuit(cardNumber, holderNumber) {
	if (flag==true){
		flag=flag
	}
	let leadSuit = Tricks[Tricks.length-1].leadSuit

 let suitInitials=["S","H","D","C"]
  const playerSuits={

    0: Players[PN].Suits.Spades,
    1: Players[PN].Suits.Hearts, 
    2: Players[PN].Suits.Diamonds,
    3: Players[PN].Suits.Clubs

 }
 let testSuit = 0;
let testSuitName = '';
let p =0


for (const suit in Players[PN].Suits) {
    const p = Players[PN].Suits[suit].length;
   
    if (p > testSuit)
        {
        testSuit = p;
        testSuitName = suit;
    }
  }
  
 SN=parseInt(testSuitName)

    let cardNumbers =Players[PN].Suits[SN]
    answer =Math.min(...cardNumbers)
    if (answer==0){
      answer =answer
    }
    return answer








    let theSuit = suitNumberFromCardNumber(cardNumber);


    let lengo = Players[holderNumber].Suits[theSuit].length

    if (lengo === 0) {
        return true;
    } else {
        return false;
    }
}

		 
		
	

	function suitNumberFromCardNumber(cardNumber){//start Function suitNumberFromCardNumber
		var suitNum = Math.floor(cardNumber/13);
		return suitNum;
	}//end function suitNumberFromCardNumber
	
	 function suitFromCardNumber(cardNumber){//start Function suitFromCardNumber
		
		var suets= ['S','H','D','C'];
	
		var suitNumber = Math.floor(cardNumber/13);
		
		 var theAnswer= suets[suitNumber];

		 return theAnswer;
		
	}//end function suitFromCardNumber

	
		// Example JavaScript code to clear all player's cards from the screen



// Example button click event to trigger the clearPlayerCards function

	

	 function interesection(){//start intersection function
		var TL = Tricks.length-1
		if (Tricks[TL].cardArray.length ==3){//All players have played
			
			switch (Tricks.length){//start switch
				case 13://deal has been played
				//score the hand. 
				break;
				default:
					var TL = Tricks.length - 1;
					var latestTrick = Tricks[TL];
					latestTrick.findWinner();
					var winna = latestTrick.winner;
					var trk = new Trick(winna); // Winner of last trick is HolderNumber
					Tricks.push(trk);//the trick is pushed on to the Tricks array. 
					break;
			}//end switch
		} //end if
		
		else{
			// newContinuePlay();			
			
			}



		}//end all players have played

	



	//end intersection function
function pauseWait(milliseconds){//pauseWait
	var start = new Date().getTime();
	var end = start+milliseconds; 
	while(new Date().getTime()<end)
	{
		//do nothing just wait
	}

}//endpauseWait

function isTrump(cardNumber){//start isTrump
	var TL = Deals.length-1;
	var trump = Deals[TL].bidSuit;
	var suit = this.suitFromCardNumber(cardNumber);
	if (suit==trump)
	{
		return true
	}
	else
	{
		return false
	}
}//end isTrump

async function  handOver(){  

	
	
	if (flag===true){
		flag=flag
	}
	// Run once per hand: newContinuePlay can call again during the pauses below,
	// which scored the last trick twice
	if (handOverGuard){ return }
	handOverGuard=true
	let winningPlayer=Tricks[Tricks.length-1].winningPlayer
      Scores[Scores.length-1].scoreTrick(winningPlayer)
      if (typeof postTrickScore === "function"){ postTrickScore() }   // the HUD trick counts (script.js)

	const theScore=Scores[Scores.length-1]
	const nstrics=Scores[Scores.length-1].north_southTricks
	const ewtrics=Scores[Scores.length-1].east_westTricks

	let delay = 10
   let counter=0
   

   let theMessage=Scores[Scores.length-1].scoreHand()

	
 
    
    await pause(2000)
    try {
          await scoopTrick()   
    }
    catch (err){
    }
    await pause(delay)
   
   await  showBackCard()
    // await pause(500)
    await sweepCard() 
    // nextTrick()


handOverGuard=true;
playTestHandOver()   // reports the hand to ConstructInstruct in play-test mode (PlayTest.js)
showModal('scoreOverlay')

}
 async function pause(ms){
	if (pauseGuard) return;
	pauseGuard=true

	await  new Promise(resolve => safeSetTimeout(resolve,ms));
	pauseGuard=false;
}
//start defenderCardonTable
function defenderCardonTable(metrics,cardNumber,holderNumber){
	

	 const { cardWidth, cardHeight } = metrics;

    const card = new Card(cardNumber, holderNumber);

    const div = document.createElement("div");
    div.className = "tabledCard card";

    div.setAttribute("data-rank", card.face);
    div.setAttribute("data-suit", card.suitSymbol);
    div.setAttribute("cardNumber", card.cardNumber);
    div.setAttribute("holderNumber", holderNumber);

    div.style.position = "absolute";
    div.style.width = cardWidth + "px";
    div.style.height = cardHeight + "px";

    // Defender starting positions
    let left, top;

    // from the defender's side of the table (gameLayout() in Player.js)
    if (holderNumber === 1) { 
        // West
        left = metrics.gutter;
    } 
		else if (holderNumber === 3) { 
        // East
        left = metrics.W - metrics.gutter - cardWidth;
    }
    top = metrics.centreY - cardHeight / 2;

    div.style.left = left + "px";
    div.style.top  = top  + "px";

    imageContainer.appendChild(div);
    // Make the browser take in this starting position now. Without it, the new card's first
    // computed style is already the centre position that moveCardToCentre sets, so its CSS
    // transition never starts and the card jumps straight to the table.
    void div.offsetWidth;


} // end defenderCardonTable

function cardImageonTable(metrics, cardNumber, holderNumber) {

    const { cardWidth, cardHeight } = metrics;

    const card = new Card(cardNumber, holderNumber);

    const div = document.createElement("div");
    div.className = "tabledCard card";

    div.setAttribute("data-rank", card.face);
    div.setAttribute("data-suit", card.suitSymbol);
    div.setAttribute("cardNumber", card.cardNumber);
    div.setAttribute("holderNumber", holderNumber);

    div.style.position = "absolute";
    div.style.width = cardWidth + "px";
    div.style.height = cardHeight + "px";

    // Start at the player's hand position
    const handCard = document.querySelector(
      ` .playerCard[cardNumber="${cardNumber}"][holderNumber="${holderNumber}"]`
    );

    if (handCard) {
        const rect = handCard.getBoundingClientRect();
        div.style.left = rect.left + "px";
        div.style.top = rect.top + "px";
    }

    imageContainer.appendChild(div);
}
		



// Called as: const pos = calcCentrePositions(holderNumber);
function calcCentrePositions(holderNumber) {
    const container = document.getElementById("imageContainer");
    if (!container) {
        return { left: 0, top: 0 };
    }

    // The trick sits in the middle of the table, between the four hands. A tabled card keeps
    // its hand size and is drawn at `scale` (moveCardToCentre), so place its centre.
    const m = gameLayout();
    const tw = m.cardWidth * m.trickScale;
    const th = m.cardHeight * m.trickScale;

    const centres = {
        2: { dx: 0,          dy: -th * 0.55 }, // North
        3: { dx:  tw * 0.95, dy: 0 },          // East
        0: { dx: 0,          dy:  th * 0.55 }, // South
        1: { dx: -tw * 0.95, dy: 0 }           // West
    };

    const o = centres[holderNumber] || { dx: 0, dy: 0 };

    return {
        left: m.centreX + o.dx - m.cardWidth / 2,
        top:  m.centreY + o.dy - m.cardHeight / 2,
        scale: m.trickScale
    };
}




function changeEventListeners(cardNumber, holderNumber) {

    // Only North/South have visible hand cards
    if (holderNumber % 2 === 1) return;   // West/East → skip entirely

    const card = document.querySelector(
        `.playerCard[cardNumber="${cardNumber}"][holderNumber="${holderNumber}"]`
    );

    if (!card) return;   // card already removed or not found

    card.classList.remove("playerCard");
    card.classList.add("tabledCard");

    card.addEventListener("dblclick", clearTabledCards);
    card.removeEventListener("click", Player.prototype.cardPlayEventListener);
}
function moveCardToCentre(pos, cardNumber, holderNumber) {
	if (flag===true){
		flag=flag
	}

    return new Promise(resolve => {

        // Find the card by its attributes, wherever it currently is
		
        const card = document.querySelector(
    `.playerCard[cardNumber="${cardNumber}"][holderNumber="${holderNumber}"],
     .tabledCard[cardNumber="${cardNumber}"][holderNumber="${holderNumber}"]`
);


        if (!card) {
            console.warn("moveCardToCentre: no card found for", cardNumber, holderNumber);
            resolve();
            return;
        }
		card.style.zIndex=zIndexCounter
		zIndexCounter ++

        function onEnd(e) {
            if (e.target !== card) return;
            card.removeEventListener("transitionend", onEnd);
            resolve();
        }

        card.addEventListener("transitionend", onEnd);

        // Safety timeout in case transitionend doesn't fire
        setTimeout(() => {
            card.removeEventListener("transitionend", onEnd);
            resolve();
        }, 1000);

        requestAnimationFrame(() => {
            // Optional: mark it as tabled for styling
            card.classList.add("tabledCard");

            card.style.left = pos.left + "px";
            card.style.top  = pos.top  + "px";	
            card.style.transform = `scale(${pos.scale || 0.75})`;


        });
    });

}


		

    

    


//end moveCardToCentre

	function clearTabledCards(){
		if (flag){
			flag=flag
		}
		let noc =Tricks[Tricks.length-1].cardArray.length
		if (noc!=4){
			return
		}
		imageContainer=document.getElementById("imageContainer")
		const metrics=computeLayoutMetrics(imageContainer)
		collectTrick(metrics)
	}
 function collectTrick(metrics){
		if (flag==true){
			flag=flag
		}
	 const { rect } = metrics;

	// towards the winners' corner, level with the trick
	const rightCorner = {
        left: metrics.W - metrics.gutter - metrics.cardWidth,
        top: metrics.centreY - metrics.cardHeight / 2
    };

    const leftCorner = {
        left: metrics.gutter,
        top: metrics.centreY - metrics.cardHeight / 2
    };


	const winningPlyr=Tricks[Tricks.length-1].winningPlayer
	winnerSide=winningPlyr % 2
	const target = (winnerSide === 0) ? rightCorner : leftCorner;
	const cards = document.querySelectorAll(".tabledCard");


	 cards.forEach(crd => {
        safeRAF(() => {
            crd.style.left = target.left + "px";
            crd.style.top  = target.top  + "px";
            crd.style.transform = "scale(0.5)";
			crd.src="_Red_back.jpg"
			crd.classList.remove("tabledCard");
			crd.classList.add("collectedCard");
        });
	})
	trickCollected=true
	safeSetTimeout(() => {
    document.querySelectorAll(".collectedCard").forEach(img => img.remove());
}, 100); // match your animation duration
	arrangeAllHands(metrics)   // close up the gaps the trick left in the hands (Player.js)
if (restoringTrick==false){
	newContinuePlay()
}

}

 



	
	
	

	

	

	


	


function removeCardFromHand(cardNumber,holderNumber){
		
		if (flag==true){
			flag=flag
		}
Players[holderNumber].removeCard(cardNumber,holderNumber);
// card back is now removed in playCard, before the move to the centre

let arr = Players[holderNumber].leads
let x = cardNumber
Players[holderNumber].leads = arr.filter(n=> n!==x)




	}



function addCardToTrick(cardNumber,holderNumber)
{
		let cd = new Card(cardNumber,holderNumber);	
		var tricksLength = Tricks.length-1;
		Tricks[tricksLength].addCard(cd);	
	}
	

