class Player {
constructor(name,position){
		this.name = name;
		this.Position =position;
		this.canClick=false;
		this.Suits=[]
		this.Spades=[];
		this.Suits.push(this.Spades)
		this.Hearts = [];
		this.Suits.push(this.Hearts)
		this.Diamonds=[];
		this.Suits.push(this.Diamonds)
		this.Clubs= [];
		this.Suits.push(this.Clubs)
		this.fullHand=[];
		this.leads=[];
		this.discards=[];
		this.partnerLeadSuit="";
		this.myLeadSuit=""
		this.numberOfCards=13
		this.holderNumber
		this.findHolderNumber(name)
		this.autoList=[]
		this.fillAutoList(name)
				
}
findHolderNumber(name){
switch(this.name){
	case "South":
		this.holderNumber=0
		break;
	case "West":
		this.holderNumber=1
		break;
	case "North":
		this.holderNumber=2
		break;
	case "East":
		this.holderNumber=3
		break;
}
}


fillAutoList(name){
switch(name){
case "South":
	this.autoList=[29,32,23,25,0,12,10,50,49,42,1,6,3]
	break

case "North":
	this.autoList=[27,31,36,16,11,2,5,39,44,51,45,19,21]

	break
	case "East":
		this.autoList=[33,34,8,14,15,17,40,41,47,48,18,20,22]

	break;
	case "West":
			this.autoList=[38,37,26,13,4,7,9,43,46,28,30,24,35]
			break
	



}


}

clearHand(){
this.Spades.length=0
this.Hearts.length=0
this.Diamonds.length=0
this.Clubs.length=0
this.fullHand.length=0
this.leads.length=0
this.discards.length=0
this.partnerLeadSuit=""
this.myLeadSuit=""

}
DisplayBack(){
	console.log('gone into displayBack')
	if (this.name=='West')
	{flag=flag}
	let startLeft=40
	if (this.name=='East'){startLeft=window.innerWidth-150}


	let numberOfCards=this.numberOfCards
	let cdWidth =85 
	let spacing =20
	let backDisplayHeight= (25*numberOfCards)+60
	let windowHeight=window.innerHeight
	let tPosition=(windowHeight-backDisplayHeight)/2
	const imageContainer=document.getElementById("imageContainer")
	for (let i = 0; i < numberOfCards; i++) {
  	let image = new Image();
  	image.className = "cardBack";
	image.src = "C:/Users/sgcam/Projects/BWARepo/_Red_Back.jpg";
	image.setAttribute('data-side',this.name)
	image.alt = "playerCard";
	image.style.width="85px";
	image.style.height="120px";
	image.style.position="absolute"
	image.setAttribute('holderNumber', '1');

  // Set fixed horizontal position (aligned vertically)
  	image.style.left = startLeft + "px";

  	let topPos = tPosition //+ i * (100 + spacing); // 100 is height, adjust spacing as needed
  	image.style.top = topPos + "px";

	image.style.transform = "rotate(90deg)";
	image.style.transformOrigin = "center";
	tPosition+=spacing

  	if (imageContainer) {
    	imageContainer.appendChild(image);
  }
}
}

removeCardBack(holderNumber){

	let nowTp = Tricks[Tricks.length-1].toPlay;
	let backImages=[]
	switch(holderNumber){
		case 1:
			backImages = document.querySelectorAll('.cardBack[data-side="West"]');
			break
		case 3:
			backImages= document.querySelectorAll('.cardBack[data-side="East"]');
			break;
	}

if (backImages.length > 0) {
  // Step 2: Find the topmost image (smallest top position)
  let topmostImage = backImages[0];
  let minTop = parseFloat(backImages[0].style.top);

  for (let img of backImages) {
    const topPos = parseFloat(img.style.top);
    if (topPos < minTop) {
      minTop = topPos;
      topmostImage = img;
    }
  }
  topmostImage.remove()

}
}//end removeCardBack


	clearData(){
		this.name = "";
		this.Position ="";
		this.canClick=false;
		this.Suits.length = 0;
		this.Spades.length = 0;
		this.Hearts.length = 0;
		this.Hearts.length = 0;
		this.Diamonds.length = 0;
		this.Clubs.length = 0;
		this.fullHand.length = 0;
		this.leads.length = 0;
		this.discards.length = 0;
		this.partnerLeadSuit="";
	}
	


