"""Phaladīpikā ch.8 vv.25-33 (Rāhu and Ketu in the houses) in HINDI, condensed from Pandit Gopesh
Kumar Ojha's artha (1946 ed., printed pp.198-203 = PDF pp.199-204, read from the page images
2026-12-16). Gendered words neutralised; Ojha's own asides ("हमारा अनुभव है") left out. See hi_passages.py."""
BY = 'ojha'
HI = {
    'Phaladipika reads a native with Rahu in the 1st bhava as short-lived, possessed of wealth and strength, and subject to ailments of the upper body (head, face).':
        'फलदीपिका के अनुसार लग्न में राहु हो तो जातक थोड़ी आयु वाला, धनी और बलवान होता है, किंतु उसके शरीर के ऊपर के हिस्से में कोई रोग होता है।',
    'Phaladipika reads a native with Rahu in the 2nd bhava as doubtful or insincere in speech, subject to ailments of the mouth or face, tender-hearted, gaining wealth through the ruler, quick to anger, and happy.':
        'फलदीपिका के अनुसार दूसरे भाव में राहु हो तो जातक छन्नोक्ति वाला, अर्थात् गुप्त या दो अर्थ की बात बोलने वाला, मुख रोग वाला, दयालु, शासन के धन से धनी, क्रोधी और सुखी होता है।',
    'Phaladipika reads a native with Rahu in the 3rd bhava as proud, at odds with siblings, strong-willed, long-lived and wealthy.':
        'फलदीपिका के अनुसार तीसरे भाव में राहु हो तो जातक मानी, भाइयों का विरोधी, दृढ़ बुद्धि वाला, दीर्घायु और धनी होता है।',
    'Phaladipika reads a native with Rahu in the 4th bhava as foolish, a cause of sorrow, having friends, short-lived, and happy at one time or another.':
        'फलदीपिका के अनुसार चौथे भाव में राहु हो तो जातक मूर्ख, दुःख देने वाला, किंतु मित्रों सहित होता है। ऐसा व्यक्ति अल्पायु होता है और कभी ही सुखी होता है।',
    'Phaladipika reads a native with Rahu in the 5th bhava as speaking through the nose, childless, hard-hearted, and subject to stomach pain.':
        'फलदीपिका के अनुसार पाँचवें भाव में राहु हो तो जातक नाक से बोलने वाला, संतानहीन, कठोर हृदय वाला और कुक्षि (पेट के नीचे के बगली भाग) में रोग वाला होता है।',
    'Phaladipika reads a native with Rahu in the 6th bhava as troubled by enemies or oppressed by malefic influences, subject to a rectal ailment, wealthy and long-lived.':
        'फलदीपिका के अनुसार छठे भाव में राहु हो तो जातक लक्ष्मीवान और दीर्घायु होता है, किंतु उसे गुदा रोग होता है। ऐसा व्यक्ति शत्रु द्वारा या क्रूर ग्रह द्वारा पीड़ित भी होता है।',
    'Phaladipika reads a native with Rahu in the 7th bhava as losing wealth through intrigues, suffering separation from the beloved and a loss of vigour, and becoming self-willed and foolish.':
        'फलदीपिका के अनुसार सातवें भाव में राहु हो तो जातक स्वतंत्र किंतु अल्पबुद्धि वाला होता है, प्रेम-संबंधों में धन नष्ट करता है, जीवनसाथी से बिछुड़ता है और अवीर्य (बल की कमी वाला) होता है।',
    'Phaladipika reads a native with Rahu in the 8th bhava as short-lived, given to impure acts, impaired in a limb, subject to wind-disease, and having few children.':
        'फलदीपिका के अनुसार आठवें भाव में राहु हो तो जातक विकल, वात रोग से पीड़ित, थोड़ी संतान वाला, अल्पायु और अशुद्ध कर्म करने वाला होता है।',
    'Phaladipika reads a native with Rahu in the 9th bhava as contrary in speech, the head of a clan, village or town, and given to unrighteous deeds.':
        'फलदीपिका के अनुसार नौवें भाव में राहु हो तो जातक प्रतिकूल वचन बोलने वाला और पुण्य कर्म न करने वाला होता है, किंतु किसी समुदाय, नगर या ग्राम का नेता होता है।',
    "Phaladipika reads a native with Rahu in the 10th bhava as famous and fearless, having few children, busy in others' affairs, and doing no good act.":
        'फलदीपिका के अनुसार दसवें भाव में राहु हो तो जातक थोड़ी संतान वाला, दूसरों के कार्य में निरत, सत्कर्महीन, निर्भय, किंतु विख्यात होता है।',
    'Phaladipika reads a native with Rahu in the 11th bhava as prosperous, not having many children, long-lived, and subject to an ear ailment.':
        'फलदीपिका के अनुसार ग्यारहवें भाव में राहु हो तो जातक लक्ष्मीवान और दीर्घायु होता है, किंतु संतान थोड़ी होती है और कान में कोई रोग होता है।',
    'Phaladipika reads a native with Rahu in the 12th bhava as intent on wrongdoing in secret, spending much, and subject to a water-borne ailment.':
        'फलदीपिका के अनुसार बारहवें भाव में राहु हो तो जातक किसी जल रोग से पीड़ित, बहुत अधिक व्यय करने वाला होता है और छिपकर पाप भी करता है।',
    'Phaladipika reads a native with Ketu in the 1st bhava as ungrateful, unhappy and tale-bearing, fallen from position and standing, of misshapen body, and keeping bad company.':
        'फलदीपिका के अनुसार लग्न में केतु हो तो जातक कृतघ्न, सुखहीन, चुगलखोर, असज्जनों के साथ रहने वाला, विकल देह (शरीर के किसी अंग में विकलता), स्थानच्युत तथा विवर्ण (जिसके शरीर का रंग अच्छा न हो) होता है।',
    "Phaladipika reads a native with Ketu in the 2nd bhava as without learning or riches, coarse in speech and sinister in look, and always eating at others' tables.":
        'फलदीपिका के अनुसार दूसरे भाव में केतु हो तो जातक विद्याहीन, धनहीन, निकृष्ट वचन बोलने वाला, कुदृष्टि वाला और दूसरों के यहाँ भोजन करने में निरत होता है।',
    'Phaladipika reads a native with Ketu in the 3rd bhava as given long life, strength, wealth and fame, living happily with a partner and eating well — and as losing a brother.':
        'फलदीपिका के अनुसार तीसरे भाव में केतु हो तो जातक दीर्घायु, बलवान, धनी और यशस्वी होता है, उसे जीवनसाथी का सुख और अन्न का सुख भी होता है, किंतु तीसरे भाव का केतु भाई को नष्ट करता है।',
    "Phaladipika reads a native with Ketu in the 4th bhava as losing lands, vehicles, mother and happiness, leaving the native country to live abroad on another's bounty.":
        'फलदीपिका के अनुसार चौथे भाव में केतु हो तो जातक दूसरे के घर में रहता है और उसकी अपनी भूमि, खेत, माता और सुख आदि नष्ट हो जाते हैं। उसे जन्मभूमि भी छोड़नी पड़ती है।',
    'Phaladipika reads a native with Ketu in the 5th bhava as suffering loss of children, stomach disease and trouble from spirits, and as becoming evil-minded and wicked.':
        'फलदीपिका के अनुसार पाँचवें भाव में केतु संतान का क्षय करता है और उदर रोग भी होता है। ऐसे लोग प्रायः खल प्रकृति और दुर्बुद्धि होते हैं और उन्हें पिशाच-बाधा भी होती है।',
    'Phaladipika reads a native with Ketu in the 6th bhava as very magnanimous and of the best qualities, attaining lasting fame, firmness and high authority, overcoming enemies and realising every wish.':
        'फलदीपिका के अनुसार छठे भाव में केतु हो तो जातक उदार, उत्तम गुण वाला, दृढ़, प्रसिद्ध, प्रभु (श्रेष्ठ पद पाने वाला) और अरिमर्दक (शत्रुओं को पराजित करने वाला) होता है। ऐसे व्यक्ति को प्रायः इष्ट सिद्धि होती है।',
    'Phaladipika reads a native with Ketu in the 7th bhava as suffering disrespect, seeking bad company, afflicted by a bowel ailment, and suffering loss of wife and of vital power.':
        'फलदीपिका के अनुसार सातवें भाव में केतु हो तो जातक का अपमान होता है, वह अनुचित संगति में रति करता है, जीवनसाथी से वियोग होता है, अंतड़ियों का रोग होता है और धातु (वीर्य) रोग भी होता है।',
    'Phaladipika reads a native with Ketu in the 8th bhava as short-lived, separated from dear friends, quarrelsome, injured by a weapon, and disappointed in every undertaking.':
        'फलदीपिका के अनुसार आठवें भाव में केतु हो तो इष्ट (प्रियजनों) का विरह होता है, जातक कलह करता है और स्वल्पायु होता है। उसे प्रायः शस्त्र से चोट लगती है और उसके सब उद्योगों में विरोध होता है।',
    'Phaladipika reads a native with Ketu in the 9th bhava as following a sinful course and doing unrighteous things, deprived of father, unlucky, poor, and slandering the good.':
        'फलदीपिका के अनुसार नौवें भाव में केतु हो तो जातक पाप प्रवृत्ति वाला, अशुभ कर्मा, पितृहीन, भाग्यहीन, दरिद्री और सज्जनों की निंदा करने वाला होता है।',
    'Phaladipika reads a native with Ketu in the 10th bhava as meeting obstacles to good acts, impure and engaged in vile acts — and as energetic, bold and widely renowned.':
        'फलदीपिका के अनुसार दसवें भाव में केतु हो तो सत्कर्म करने में अनेक विघ्न आते हैं और जातक दुष्ट कर्मा और अशुद्ध होता है, किंतु ऐसा व्यक्ति अत्यंत तेजस्वी और अपनी शूर वीरता के लिए प्रसिद्ध होता है।',
    'Phaladipika reads a native with Ketu in the 11th bhava as amassing money, having many good qualities, enjoying life well, commanding every means, and succeeding in obtaining all that is needed.':
        'फलदीपिका के अनुसार ग्यारहवें भाव में केतु हो तो जातक उत्तम द्रव्य वाला, द्रव्य संग्रह करने वाला, अनेक गुणों से युक्त और उत्तम भोगों वाला होता है। उसके पास बहुत से भोग्य पदार्थ रहते हैं और सब कार्यों में उसे सिद्धि मिलती है।',
    'Phaladipika reads a native with Ketu in the 12th bhava as doing wrong in secret, spending on unworthy things, destroying wealth, of forbidden conduct, and subject to eye ailments.':
        'फलदीपिका के अनुसार बारहवें भाव में केतु हो तो जातक गुप्त रूप से पाप करता है, दुष्ट कार्यों में धन व्यय करता है, अपना धन नष्ट करता है, सज्जनोचित मार्ग से विरुद्ध चलता है और उसे नेत्र रोग भी होता है।',
}