	addCard(cardNumber){
		
		
			var cardSuit = this.suitFromCardNumber(cardNumber);
			switch (cardSuit){
				case "S":
				this.Spades.push(cardNumber);
				this.Spades.sort(function(a,b){
		return (b-a)

					
				});
				
				break;
				case "H":
				this.Hearts.push(cardNumber);
				this.Hearts.sort(function(a,b){
		return (b-a)
				});
				break;
				case "D":				
				this.Diamonds.push(cardNumber);
				this.Diamonds.sort(function(a,b){
		return (b-a)
				});
				break;
				case "C":
				this.Clubs.push(cardNumber);
				this.Clubs.sort(function(a,b){
		return (b-a);
				});
				break;
			}
			this.suitsIntoHand();
		
	}
	removeCard(cardNumber,holderNumber){//start removeCard
		let hn = holderNumber
		if (flag==true)
			{
				flag=flag
			}
	
	
	
		var cd= new Card(cardNumber,0)
		var st = cd.suit;
	
		switch(st){//start switch
		case "S":
			var indexToRemove = this.Spades.indexOf(cardNumber);		
			this.Spades.splice(indexToRemove, 1);	
			break;
		case "H":
			var indexToRemove = this.Hearts.indexOf(cardNumber);		
			this.Hearts.splice(indexToRemove, 1);
			break; 
		case "D":
			var indexToRemove = this.Diamonds.indexOf(cardNumber);
			this.Diamonds.splice(indexToRemove, 1);
			break;
			case "C":
				var indexToRemove = this.Clubs.indexOf(cardNumber);
				this.Clubs.splice(indexToRemove, 1);
				
			}//end switch
			
		
	}//end removeCard

	


	
	suitFromCardNumber (cardNumber){
		var CN=new Card(cardNumber);		
		return CN.suit;
	}
	///***WEST DISPLAY***
	oldWestDisplay(metrics){///start westDisplay
	const { rect,  cardHeight, } = metrics;
	let totalCardsHeight = cardHeight * 4;
	const spacer = (rect.height - totalCardsHeight) / 4;
   let tpMargin = spacer / 2;
   const spaceAndCardHeight = spacer + cardHeight;

    const spadeTop    = tpMargin;
    const heartTop    = tpMargin + spaceAndCardHeight;
    const diamondTop  = tpMargin + spaceAndCardHeight * 2;
    const clubTop     = tpMargin + spaceAndCardHeight * 3;

	 this.renderSuit(this.Spades,   metrics, spadeTop,1);
    this.renderSuit(this.Hearts,   metrics, heartTop,1);
    this.renderSuit(this.Diamonds, metrics, diamondTop,1);
    this.renderSuit(this.Clubs,    metrics, clubTop,1);
	}

	
///****SOUTH DISPLAY***
	southDisplay(metrics,cardNumbers){

		flag=flag


		this.createHandCards(cardNumbers)
		this.arrangeHand(metrics)
}

	// North and South: one face-up card element per card, positioned by arrangeHand()
	createHandCards(cardNumbers){
		for (let cardNumber of cardNumbers){
			let card = new Card(cardNumber, this.holderNumber)
			const div = document.createElement("div");
			div.className = "card playerCard";
			div.setAttribute("data-rank", card.face)
			div.setAttribute("data-suit", card.suitSymbol)
			div.setAttribute("cardNumber", card.cardNumber);
			div.setAttribute("holderNumber", this.holderNumber);
			div.setAttribute("role", "button")
			div.setAttribute("aria-label", `${this.Position}: ${card.face === "T" ? "10" : card.face}${card.suitSymbol}`)
			div.style.position = "absolute";
			div.addEventListener("click", this.cardPlayEventListener);
			imageContainer.appendChild(div)
		}
	}

		





		
		
		
		
	///end southDisplayMetrics
		oldSouthDisplay(){	

		const rect =imageContainer.getBoundingClientRect();
		let topPosition = rect.height - 120 + "px";
	
	
		var pageWidth= window.innerWidth;
		var fanWidth= 85 + (25* (this.fullHand.length-1));
		const cLeftPosition=(pageWidth-fanWidth)/2;
		var leftPosition = cLeftPosition;
		for (var i = 0; i< this.fullHand.length; i++)
			{//start for loop
				var cardNumber = this.fullHand[i];
				var card= new Card(cardNumber);
				let Southimage = new Image();
				Southimage.id = card.name;
				Southimage.className="playerCard";
				Southimage.src=card.src;
				Southimage.alt=card.name;
				Southimage.setAttribute('cardNumber',card.cardNumber);
				Southimage.setAttribute('holderNumber','0');
				Southimage.style.width="85px";
				Southimage.style.height="120px";
				Southimage.style.borderRadius='5px';
				Southimage.style.position='absolute';
				Southimage.style.left = leftPosition+"px";
				Southimage.style.top = topPosition;
		
				Southimage.addEventListener("click",function()
						{ //start event listener function
						 
							let cn = Southimage.getAttribute('cardNumber');
							flag=flag
            	let hn = Southimage.getAttribute('holderNumber');
            playCard(cn,hn);		
						});//end event listener function							
				leftPosition +=25;
				imageContainer.appendChild(Southimage);
				}//end for loop 
		}//END southdISPLAY.
		
		///***EAST DISPLAY

	
	 westDisplay(metrics, cardNumbers) {

		this.createCardBacks(cardNumbers.length)
		this.arrangeHand(metrics)
}

	// East and West face down: one back per card, positioned by arrangeHand()
	createCardBacks(count){
		for (let i = 0; i < count; i++){
			const div = document.createElement("div");
			div.className = "card cardBack";
			div.setAttribute("data-side", this.Position);
			div.style.position = "absolute";
			imageContainer.appendChild(div);
		}
	}

 eastDisplayMobile(metrics, cardNumbers) {

		this.createCardBacks(cardNumbers.length)
		this.arrangeHand(metrics)
}

		oldEastDisplay(metrics) {
		const { rect, cardWidth, cardHeight, overlap, topMargin, bottomMargin } = metrics;
		let totalCardsHeight = cardHeight * 4
		const spacer = (rect.height-totalCardsHeight)/4
		let tpMargin = spacer/2
		const spaceAndCardHeight=spacer+cardHeight


		const spadeTop    = tpMargin;
		const heartTop    = tpMargin +spaceAndCardHeight
		const diamondTop= tpMargin + spaceAndCardHeight*2 
		const clubTop = tpMargin +spaceAndCardHeight*3


    this.renderSuit(this.Spades,   metrics,spadeTop,3);
    this.renderSuit(this.Hearts,   metrics,heartTop,3);
    this.renderSuit(this.Diamonds, metrics,diamondTop,3);
    this.renderSuit(this.Clubs,    metrics, clubTop,3);
}

		eastDisplay(metrics){///start eastDisplay The Real eastDisplay
	//Putting Down Spades
	const rect =metrics.rect;
	const cardWidth=metrics.cardWidth;
	const cardHeight=metrics.cardHeight;
	const overlap = metrics.overlap
	const topMargin=metrics.topMargin;
	const bottomMargin = metrics.bottomMargin
		
	
	///Layout Spades for East
	 let EleftPosition=rect.width*.03;
	let yspacer=cardHeight*0.6;
	let spadetopPosition = yspacer;

	
	this.Spades.sort(function(a, b) {
				return b - a;
				});
	
	for (var spadeCounter=0; spadeCounter<this.Spades.length; spadeCounter++){///start for loop
		var spadeCardNumber = this.Spades[spadeCounter];
		var spadeCard=new Card(spadeCardNumber);
		let ESimage = new Image();
		ESimage.className="playerCard";

		ESimage.id=spadeCard.name;
		ESimage.src=spadeCard.src;
		ESimage.alt=spadeCard.name;
		ESimage.setAttribute('cardNumber',spadeCard.cardNumber);
		ESimage.setAttribute('holderNumber','3');
		ESimage.style.width=cardWidth+"px";
		ESimage.style.height=cardHeight+"px";
		ESimage.style.position='absolute';
		ESimage.style.left =EleftPosition+"px";
		ESimage.style.top =spadetopPosition +"px";
		ESimage.addEventListener("click",function()
						{this.cardPlayEventListener()
						 
										
						});//end event listener function


		
		EleftPosition +=25;
		
	  imageContainer.appendChild(ESimage);
	}///end for loop
	///end putting down spades
	///putting down Hearts

 yspacer = cardHeight * 0.6;   // 60% of card height		
		eastLeftPosition=rect.width -250;
		this.Hearts.sort(function(a, b) {
					  return b - a;
				});
		for (var heartCounter=0; heartCounter<this.Hearts.length; heartCounter++){///start for loop
			var heartCardNumber = this.Hearts[heartCounter];
			var heartCard=new Card(heartCardNumber);
			let EHimage = new Image();
			EHimage.className="playerCard";

			EHimage.id = heartCard.name;
			EHimage.src=heartCard.src;
			EHimage.alt=heartCard.name;
			EHimage.setAttribute('cardNumber',heartCard.cardNumber);
			EHimage.setAttribute('holderNumber','3');
			EHimage.style.width="85px";
			EHimage.style.height="120px";
			EHimage.style.position='absolute';
			EHimage.style.left = eastLeftPosition+"px";
			EHimage.style.top =heartTopPosition +"px";
			eastLeftPosition +=25;
			EHimage.addEventListener("click",function()
						{ this.cardPlayEventListener()
						 
									
						});//end event listener function
			imageContainer.appendChild(EHimage);
		}///end for loop
		eastLeftPosition +25;	
	
	///End putting down hearts
	///Putting down Diamonds
	
	eastLeftPosition = rect.width -250;	
		var screenHeight = screen.height;
		 yspacer = cardHeight * 0.6;   // 60% of card height

		this.Diamonds.sort(function(a, b) {
					  return b - a;
		  });
		for (var diamondCounter=0; diamondCounter<this.Diamonds.length; diamondCounter++){///start for loop
			var diamondCardNumber = this.Diamonds[diamondCounter];
			var diamondCard=new Card(diamondCardNumber);
			let EDimage = new Image();
			EDimage.className="playerCard";

			EDimage.id=diamondCard.name;
			EDimage.src=diamondCard.src;
			EDimage.alt=diamondCard.name;
			EDimage.setAttribute('cardNumber',diamondCard.cardNumber);
			EDimage.setAttribute('holderNumber','3');
			EDimage.style.width="85px";
			EDimage.style.height="120px";
			EDimage.style.position='absolute';
			EDimage.style.left = eastLeftPosition+"px";
			EDimage.style.top =diamondTopPosition +"px";
			EDimage.addEventListener("click",function()
						{ this.cardPlayEventListener()
						 
							
						});//end event listener function
			eastLeftPosition += 25;
			imageContainer.appendChild(EDimage);
			
		}///end for loop
		///end putting down Diamonds
		
		///start putting down Clubs
		eastLeftPosition = rect.width -250;
		var screenHeight = screenheight;
		 yspacer = cardHeight * 0.6;   // 60% of card height
// 		var clubTopPosition = (yspacer*4)+300;
		this.Clubs.sort(function(a, b) {
					  return b - a;
		  });
		for (var clubCounter=0; clubCounter<this.Clubs.length; clubCounter++){///start for loop
			var clubCardNumber = this.Clubs[clubCounter];
			var clubCard=new Card(clubCardNumber);
			let ECimage = new Image();
			ECimage.className="playerCard";
			ECimage.id=clubCard.name;
			ECimage.src=clubCard.src;
			ECimage.alt=clubCard.name;
			ECimage.setAttribute('cardNumber',clubCard.cardNumber);
			ECimage.setAttribute('holderNumber','3');
			ECimage.style.width="85px";
			ECimage.style.height="120px";
			ECimage.style.position='absolute';
			ECimage.style.left = eastLeftPosition+"px";
			ECimage.style.top =clubTopPosition +"px";
			ECimage.addEventListener("click",function()
						{ this.cardPlayEventListener();		
						});//end event listener function	
						eastLeftPosition += 25;
			imageContainer.appendChild(ECimage);
			
		}///end for loop
		
		
		
		
		
	}///end eastDisplay


//start renderEastSuit
	renderEastSuit(cards, metrics, topPosition, holderNumber = 3) {
    const { rect, cardWidth, cardHeight } = metrics;

    // Start near the right edge
    let left = rect.width - cardWidth - rect.width * 0.03;

    // Move leftwards for each card
    const increment = cardWidth * 0.30;

    cards.sort((a, b) => b - a);
	

	if (cards.length >1){
	let first = cards[0]
	let last = cards[cards.length-1]

		if (first < last){
			cards.reverse()
		}
	}

	 const marginRight = rect.width * 0.03;
    const startLeft = rect.width - marginRight - (cardWidth * 3); 
	left =startLeft

    for (let num of cards) {
        const card = new Card(num);
        const img = new Image();

        img.className = "playerCard";
        img.id = card.name;
        img.src = card.src;
        img.alt = card.name;

        img.setAttribute("cardNumber", card.cardNumber);
        img.setAttribute("holderNumber", holderNumber);

        img.style.width = cardWidth + "px";
        img.style.height = cardHeight + "px";
        img.style.position = "absolute";

        img.style.left = left + "px";
        img.style.top = topPosition + "px";

        img.addEventListener("click", () => {
            playCard(card.cardNumber, holderNumber);
        });

        imageContainer.appendChild(img);

        // Move leftwards
        left += increment;
    }
}
renderSuit(cards, metrics, topPosition, holderNumber) {
    const { rect, cardWidth, cardHeight } = metrics;

    const increment = cardWidth * 0.30;

    // Sort high → low
    cards.sort((a, b) => b - a);

    // Fix ordering if needed
    if (cards.length > 1) {
        let first = cards[0];
        let last = cards[cards.length - 1];
        if (first < last) {
            cards.reverse();
        }
    }

    // Decide starting X based on holderNumber
    let left;

    if (holderNumber === 1) {
        // WEST: start near left edge
        left = rect.width * 0.03;
    } else if (holderNumber === 3) {
        // EAST: start near right edge
        const marginRight = rect.width * 0.03;
        left = rect.width - marginRight - (cardWidth * 3);
    }

    // Lay out the cards
    for (let num of cards) {
        const card = new Card(num);
        const img = new Image();

        img.className = "playerCard";
        img.id = card.name;
        img.src = card.src;
        img.alt = card.name;

        img.setAttribute("cardNumber", card.cardNumber);
        img.setAttribute("holderNumber", holderNumber);

        img.style.width = cardWidth + "px";
        img.style.height = cardHeight + "px";
        img.style.position = "absolute";

        img.style.left = left + "px";
        img.style.top = topPosition + "px";

        img.addEventListener("click", () => {
            playCard(card.cardNumber, holderNumber);
        });

        imageContainer.appendChild(img);

        // Both sides fan to the right
        left += increment;
    }
}



//render Eastsuit

	// Card sizes and positions for the whole table: see gameLayout() at the end of this file
	computeLayoutMetrics(imageContainer) {
		return gameLayout()
	}

	// Put this hand's cards where gameLayout() says, keeping the elements (and their click
	// handlers). North and South close up and spread out as cards are played.
	arrangeHand(m = gameLayout()){
		if (typeof document === "undefined"){ return }
		if (this.Position === "North" || this.Position === "South"){
			// a card on its way to the trick has both classes: leave it alone
			const cards = Array.from(document.querySelectorAll(
				`.playerCard[holderNumber="${this.holderNumber}"]:not(.tabledCard)`))
			const slots = handSlots(cards.length, m, this.Position === "South" ? "bottom" : "top")
			cards.forEach((div, i) => {
				div.style.width = m.cardWidth + "px"
				div.style.height = m.cardHeight + "px"
				div.style.left = slots[i].left + "px"
				div.style.top = slots[i].top + "px"
			})
			if (this.Position === "South"){
				// Back and Next sit just above South's cards (an empty hand: the bottom of its area)
				const southCardsTop = slots.length
					? Math.min(...slots.map(s => s.top)) : m.southTop + m.handHeight
				placeTrickControls(m, southCardsTop)
			}
			return
		}
		// East and West face up (Show All Hands): draw them again at the new size
		if (document.querySelector(`.sideCard[data-side="${this.Position}"]`)){
			document.querySelectorAll(`.sideCard[data-side="${this.Position}"]`).forEach(el => el.remove())
			this.faceUpSideDisplay(m)
			return
		}
		// East and West face down: a stack of backs down the side, centred on the trick
		const backs = Array.from(document.querySelectorAll(`.cardBack[data-side="${this.Position}"]`))
		const n = backs.length
		const step = n > 1 ? Math.min(m.backHeight * 0.25, (m.middleHeight - m.backHeight) / (n - 1)) : 0
		const left = this.Position === "West" ? m.gutter : m.W - m.gutter - m.backWidth
		const top = m.sideCentreY - (m.backHeight + step * (n - 1)) / 2
		backs.forEach((div, i) => {
			div.style.width = m.backWidth + "px"
			div.style.height = m.backHeight + "px"
			div.style.left = left + "px"
			div.style.right = ""
			div.style.top = top + i * step + "px"
		})
	}
	 

	
	
	displayHand(){//start display hand function
	const container = document.getElementById("imageContainer");
    const metrics = this.computeLayoutMetrics(container);


	
	switch(this.Position){ ///start switch code
		case "South":
			this.southDisplay(metrics,this.fullHand); 
			break;
		case "North":
			this.northDisplay(metrics,this.fullHand);
			break;
		case "East":
			if (showCards){
				this.faceUpSideDisplay(metrics)
			}
			else{
					this.eastDisplayMobile(metrics,this.fullHand);
			}

			break
		case "West":
			if (showCards){
				this.faceUpSideDisplay(metrics)
			}
			else{
			this.westDisplay(metrics,this.fullHand);
			}
			break
	}/// end switch statement

			
			
			

	
	/// end switch statement
	
	}//end displayhand

	// Show All Hands (PlayTest.js): East or West face up, one row per suit.
	// The cards cannot be clicked: Defence.js still plays for the defenders.
	faceUpSideDisplay(metrics, leaveOut = null){
		const m = metrics
		const rows = [this.Spades, this.Hearts, this.Diamonds, this.Clubs]
			.map(row => row.filter(cardNumber => cardNumber !== leaveOut)
				.sort((a, b) => b - a))     // high to low (Defence.js may re-sort the suits)
		const longest = Math.max(1, ...rows.map(row => row.length))
		// As big as the side column and the space between North and South allow. Rows may
		// overlap, but always leave each card's rank and suit showing.
		const room = Math.max(40, m.sideRoom - m.gutter)
		// beside the trick, above Back and Next (on a phone the columns reach the buttons' sides)
		const faceArea = m.trickAreaBottom - m.middleTop
		const cardWidth = Math.max(24, Math.min(m.cardWidth * 0.8,
			room / (1 + 0.3 * (longest - 1)),
			faceArea / (LAYOUT.ratio * (1 + 3 * 0.62))))
		const cardHeight = cardWidth * LAYOUT.ratio
		const step = longest > 1 ? Math.min(cardWidth * 0.45, (room - cardWidth) / (longest - 1)) : 0
		const rowStep = Math.min(cardHeight * 1.1, (faceArea - cardHeight) / 3)
		const blockWidth = cardWidth + step * (longest - 1)
		const left = this.Position === "West" ? m.gutter : m.W - m.gutter - blockWidth
		let top = m.centreY - (cardHeight + 3 * rowStep) / 2
		for (const row of rows){
			row.forEach((cardNumber, i) => {
				const card = new Card(cardNumber, this.holderNumber)
				const div = document.createElement("div")
				div.className = "card sideCard"
				div.setAttribute("data-rank", card.face)
				div.setAttribute("data-suit", card.suitSymbol)
				div.setAttribute("data-side", this.Position)
				div.setAttribute("cardNumber", card.cardNumber)
				div.style.width = cardWidth + "px"
				div.style.height = cardHeight + "px"
				div.style.left = left + i * step + "px"
				div.style.top = top + "px"
				imageContainer.appendChild(div)
			})
			top += rowStep
		}
	}

	// A defender's card has been played: draw the face-up hand again without it
	// (the card leaves this.Suits only after it reaches the table)
	removeFaceUpCard(cardNumber){
		const shown = document.querySelectorAll(`.sideCard[data-side="${this.Position}"]`)
		if (shown.length === 0){ return }
		shown.forEach(el => el.remove())
		this.faceUpSideDisplay(this.computeLayoutMetrics(imageContainer), Number(cardNumber))
	}
	///******NORTH DISPLAY******

	northDisplay(metrics,cardNumbers){


		this.createHandCards(cardNumbers)
		this.arrangeHand(metrics)
	}



	
	
	
	
	sortSuit(suitArray){
		suitArray.sort(function(a,b){
		return (b-a)
		});
	}
	
	suitsIntoHand(){//start suitsIntoHand
		this.sortSuit(this.Spades);
		this.sortSuit(this.Hearts);
		this.sortSuit(this.Diamonds);
		this.sortSuit(this.Clubs);
		this.fullHand.splice(0);
		this.fullHand.push(...this.Spades,...this.Hearts,...this.Diamonds,...this.Clubs);
	}//end suitsIntoHand
} //end Player

Player.prototype.cardPlayEventListener = function (e) {
	if (flag==true){
			flag=flag


	}
	// if (noClicking==true){
	// 	return
	// }
	
    const img = e.currentTarget;
    const cn = img.getAttribute("cardNumber");
    const hn = img.getAttribute("holderNumber");
       playCard(cn, hn);
};

// ---- Table layout -------------------------------------------------------------------------
// gameLayout() sizes and places everything on the table from the window size, so the cards are
// as large as the screen allows:
//   - the HUD bar across the top (contract, tricks, Back/Next: #gameHud in index.html);
//   - North's hand under it and South's hand at the bottom, as wide as the screen allows.
//     Each hand is always one row of up to 13 cards;
//   - East and West down the sides, and the trick in the middle.
// Every hand, the trick and the card backs read their sizes from here.
const LAYOUT = {
	ratio: 1.4,          // card height / width
	minCard: 40,         // px, card width limits
	maxCard: 140,
	step1: 0.33,         // each card shows at least this fraction of its width (rank and suit)
	stepMax: 0.5,        // ...and at most this, once cards have been played and there is room
	trickMax: 0.8,       // trick cards are at most this fraction of a hand card...
	trickBudget: 0.65,   // ...and the hands are sized to leave room for at least this
	controlsHeight: 44,  // px, the Back/Next buttons (.trickBtn min-height in smallCards.css)
	controlsDrop: 0.25,  // the buttons sit this fraction of a card height further below the trick
}

// Back and Next: centred on the table, halfway down the gap between the lowest card of the trick
// and the top of South's hand (southCardsTop: where South's cards actually start)
function placeTrickControls(m = gameLayout(), southCardsTop = m.southTop){
	const controls = typeof document !== "undefined" && document.getElementById("trickControls")
	if (!controls || !controls.style){ return }
	const h = m.controlsHeight
	// halfway, then lowered by controlsDrop (the layout widened the gap by as much, so the space
	// above South's hand is unchanged)
	let top = (m.trickBottom + southCardsTop + m.controlsDrop) / 2 - h / 2
	// never over the trick or the hand, even when the gap is tight
	top = Math.min(Math.max(top, m.trickBottom + 2), southCardsTop - h - 2)
	controls.style.top = top + "px"
}

function layoutClamp(value, lo, hi){
	return Math.max(lo, Math.min(hi, value))
}

// The bottom edge of an element on screen, or the fallback when it is missing or hidden
function layoutBottomOf(id, fallback){
	const el = typeof document !== "undefined" && document.getElementById(id)
	const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null
	return r && r.height > 0 && Number.isFinite(r.bottom) ? r.bottom : fallback
}

function gameLayout(){
	const hasDoc = typeof document !== "undefined"
	const container = hasDoc ? document.getElementById("imageContainer") : null
	const rect = container && container.getBoundingClientRect
		? container.getBoundingClientRect() : { width: 1000, height: 800, top: 0, left: 0 }
	const win = typeof window !== "undefined" ? window : {}
	const docEl = hasDoc ? document.documentElement : null
	// clientWidth leaves out a desktop scrollbar; innerHeight is the visible height on a phone
	const W = (docEl && docEl.clientWidth) || rect.width || win.innerWidth || 1000
	const H = win.innerHeight || rect.height || 800
	const R = LAYOUT.ratio

	const gutter = W < 600 ? 8 : 16
	const gap = layoutClamp(H * 0.015, 6, 16)
	const top = Math.max(layoutBottomOf("gameHud", 48), layoutBottomOf("playTestBar", 0)) + gap
	// the deal library name sits in the bottom-left corner: keep South's hand above it
	let bottom = gap
	const label = hasDoc && document.getElementById("libraryPathLabel")
	const lr = label && label.getBoundingClientRect ? label.getBoundingClientRect() : null
	if (lr && lr.height > 0 && lr.height < 60 && Number.isFinite(lr.top)){
		bottom = Math.max(bottom, H - lr.top + 4)
	}

	// Back and Next sit on the table between the trick and South's hand: keep a strip for them
	const controlsHeight = LAYOUT.controlsHeight
	const usableW = W - 2 * gutter
	const usableH = H - top - bottom - 2 * gap - (controlsHeight + gap)
	// Height needed, in card widths: two hands plus a trick (about 2.2 trick cards high)
	const trickNeed = 2.2 * LAYOUT.trickBudget * R
	const dropNeed = LAYOUT.controlsDrop * R       // the extra gap that lowers Back and Next
	// one row of 13 cards across the width, two hands and the trick down the height
	const cardWidth = layoutClamp(Math.min(usableW / (1 + 12 * LAYOUT.step1),
		usableH / (2 * R + trickNeed + dropNeed)), LAYOUT.minCard, LAYOUT.maxCard)
	const cardHeight = cardWidth * R
	const handHeight = cardHeight

	const northTop = top
	const southTop = H - bottom - handHeight            // top of South's hand
	const middleTop = northTop + handHeight + gap
	const middleBottom = Math.max(middleTop + cardHeight * 0.5, southTop - gap)
	const middleHeight = middleBottom - middleTop
	const centreX = W / 2
	// East and West hands are centred in the whole space between North and South...
	const sideCentreY = (middleTop + middleBottom) / 2
	// ...the trick in the part above the Back/Next strip
	const controlsDrop = cardHeight * LAYOUT.controlsDrop
	const trickAreaBottom = Math.max(middleTop + cardHeight * 0.3, middleBottom - controlsHeight - gap - controlsDrop)
	const centreY = (middleTop + trickAreaBottom) / 2

	// East and West: card backs down the sides, or (Show All Hands) the faces in a wider column
	const backWidth = layoutClamp(cardWidth * 0.55, 28, 80)
	const backHeight = backWidth * R
	const faceUp = typeof showCards !== "undefined" && showCards
	const sideRoom = faceUp ? W * 0.3 : backWidth + gutter
	const trickScale = layoutClamp(Math.min(LAYOUT.trickMax,
		(trickAreaBottom - middleTop) / (2.2 * cardHeight),
		(W - 2 * sideRoom - 2 * gutter) / (2.9 * cardWidth)), 0.35, LAYOUT.trickMax)
	// The lowest point of the trick: South's card, centred 0.55 of a trick card below the centre
	// (calcCentrePositions in Routines.js)
	const trickBottom = centreY + 1.05 * cardHeight * trickScale

	return {
		rect, W, H, gutter, gap, cardWidth, cardHeight, handHeight,
		northTop, southTop, middleTop, middleBottom, middleHeight, centreX, centreY, sideCentreY,
		backWidth, backHeight, sideRoom, trickScale, trickBottom, trickAreaBottom, controlsHeight, controlsDrop,
		// names older code still reads
		overlap: cardWidth * LAYOUT.step1, topMargin: top, bottomMargin: bottom,
		northOffset: northTop, southOffset: southTop,
	}
}

// Positions for a hand of `count` cards, in order: one row, centred. North's hand is at the top
// of the table, South's at the bottom. The cards spread out as the hand gets shorter.
function handSlots(count, m, anchor){
	const w = m.cardWidth
	const usable = m.W - 2 * m.gutter
	const top = anchor === "bottom" ? m.southTop : m.northTop
	const step = count > 1 ? Math.min(w * LAYOUT.stepMax, (usable - w) / (count - 1)) : 0
	const left = (m.W - (w + step * (count - 1))) / 2
	const slots = []
	for (let i = 0; i < count; i++){
		slots.push({ left: left + i * step, top: top })
	}
	return slots
}

// Lay out every hand again (after a trick is collected, or when the window changes size)
function arrangeAllHands(m = gameLayout()){
	if (typeof Players === "undefined"){ return }
	Players.forEach(player => player.arrangeHand(m))
}
