/**
 * Readings by Lagn, planet and house (owner, 2026-12-08). Read from a modern Hindi book of the Bhrigu tradition,
 * chart by chart, and written in OUR words, English and Hindi. Owner's rules: the book is not cited (it is a
 * modern rendering, not a classical text); fear is regulated, never removed: an illness becomes a caution for
 * health or accidents (`care: "health"`), a short life becomes a caution with the Mahamrityunjay mantra as the
 * traditional support (`care: "life"`). Nothing is sold. Generated from the reading notes; edit the notes, not this.
 * Mesh Lagn only so far (the pilot). Guru in the 8th, 9th and 10th are missing: that page is missing from the scan.
 */
// Lagn sign index (0 = Mesh) -> graha key -> house -> { en, hi, care? }
export const LAGNA_PHAL = {
  0: {
    "sun": {
      "1": {
        "en": "Bright, learned, brave and healthy, with strong self-respect and drive. Ambition, tact and patience come naturally, and there may be several children. Its look on the 7th house is weak, so married life can see friction, and earning a daily living takes steady effort.",
        "hi": "तेजस्वी, विद्वान, साहसी और स्वस्थ। स्वाभिमान और पराक्रम भरपूर। महत्वाकांक्षा, व्यवहार-कुशलता और धैर्य जैसे गुण मिलते हैं, और संतान अधिक हो सकती है। सातवें भाव पर इसकी दृष्टि कमज़ोर है, इसलिए दांपत्य में मनमुटाव हो सकता है और रोज़ की कमाई में मेहनत लगती है।"
      },
      "2": {
        "en": "Money can be tight at times. As lord of the 5th in an unfriendly sign, it can bring hurdles in studies and with children. Family disagreements over valuables or written agreements can come. Its full look on the 8th house gives a long life and a chance of hidden or sudden money.",
        "hi": "कभी-कभी धन की तंगी रहती है। पाँचवें भाव का स्वामी शत्रु राशि में है, इसलिए पढ़ाई और संतान के मामलों में अड़चनें आ सकती हैं, और परिवार में कीमती चीज़ों या लिखा-पढ़ी को लेकर विवाद उठ सकते हैं। आठवें भाव पर पूरी दृष्टि से लंबी आयु और गुप्त या अचानक धन का योग बनता है।"
      },
      "3": {
        "en": "Intelligence and courage grow. Its look on the 9th house makes a fortunate, religious, generous person who likes pilgrimage and good work and is devoted to God. Brothers and sisters bring happiness, and the speech is forceful.",
        "hi": "बुद्धि और पराक्रम बढ़ते हैं। नौवें भाव पर दृष्टि से व्यक्ति भाग्यशाली, धर्मात्मा, दानी, तीर्थ-प्रेमी, शुभ काम करने वाला और भगवान का भक्त होता है। भाई-बहनों का सुख मिलता है और वाणी ओजस्वी होती है।"
      },
      "4": {
        "en": "Comforts of land, home and vehicles, and happiness that comes through learning. Its look on the 10th house falls in an unfriendly sign. So there can be friction with the father and setbacks in government matters, though some respect always remains.",
        "hi": "भूमि, घर और वाहन जैसे अनेक सुख मिलते हैं। विद्या से सुख पाने वाला विद्वान। दसवें भाव पर दृष्टि शत्रु राशि में पड़ती है, इसलिए पिता से अनबन और सरकारी मामलों में असफलताएँ आ सकती हैं, फिर भी कुछ न कुछ सम्मान बना रहता है।"
      },
      "5": {
        "en": "Very learned, wise and well known, with much happiness from children. Its look on the 11th house falls in an unfriendly sign, so income meets hurdles and money needs extra effort. The speech can turn sharp and proud, which can draw criticism behind one's back.",
        "hi": "बड़ा विद्वान, बुद्धिमान, यशस्वी और संतान-सुख से भरपूर। ग्यारहवें भाव पर दृष्टि शत्रु राशि में पड़ती है, इसलिए आय में रुकावटें आती हैं और धन के लिए विशेष प्रयत्न करना पड़ता है। वाणी कड़वी और स्वभाव अहंकारी हो सकता है, जिससे लोग पीठ पीछे निंदा करते हैं।"
      },
      "6": {
        "en": "Keeps winning over opponents. As lord of the 5th, it puts some hurdles in studies, yet the person becomes very learned and sharp. Its look on the 12th house brings gains through connections far away, respect abroad, and high spending. Some worry about children remains. Opponents keep making trouble but end up losing.",
        "hi": "शत्रुओं पर लगातार विजय मिलती है। पाँचवें भाव का स्वामी होने से पढ़ाई में कुछ अड़चनें आती हैं, फिर भी व्यक्ति परम विद्वान और बुद्धिमान होता है। बारहवें भाव पर दृष्टि से बाहरी संबंधों से लाभ, विदेश में सम्मान और खर्च अधिक। संतान को लेकर कुछ चिंता बनी रहती है। शत्रु अड़चनें खड़ी करते हैं, पर हारते हैं।"
      },
      "7": {
        "en": "Ongoing difficulties in matters of one's own authority and of the spouse. Its look on the 1st house gives a tall, bright, self-respecting person, good at getting work done through tact and wit. As lord of the 5th, studies and children are the weaker side, and making a living takes effort.",
        "hi": "अपने अधिकार और जीवनसाथी के मामलों में लगातार कठिनाइयाँ। पहले भाव पर दृष्टि से लंबा, तेजस्वी और स्वाभिमानी व्यक्ति, जो युक्ति और बुद्धि से काम निकालने में कुशल होता है। पाँचवें भाव का स्वामी होने से पढ़ाई और संतान का पक्ष कमज़ोर रहता है, और जीविका में मेहनत लगती है।"
      },
      "8": {
        "en": "Gains in longevity, in inherited or old family assets, and in hidden money. But the 8th is a hard house, so studies and children are weaker and daily life has its difficulties. Its look on the 2nd house keeps some dissatisfaction about money and family. On the whole, life asks for steady effort.",
        "hi": "आयु, पुश्तैनी संपत्ति और गुप्त धन का लाभ होता है। पर आठवाँ भाव कठिन है, इसलिए पढ़ाई और संतान का पक्ष कमज़ोर रहता है और रोज़मर्रा में कठिनाइयाँ आती हैं। दूसरे भाव पर दृष्टि से धन और परिवार को लेकर कुछ असंतोष बना रहता है। कुल मिलाकर जीवन में लगातार मेहनत चाहिए।"
      },
      "9": {
        "en": "Fine learning, intellect and knowledge. Knows religion and the scriptures. Devoted, well known, fortunate, kind, generous and fond of pilgrimage, with fortune that keeps rising. Its look on the 3rd house adds courage, daring, abilities and the support of siblings. A very good position.",
        "hi": "श्रेष्ठ विद्या, बुद्धि और ज्ञान। धर्म और शास्त्रों का जानकार, ईश्वर-भक्त, यशस्वी, भाग्यवान, दयालु, दानी और तीर्थ-प्रेमी। भाग्य लगातार बढ़ता है। तीसरे भाव पर दृष्टि से पराक्रम, साहस, योग्यता और भाई-बहनों का साथ बढ़ता है। बहुत श्रेष्ठ स्थिति।"
      },
      "10": {
        "en": "Some shortfalls with the father, in business, government work and standing, but a good command of foreign or official languages. Its look on the 4th house gives excellent happiness from the mother, land and home. Success in government and business comes through one's own intellect.",
        "hi": "पिता, व्यवसाय, सरकारी नौकरी और प्रतिष्ठा में कुछ कमियाँ रहती हैं, पर विदेशी या राजकीय भाषा का अच्छा जानकार होता है। चौथे भाव पर दृष्टि से माता, भूमि और भवन का श्रेष्ठ सुख। अपनी बुद्धि से सरकारी और व्यापारिक क्षेत्रों में सफलता मिलती है।"
      },
      "11": {
        "en": "Income needs hard work, but the gains are large. A hard planet in the 11th is counted as strong. Its look on the 5th house, its own sign, brings special gains in learning, intellect and children. Can speak bluntly to get what is wanted, and gains by it.",
        "hi": "आय के लिए विशेष परिश्रम करना पड़ता है, पर लाभ भी बहुत होता है। ग्यारहवें भाव में पापग्रह शक्तिशाली माना जाता है। पाँचवें भाव (अपनी राशि) पर दृष्टि से विद्या, बुद्धि और संतान का विशेष लाभ। अपना काम निकालने के लिए कड़वा बोल सकता है और उसी से लाभ भी उठाता है।"
      },
      "12": {
        "en": "Good connections with places far away, but spending stays high, and managing expenses takes careful thought. Children and studies can see setbacks and worry. Its look on the 6th house brings victory over opponents, though the mind tends to worry.",
        "hi": "दूर के स्थानों से अच्छे संबंध, पर खर्च अधिक रहता है और उसे संभालने में बुद्धि लगानी पड़ती है। संतान और पढ़ाई के पक्ष में हानि और चिंता के योग। छठे भाव पर दृष्टि से शत्रुओं पर विजय, पर मन चिंताओं से घिरा रहता है।"
      }
    },
    "moon": {
      "1": {
        "en": "Peace of mind and a happy family life. Its look on the 7th house brings success with the spouse and in daily business. Married life is happy and physical health stays good.",
        "hi": "मानसिक और पारिवारिक सुख-शांति। सातवें भाव पर दृष्टि से जीवनसाथी और रोज़ के व्यवसाय में सफलता। दांपत्य-जीवन सुखी और शारीरिक स्वास्थ्य उत्तम रहता है।"
      },
      "2": {
        "en": "Exalted here: very wealthy and prosperous, with plenty of family happiness, though something is felt lacking on the mother's side. Its look on the 8th house is weak, so take good care of health and long-term wellbeing, and of inherited matters. The Mahamrityunjay mantra is the traditional support for this. Daily life can feel a little unsettled.",
        "hi": "यहाँ उच्च का है: बड़ा धनी और ऐश्वर्यशाली, परिवार का सुख भरपूर, पर माता के पक्ष में कुछ कमी अनुभव होती है। आठवें भाव पर दृष्टि कमज़ोर है, इसलिए स्वास्थ्य, लंबी आयु और पुश्तैनी मामलों का विशेष ध्यान रखें। ऐसे योग में महामृत्युंजय मंत्र का जाप परंपरागत सहारा माना जाता है। रोज़ का जीवन कुछ अशांत रह सकता है।",
        "care": "life"
      },
      "3": {
        "en": "Courage grows and brothers and sisters bring happiness. As lord of the 4th, it also gives land, a home and vehicles. Its look on the 9th house makes a religious, open-hearted, generous, learned, fortunate and well-known person. Many kinds of success come through life.",
        "hi": "पराक्रम बढ़ता है और भाई-बहनों का सुख मिलता है। चौथे भाव का स्वामी होने से भूमि, भवन और वाहन का सुख भी देता है। नौवें भाव पर दृष्टि से धर्मात्मा, उदार, दानी, विद्वान, भाग्यवान और यशस्वी। जीवन में अनेक प्रकार की सफलताएँ मिलती हैं।"
      },
      "4": {
        "en": "In its own sign: full happiness from the mother, land, home and property, and no shortage of enjoyment. Its look on the 10th house falls in an unfriendly sign. So there can be friction with the father and less honour in public and government matters. Comfortable in every way, but fame and recognition come slowly.",
        "hi": "अपनी राशि में: माता, भूमि, भवन और संपत्ति का पूरा सुख, और मनोरंजन के साधन लगातार मिलते हैं। दसवें भाव पर दृष्टि शत्रु राशि में पड़ती है, इसलिए पिता से अनबन और राज्य व सम्मान के क्षेत्र में कमी रहती है। हर तरह से संपन्न होते हुए भी यश और सम्मान धीरे आता है।"
      },
      "5": {
        "en": "Very learned and wise, and blessed with children. Its look on the 11th house falls in an unfriendly sign, so income meets hurdles, which are borne with patience and a calm nature. Steady, serious, calm, capable, learned and content. Happy with the mother and owns land, though business and gains need effort.",
        "hi": "बड़ा विद्वान, बुद्धिमान और संतानवान। ग्यारहवें भाव पर दृष्टि शत्रु राशि में है, इसलिए आय में कठिनाइयाँ आती हैं, जिन्हें वह धैर्य और शांत स्वभाव से सह लेता है। धीर, गंभीर, शांत, योग्य, विद्वान और संतोषी। माता से सुखी और भूमि का स्वामी, पर व्यवसाय और लाभ में मेहनत लगती है।"
      },
      "6": {
        "en": "Calm in dealing with opponents, and wins over troubles through patience and humility, though the home atmosphere can feel restless or lacking. Its look on the 12th house means spending on good causes and gains and happiness from places far away. Humble, patient and good-hearted, with some gaps in home life.",
        "hi": "शत्रुओं के मामले में शांति, और विपत्तियों पर धैर्य व विनम्रता से विजय। पर घर का वातावरण कुछ अशांत या अधूरा लग सकता है। बारहवें भाव पर दृष्टि से शुभ कामों में खर्च और दूर के स्थानों से लाभ व सुख। विनम्र, धैर्यवान और शुभ कर्म करने वाला, पर घरेलू जीवन में कुछ कमियाँ।"
      },
      "7": {
        "en": "Happiness from the spouse and the good things of life. Attractive, with comfort from land and property. Its look on the 1st house adds good looks, honour and enjoyment. Handsome, pleasure-loving, well known, and successful in business.",
        "hi": "जीवनसाथी और भोग-विलास का सुख। सुंदर, और भूमि-संपत्ति का सुख पाने वाला। पहले भाव पर दृष्टि से शारीरिक सौंदर्य, सम्मान और मनोरंजन। कुल मिलाकर सुंदर, विलासी, यशस्वी और व्यवसाय में सफल।"
      },
      "8": {
        "en": "Can bring losses on the side of the mother, land and fixed property, and less peace at home. Take good care of health and long-term wellbeing, and of inherited matters. The Mahamrityunjay mantra is the traditional support for this. Its look on the 2nd house, where it is exalted, keeps bringing chances of money, and the person keeps working hard for wealth and comfort.",
        "hi": "माता, भूमि और अचल संपत्ति के पक्ष में हानि, और घर की सुख-शांति में कमी हो सकती है। स्वास्थ्य, लंबी आयु और पुश्तैनी मामलों का विशेष ध्यान रखें। ऐसे योग में महामृत्युंजय मंत्र का जाप परंपरागत सहारा माना जाता है। दूसरे भाव पर उच्च दृष्टि से धन के योग लगातार बनते हैं, और व्यक्ति धन और सुख के लिए लगातार प्रयत्नशील रहता है।",
        "care": "life"
      },
      "9": {
        "en": "Drawn to religion, charity, good deeds and pilgrimage, with happiness from the mother, land and property. Its look on the 3rd house brings happiness from siblings and growing courage. Fortunate, well off, close to brothers and sisters, and religious in conduct.",
        "hi": "धर्म-कर्म, दान, पुण्य और तीर्थयात्रा की ओर अधिक झुकाव, और माता, भूमि व संपत्ति का सुख। तीसरे भाव पर दृष्टि से भाई-बहनों का सुख और पराक्रम में वृद्धि। सौभाग्यशाली, धन-संपत्ति वाला, भाई-बहनों से युक्त और धार्मिक आचरण वाला।"
      },
      "10": {
        "en": "Some friction with the father, yet honour from the government and success in business through hard work. Its look on the 4th house, its own sign, gives good happiness from the mother, land, home and property. Builds a home of one's own through effort.",
        "hi": "पिता से कुछ अनबन, फिर भी राज्य से सम्मान और परिश्रम से व्यवसाय में सफलता। चौथे भाव (अपनी राशि) पर दृष्टि से माता, भूमि, भवन और संपत्ति का अच्छा सुख। अपने परिश्रम से अपना मकान बनाता है।"
      },
      "11": {
        "en": "Raises income through strength of mind and lives happily, though income usually meets some hurdles. Its look on the 5th house makes a learned, wise person blessed with children, who rises through learning and intellect.",
        "hi": "मनोबल से अपनी आय बढ़ाता है और सुखी जीवन जीता है, पर आय के साधनों में सामान्यतः कुछ कठिनाइयाँ आती रहती हैं। पाँचवें भाव पर दृष्टि से विद्वान, बुद्धिमान और संतानवान। विद्या और बुद्धि से उन्नति करता है।"
      },
      "12": {
        "en": "Spends on good causes and on a fine way of living, with links to places far away. Its look on the 6th house brings calm victory over opponents and the skill to settle disputes with good sense. Happy, content, and wins over rivals with grace.",
        "hi": "शुभ कामों और शान-शौकत पर खर्च करने वाला, और दूर के स्थानों से संबंध रखने वाला। छठे भाव पर दृष्टि से शत्रुओं पर शांति से विजय, और बुद्धिमानी से झगड़े निपटाने में सफल। सुखी, संतुष्ट, और शालीनता से शत्रुओं पर विजय पाने वाला।"
      }
    },
    "mars": {
      "1": {
        "en": "In its own sign: a strong body, inner strength and courage. As lord of the 8th with a full look there, it asks for care with health from time to time. Yet it gives a long life. Its look on the 7th house can bring some losses in matters of the spouse and business.",
        "hi": "अपनी राशि में: पुष्ट शरीर, आत्मबल और साहस। आठवें भाव का स्वामी होकर उस पर पूरी दृष्टि रखता है, इसलिए समय-समय पर स्वास्थ्य का ध्यान रखें। फिर भी आयु लंबी देता है। सातवें भाव पर दृष्टि से जीवनसाथी और व्यवसाय के मामलों में कुछ हानि हो सकती है।",
        "care": "health"
      },
      "2": {
        "en": "Saving money is hard, and the body needs care. Its 4th look on the 5th house brings some hurdles in studies and with children. Its 7th look on the 8th house gives a long life and gains from inherited assets. Its 8th look on the 9th house puts obstacles in the way of rising fortune.",
        "hi": "धन-संचय में कमी रहती है, और शरीर का ध्यान रखना पड़ता है। चौथी दृष्टि से पाँचवें भाव पर: पढ़ाई और संतान के पक्ष में कुछ कठिनाइयाँ। सातवीं दृष्टि से आठवें भाव पर: लंबी आयु और पुश्तैनी संपत्ति का लाभ। आठवीं दृष्टि से नौवें भाव पर: भाग्य की उन्नति में रुकावटें।",
        "care": "health"
      },
      "3": {
        "en": "Brave and daring, but as lord of the 8th it lessens the happiness from siblings. Its 4th look on the 6th house makes one a winner over opponents, who works with courage. Its 7th look on the 9th house raises fortune. Its 8th look on the 10th house, an unfriendly sign, keeps bringing difficulties with the government, the father and business.",
        "hi": "पराक्रमी और साहसी, पर आठवें भाव का स्वामी होने से भाई-बहनों के सुख में कमी। चौथी दृष्टि से छठे भाव पर: शत्रुओं पर विजय, और हिम्मत से काम करने वाला। सातवीं दृष्टि से नौवें भाव पर: भाग्य की उन्नति। आठवीं दृष्टि से दसवें भाव (शत्रु राशि) पर: राज्य, पिता और व्यवसाय के क्षेत्र में कठिनाइयाँ।"
      },
      "4": {
        "en": "Weak in this sign, so happiness from the mother, land, home and comforts falls short. Its 4th look on the 7th house lessens happiness with the spouse. Its 7th look on the 10th house, where it is exalted, brings gains through the father and the government. Its 8th look on the 11th house means gains need a great deal of effort.",
        "hi": "यहाँ नीच का है, इसलिए माता, भूमि, भवन और सुख में कमी रहती है। चौथी दृष्टि से सातवें भाव पर: जीवनसाथी के सुख में कमी। सातवीं उच्च दृष्टि से दसवें भाव पर: पिता और राज्य से लाभ। आठवीं दृष्टि से ग्यारहवें भाव पर: लाभ के लिए बहुत परिश्रम करना पड़ता है।"
      },
      "5": {
        "en": "Some hurdles in studies, intellect and children. Its 4th look on the 8th house, its own sign, supports a long life and inherited assets. Its 7th look on the 11th house brings gains along with some difficulty. Its 8th look on the 12th house raises spending and ties one's livelihood to places far away.",
        "hi": "विद्या, बुद्धि और संतान के पक्ष में कठिनाइयाँ। चौथी दृष्टि से आठवें भाव (अपनी राशि) पर: आयु और पुश्तैनी संपत्ति का साथ। सातवीं दृष्टि से ग्यारहवें भाव पर: कुछ कठिनाइयों के साथ लाभ के योग। आठवीं दृष्टि से बारहवें भाव पर: खर्च अधिक, और जीविका का संबंध दूर के स्थानों से।"
      },
      "6": {
        "en": "Overcomes opponents. Daring and fearless. Its 4th look on the 10th house brings difficulties in rising in the world. Its 7th look on the 12th house means high spending and gains from places far away. Its 8th look on the 1st house, its own sign, keeps the body healthy and gives self-respect and a strong presence.",
        "hi": "शत्रुओं पर विजय। साहसी और निर्भय। चौथी दृष्टि से दसवें भाव पर: उन्नति में कठिनाइयाँ। सातवीं दृष्टि से बारहवें भाव पर: खर्च अधिक और दूर के स्थानों से लाभ। आठवीं दृष्टि से पहले भाव (अपनी राशि) पर: शरीर स्वस्थ, स्वाभिमानी और प्रबल प्रभाव वाला।"
      },
      "7": {
        "en": "Difficulties in matters of the spouse and business. Its 4th look on the 10th house, where it is exalted, brings means of progress and fame through the father and the government. Its 7th look on the 1st house, its own sign, makes the body healthy and the presence strong. Its 8th look on the 2nd house gives less success with money and family than the effort put in.",
        "hi": "जीवनसाथी और व्यवसाय के पक्ष में कठिनाइयाँ। चौथी उच्च दृष्टि से दसवें भाव पर: पिता और राज्य से उन्नति के साधन और यश। सातवीं दृष्टि से पहले भाव (अपनी राशि) पर: शरीर स्वस्थ और प्रभावशाली। आठवीं दृष्टि से दूसरे भाव पर: धन और परिवार की वृद्धि के लिए अधिक मेहनत पर भी कम सफलता।"
      },
      "8": {
        "en": "In its own sign: a long life and gains from inherited assets. As lord of the Lagn sitting in the 8th, it takes something from outward looks. Its 4th look on the 11th house brings income with some difficulty. Its 7th look on the 2nd house keeps some worry about money and family. Its 8th look on the 3rd house raises courage, but as lord of the 8th it lessens happiness from siblings.",
        "hi": "अपनी राशि में: लंबी आयु और पुश्तैनी संपत्ति का लाभ, पर लग्न का स्वामी आठवें भाव में होने से शारीरिक सौंदर्य में कुछ कमी। चौथी दृष्टि से ग्यारहवें भाव पर: कठिनाइयों के साथ आय में सफलता। सातवीं दृष्टि से दूसरे भाव पर: धन और परिवार की चिंता। आठवीं दृष्टि से तीसरे भाव पर: पराक्रम बढ़ता है, पर भाई-बहनों के सुख में कमी।"
      },
      "9": {
        "en": "Fortune rises, though as lord of the 8th it brings some difficulties along the way. Its 4th look on the 12th house means high spending and ties with places far away. Its 7th look on the 3rd house raises courage, but lessens happiness from siblings. Its 8th look on the 4th house, where it is weak, keeps happiness from the mother, land and home short.",
        "hi": "भाग्य की उन्नति होती है, पर आठवें भाव का स्वामी होने से कुछ कठिनाइयाँ भी आती हैं। चौथी दृष्टि से बारहवें भाव पर: खर्च अधिक और बाहरी स्थानों से संबंध। सातवीं दृष्टि से तीसरे भाव पर: पराक्रम में वृद्धि, पर भाई-बहनों के सुख में कमी। आठवीं नीच दृष्टि से चौथे भाव पर: माता, भूमि और भवन के सुख में कमी।"
      },
      "10": {
        "en": "Exalted here: some friction with the father, but real progress in business and government matters. Its 4th look on the 1st house, its own sign, strengthens one's presence. Its 7th look on the 4th house, where it is weak, lessens happiness from the mother, land and home. Its 8th look on the 5th house brings special success in learning, intellect and children.",
        "hi": "यहाँ उच्च का है: पिता से कुछ अनबन, पर व्यवसाय और राज्य के क्षेत्र में उन्नति। चौथी दृष्टि से पहले भाव (अपनी राशि) पर: शारीरिक प्रभाव में वृद्धि। सातवीं नीच दृष्टि से चौथे भाव पर: माता, भूमि और भवन के सुख में कमी। आठवीं दृष्टि से पाँचवें भाव पर: विद्या, बुद्धि और संतान में विशेष सफलता।"
      },
      "11": {
        "en": "Income keeps growing, though as lord of the 8th it brings some difficulties. Its 4th look on the 2nd house keeps some dissatisfaction about money and family. Its 7th look on the 5th house lessens things on the side of children and studies. Its 8th look on the 6th house gives influence over opponents, and makes one very daring.",
        "hi": "आय में लगातार वृद्धि, पर आठवें भाव का स्वामी होने से कुछ कठिनाइयाँ भी। चौथी दृष्टि से दूसरे भाव पर: धन और परिवार को लेकर असंतोष। सातवीं दृष्टि से पाँचवें भाव पर: संतान और विद्या के क्षेत्र में कमी। आठवीं दृष्टि से छठे भाव पर: शत्रुओं पर प्रभाव, और बड़ा साहसी।"
      },
      "12": {
        "en": "Travels to places far away and spends a great deal. Outward looks are less striking. Its 4th look on the 3rd house gives courage, but lessens happiness from siblings. Its 7th look on the 6th house makes one strong against opponents. Its 8th look on the 7th house lessens happiness with the spouse and brings difficulties in business.",
        "hi": "बाहरी स्थानों में घूमने वाला और बहुत खर्च करने वाला। शारीरिक सौंदर्य में कुछ कमी। चौथी दृष्टि से तीसरे भाव पर: पराक्रमी, पर भाई-बहनों के सुख में कमी। सातवीं दृष्टि से छठे भाव पर: शत्रुओं पर प्रबल। आठवीं दृष्टि से सातवें भाव पर: जीवनसाथी के सुख में कमी और व्यवसाय में कठिनाइयाँ।"
      }
    },
    "mercury": {
      "1": {
        "en": "Hard-working, but as lord of the 6th it asks for steady care with health. It also lessens happiness from siblings a little. Its look on the 7th house brings success in business through effort, while married happiness comes after some difficulties.",
        "hi": "पुरुषार्थी, पर छठे भाव का स्वामी होने से स्वास्थ्य का लगातार ध्यान रखें, और भाई-बहनों के सुख में भी कुछ कमी आती है। सातवें भाव पर दृष्टि से व्यवसाय में परिश्रम से सफलता, पर दांपत्य-सुख कुछ कठिनाइयों के बाद ही मिलता है।",
        "care": "health"
      },
      "2": {
        "en": "Money and effort both grow, but getting money also brings some difficulties and losses. As lord of the 3rd, it lessens happiness from siblings a little. Its look on the 8th house adds to longevity and brings gains from inherited assets.",
        "hi": "धन और पुरुषार्थ में वृद्धि होती है, पर धन-प्राप्ति में कठिनाइयाँ और हानि भी आती हैं। तीसरे भाव का स्वामी होने से भाई-बहनों के सुख में कुछ कमी। आठवें भाव पर दृष्टि से आयु में वृद्धि और पुश्तैनी संपत्ति से लाभ।"
      },
      "3": {
        "en": "In its own sign: very brave and bold. As lord of the 6th it brings victory over opponents, but lessens happiness from siblings. Its look on the 9th house raises fortune through one's own effort and draws one towards religion, with some gaps. Thoughtful, hard-working and brave.",
        "hi": "अपनी राशि में: बहुत पराक्रमी और हिम्मती। छठे भाव का स्वामी होने से शत्रुओं पर विजय दिलाता है, पर भाई-बहनों के सुख में कमी लाता है। नौवें भाव पर दृष्टि से अपने पराक्रम से भाग्य बढ़ता है और कुछ कमी के साथ धर्म की ओर झुकाव रहता है। विवेकी, परिश्रमी और पराक्रमी।"
      },
      "4": {
        "en": "Some gaps in happiness from the mother, land, home and comforts. Its look on the 10th house brings honour and success through the father and the government. Well known, and succeeds in each field after some trouble.",
        "hi": "माता, भूमि, भवन और सुख के पक्ष में कुछ कमियाँ। दसवें भाव पर दृष्टि से पिता और राज्य से सम्मान और सफलता। यशस्वी, और हर क्षेत्र में कुछ परेशानियों के बाद सफलता पाता है।"
      },
      "5": {
        "en": "Success in studies, intellect and children comes through special effort. Its look on the 11th house raises fortune and income through good sense. As lord of the 6th, it also brings success against opponents.",
        "hi": "विशेष परिश्रम से विद्या, बुद्धि और संतान के क्षेत्र में सफलता। ग्यारहवें भाव पर दृष्टि से बुद्धि-विवेक द्वारा भाग्य और आय की वृद्धि। छठे भाव का स्वामी होने से शत्रुओं के मामले में भी सफलता।"
      },
      "6": {
        "en": "In its own and exalted sign: strong influence over opponents, and does big things through effort. As lord of both the 3rd and the 6th, there can be some friction with siblings and an inner feeling that courage falls short. Its look on the 12th house, where it is weak, brings some losses in spending and in dealings far away.",
        "hi": "अपनी और उच्च राशि में: शत्रुओं पर बहुत प्रभाव, और पुरुषार्थ से बड़े काम कर दिखाने वाला। तीसरे और छठे भाव का स्वामी होने से भाई-बहनों से कुछ विरोध, और अपने पराक्रम को लेकर भीतर कुछ कमी का अनुभव। बारहवें भाव पर नीच दृष्टि से खर्च और बाहरी संबंधों में कुछ हानि।"
      },
      "7": {
        "en": "Success in business through effort, but as lord of the 6th it brings difficulties on the side of the spouse. Its look on the 1st house asks for steady care with health. Siblings keep giving support, and judgement stays sharp.",
        "hi": "पुरुषार्थ से व्यवसाय में सफलता, पर छठे भाव का स्वामी होने से जीवनसाथी के पक्ष में कठिनाइयाँ। पहले भाव पर दृष्टि से स्वास्थ्य का लगातार ध्यान रखें। भाई-बहनों से सहयोग मिलता रहता है और विवेक-बुद्धि प्रबल रहती है।",
        "care": "health"
      },
      "8": {
        "en": "Difficulties around courage and inherited matters, and a chance of harm from opponents, so stay careful. Take good care of health and long-term wellbeing. The Mahamrityunjay mantra is the traditional support for this. Its look on the 2nd house means money takes a lot of hard work. On the whole, life asks for steady effort.",
        "hi": "पराक्रम और पुश्तैनी मामलों में कठिनाइयाँ, और शत्रुओं से हानि की संभावना, इसलिए सावधान रहें। स्वास्थ्य और लंबी आयु का विशेष ध्यान रखें। ऐसे योग में महामृत्युंजय मंत्र का जाप परंपरागत सहारा माना जाता है। दूसरे भाव पर दृष्टि से धन कमाने में अधिक परिश्रम लगता है। कुल मिलाकर जीवन में लगातार मेहनत चाहिए।",
        "care": "life"
      },
      "9": {
        "en": "As lord of the 6th it brings difficulties on the side of fortune, yet fortune can grow through dealings with rivals. Its look on the 3rd house, its own sign, keeps courage high and brings gains through one's own judgement and through siblings. Progress comes, along with some troubles.",
        "hi": "छठे भाव का स्वामी होने से भाग्य के पक्ष में कठिनाइयाँ, फिर भी विरोधियों से संबंध के माध्यम से भाग्य बढ़ने में सफलता। तीसरे भाव (अपनी राशि) पर दृष्टि से पराक्रम बढ़ा रहता है और अपने विवेक व भाई-बहनों से लाभ। कुछ परेशानियों के साथ उन्नति होती है।"
      },
      "10": {
        "en": "Rises a great deal through courage and effort, though as lord of the 6th there can be some friction with the father. Honour from the government and success against opponents. Its look on the 4th house lessens happiness from the mother, land and home a little.",
        "hi": "पराक्रम और पुरुषार्थ से बहुत उन्नति, पर छठे भाव का स्वामी होने से पिता से कुछ अनबन। राज्य में सम्मान और शत्रुओं पर सफलता। चौथे भाव पर दृष्टि से माता, भूमि और भवन के सुख में कुछ कमी।"
      },
      "11": {
        "en": "Great success with income through hard work and good judgement, and gains through siblings, though as lord of the 6th it brings some difficulties. Its look on the 5th house brings success in studies, and happiness from children after some difficulties.",
        "hi": "परिश्रम और बुद्धि-विवेक से आय के क्षेत्र में बहुत सफलता, और भाई-बहनों से लाभ। पर छठे भाव का स्वामी होने से कुछ कठिनाइयाँ भी। पाँचवें भाव पर दृष्टि से विद्या में सफलता, और कुछ कठिनाइयों के साथ संतान का सुख।"
      },
      "12": {
        "en": "Difficulties with spending and with dealings far away, and a little less happiness from siblings. Its look on the 6th house, its own sign, where it is exalted, gives success against opponents through good judgement. It also gives a way of working through quiet strategy and patience.",
        "hi": "खर्च और बाहरी संबंधों में कठिनाइयाँ, और भाई-बहनों के सुख में कुछ कमी। छठे भाव (अपनी राशि) पर उच्च दृष्टि से अपने विवेक से शत्रुओं पर सफलता, और गुप्त युक्तियों व धैर्य से काम लेने वाला।"
      }
    },
    "jupiter": {
      "1": {
        "en": "Great fame, progress and standing, including from places far away. Its 5th look on the 5th house makes one learned, wise and blessed with children. Its 7th look on the 7th house falls in an unfriendly sign and brings difficulties with the spouse and in business. Its 9th look on the 9th house, its own sign, raises fortune and religious life.",
        "hi": "बहुत यश, उन्नति, और बाहरी स्थानों से भी प्रतिष्ठा। पाँचवीं दृष्टि से पाँचवें भाव पर: विद्वान, बुद्धिमान और संतानवान। सातवीं दृष्टि से सातवें भाव (शत्रु राशि) पर: जीवनसाथी और व्यवसाय में कठिनाइयाँ। नौवीं दृष्टि से नौवें भाव (अपनी राशि) पर: भाग्य और धर्म में वृद्धि।"
      },
      "2": {
        "en": "Wealth and fortune grow through contacts with places far away, though losses come at times. Its 5th look on the 6th house brings success against opponents through good sense. Its 7th look on the 8th house brings gains from inherited assets and in longevity. Its 9th look on the 10th house brings difficulties on the side of the father and the government.",
        "hi": "बाहरी स्थानों के संपर्क से धन और भाग्य बढ़ता है, पर कभी-कभी हानि भी होती है। पाँचवीं दृष्टि से छठे भाव पर: बुद्धिमानी से शत्रुओं पर सफलता। सातवीं दृष्टि से आठवें भाव पर: पुश्तैनी संपत्ति और आयु का लाभ। नौवीं दृष्टि से दसवें भाव पर: पिता और राज्य के पक्ष में कठिनाइयाँ।"
      },
      "3": {
        "en": "Courage, and happiness from siblings. Its 5th look on the 7th house brings difficulties with the spouse and in business. Its 7th look on the 9th house, its own sign, raises fortune and religious life. Its 9th look on the 11th house puts hurdles in the way of income.",
        "hi": "पराक्रम और भाई-बहनों का सुख। पाँचवीं दृष्टि से सातवें भाव पर: जीवनसाथी और व्यवसाय में कठिनाइयाँ। सातवीं दृष्टि से नौवें भाव (अपनी राशि) पर: भाग्य और धर्म की वृद्धि। नौवीं दृष्टि से ग्यारहवें भाव पर: आमदनी के मार्ग में कठिनाइयाँ।"
      },
      "4": {
        "en": "Plenty of happiness from the mother, land and home. Its 5th look on the 8th house brings gains in longevity and from inherited assets. Its 7th look on the 10th house, where it is weak, lessens happiness from the father and the government. Its 9th look on the 12th house, its own sign, brings good links far away and high spending. Well off, with property and a long life, and spends freely.",
        "hi": "माता, भूमि और भवन का भरपूर सुख। पाँचवीं दृष्टि से आठवें भाव पर: आयु और पुश्तैनी संपत्ति का लाभ। सातवीं नीच दृष्टि से दसवें भाव पर: पिता और राज्य के सुख में कमी। नौवीं दृष्टि से बारहवें भाव (अपनी राशि) पर: बाहरी स्थानों से अच्छे संबंध और खर्च अधिक। धनी, संपत्तिवान, दीर्घायु और खुलकर खर्च करने वाला।"
      },
      "5": {
        "en": "Learned, wise and blessed with children. Its 5th look on the 9th house, its own sign, keeps fortune growing. Its 7th look on the 11th house brings occasional difficulties with income. Its 9th look on the 1st house gives a good-looking, healthy body. Learned, wise, religious, with an attractive personality.",
        "hi": "विद्वान, बुद्धिमान और संतानवान। पाँचवीं दृष्टि से नौवें भाव (अपनी राशि) पर: भाग्य लगातार बढ़ता है। सातवीं दृष्टि से ग्यारहवें भाव पर: आमदनी में कभी-कभी कठिनाइयाँ। नौवीं दृष्टि से पहले भाव पर: शरीर सुंदर और स्वस्थ। विद्वान, बुद्धिमान, धर्मात्मा और आकर्षक व्यक्तित्व वाला।"
      },
      "6": {
        "en": "Success against opponents, and fortune rises with some hurdles. Its 5th look on the 10th house, where it is weak, brings shortfalls with the father and the government. Its 7th look on the 12th house, its own sign, means high spending and success through links far away. Its 9th look on the 2nd house brings disagreements in the family and difficulties in getting money.",
        "hi": "शत्रुओं पर सफलता, और कुछ रुकावटों के साथ भाग्य की उन्नति। पाँचवीं नीच दृष्टि से दसवें भाव पर: पिता और राज्य के संबंध में कमी। सातवीं दृष्टि से बारहवें भाव (अपनी राशि) पर: खर्च अधिक और बाहरी संबंधों से सफलता। नौवीं दृष्टि से दूसरे भाव पर: परिवार में मतभेद और धन-प्राप्ति में कठिनाइयाँ।"
      },
      "7": {
        "en": "Difficulties with the spouse and in business. Its 5th look on the 11th house puts hurdles in the way of income. Its 7th look on the 1st house gives a good-looking body and an impressive personality. Its 9th look on the 3rd house keeps things good with siblings and courage.",
        "hi": "जीवनसाथी और व्यवसाय के क्षेत्र में कठिनाइयाँ। पाँचवीं दृष्टि से ग्यारहवें भाव पर: आमदनी के मार्ग में रुकावटें। सातवीं दृष्टि से पहले भाव पर: शरीर सुंदर और व्यक्तित्व प्रभावशाली। नौवीं दृष्टि से तीसरे भाव पर: भाई-बहन और पराक्रम का पक्ष अच्छा।"
      },
      "11": {
        "en": "As lord of the 9th in an unfriendly sign, the rise of fortune falls a little short. Its 5th look on the 3rd house gives success with siblings and courage, though with some gaps since it also rules the 12th. Its 7th look on the 5th house supports learning, intellect and children. Its 9th look on the 7th house brings success with the spouse and in business after some difficulties.",
        "hi": "भाग्य का स्वामी शत्रु राशि में है, इसलिए भाग्य की उन्नति में कुछ कमी रहती है। पाँचवीं दृष्टि से तीसरे भाव पर: भाई-बहन और पराक्रम में सफलता, पर बारहवें भाव का स्वामी होने से कुछ कमी के साथ। सातवीं दृष्टि से पाँचवें भाव पर: विद्या, बुद्धि और संतान का सहयोग। नौवीं दृष्टि से सातवें भाव पर: जीवनसाथी और व्यवसाय में कुछ कठिनाइयों के साथ सफलता।"
      },
      "12": {
        "en": "In its own sign: spending stays high, with gains from places far away. Its 5th look on the 4th house brings happiness from the mother, land and home. Its 7th look on the 6th house brings success against opponents through good sense. Its 9th look on the 8th house brings success in longevity and inherited matters. Succeeds in every field, after some difficulties.",
        "hi": "अपनी राशि में: खर्च अधिक, और बाहरी स्थानों से लाभ। पाँचवीं दृष्टि से चौथे भाव पर: माता, भूमि और भवन का सुख। सातवीं दृष्टि से छठे भाव पर: अपनी समझदारी से शत्रुओं पर सफलता। नौवीं दृष्टि से आठवें भाव पर: आयु और पुश्तैनी मामलों में सफलता। हर क्षेत्र में कुछ कठिनाइयों के साथ सफलता।"
      }
    },
    "venus": {
      "1": {
        "en": "Good-looking, respected, strong and clever. Its look on the 7th house, its own sign, brings success with the spouse and in business. As lord of the 2nd, it also brings some difficulties in business and family matters.",
        "hi": "सुंदर शरीर वाला, सम्मानित, बलिष्ठ और चतुर। सातवें भाव (अपनी राशि) पर दृष्टि से जीवनसाथी और व्यवसाय में सफलता, पर दूसरे भाव का स्वामी होने से व्यवसाय और परिवार के पक्ष में कुछ कठिनाइयाँ।"
      },
      "2": {
        "en": "In its own sign: well off, with a good family, and fortunate. As lord of both the 2nd and the 7th, it also brings difficulties with the spouse and in business. Its look on the 8th house brings, through one's own ability, gains in longevity and from inherited assets. In short, wealthy and prosperous.",
        "hi": "अपनी राशि में: धनी, कुटुंबवान और सौभाग्यशाली। दूसरे और सातवें भाव का स्वामी होने से जीवनसाथी और व्यवसाय में कठिनाइयाँ भी आती हैं। आठवें भाव पर दृष्टि से अपनी योग्यता से आयु और पुश्तैनी संपत्ति का लाभ। संक्षेप में, धनी और ऐश्वर्यशाली।"
      },
      "3": {
        "en": "Courage, cleverness and daring grow, along with siblings. As lord of the 7th, it brings some difficulties with the spouse and in business. Its look on the 9th house makes one fortunate and religious. In short: fortunate, religious, brave, well off, and happy.",
        "hi": "पराक्रम, चतुराई, साहस और भाई-बहनों की वृद्धि। सातवें भाव का स्वामी होने से जीवनसाथी और व्यवसाय में कुछ कठिनाइयाँ। नौवें भाव पर दृष्टि से भाग्यवान और धर्मात्मा। संक्षेप में: भाग्यशाली, धार्मिक, पराक्रमी, धनी और सुखी।"
      },
      "4": {
        "en": "Less happiness from the mother, land and home, but as lord of the 2nd placed in an angle it brings happiness through money and family. Happiness with the spouse and in business falls a little short. Its look on the 10th house brings success with the government and the father, and progress in business.",
        "hi": "माता, भूमि और भवन के सुख में कमी, पर दूसरे भाव का स्वामी केंद्र में होने से धन और कुटुंब का सुख मिलता है। जीवनसाथी और व्यवसाय के सुख में कुछ कमी। दसवें भाव पर दृष्टि से राज्य और पिता के क्षेत्र में सफलता, और व्यवसाय में उन्नति।"
      },
      "5": {
        "en": "Success with children and studies, along with some difficulties. Its look on the 11th house keeps income good. In short: learned, blessed with children, happy, well off and fortunate.",
        "hi": "संतान और विद्या के क्षेत्र में कुछ कठिनाइयों के साथ सफलता। ग्यारहवें भाव पर दृष्टि से आमदनी अच्छी बनी रहती है। संक्षेप में: विद्वान, संतानवान, सुखी, धनवान और भाग्यशाली।"
      },
      "6": {
        "en": "Weak in this sign: deals with opponents through quiet cleverness, and meets difficulties. Its look on the 12th house means high spending, though dealings far away succeed. Troubles come in each area of life, and success needs a lot of intelligence and strength.",
        "hi": "यहाँ नीच का है: शत्रुओं से गुप्त चतुराई से काम लेता है, और कठिनाइयों का सामना करता है। बारहवें भाव पर दृष्टि से खर्च अधिक, पर बाहरी स्थानों के संबंध में सफलता। जीवन के हर क्षेत्र में परेशानियाँ, और सफलता के लिए बुद्धि-बल का अधिक प्रयोग करना पड़ता है।"
      },
      "7": {
        "en": "In its own sign in an angle: special success with the spouse and in business. Its look on the 1st house gives a good-looking, capable, sturdy and respected person. In short: happy, respected and clever, with full happiness from the spouse, money and family.",
        "hi": "केंद्र में अपनी राशि में: जीवनसाथी और व्यवसाय के पक्ष में विशेष सफलता। पहले भाव पर दृष्टि से सुंदर, कार्यकुशल, पुष्ट शरीर वाला और प्रतिष्ठित। संक्षेप में: सुखी, प्रतिष्ठित, होशियार, और जीवनसाथी, धन व कुटुंब के सुख से भरा-पूरा।"
      },
      "8": {
        "en": "Great difficulties in matters of money, family, spouse and business, but strength comes through longevity and inherited assets. Its look on the 2nd house, its own sign, means money and family grow through hard work, and standing is gained through cleverness.",
        "hi": "धन, कुटुंब, जीवनसाथी और व्यवसाय के क्षेत्र में बहुत कठिनाइयाँ, पर आयु और पुश्तैनी संपत्ति की शक्ति का लाभ। दूसरे भाव (अपनी राशि) पर दृष्टि से कठिन परिश्रम से धन और कुटुंब की वृद्धि, और चतुराई से प्रतिष्ठा।"
      },
      "9": {
        "en": "Fortunate and clever, with good happiness from the spouse and family. Its look on the 3rd house raises courage and brings good happiness from siblings. In short: happy, well off, fortunate, religious and brave, close to brothers and sisters.",
        "hi": "भाग्यवान और चतुर, और जीवनसाथी व कुटुंब का अच्छा सुख। तीसरे भाव पर दृष्टि से पराक्रम में वृद्धि और भाई-बहनों का अच्छा सुख। संक्षेप में: सुखी, धनी, भाग्यवान, धर्मात्मा, पराक्रमी और भाई-बहनों के सुख से युक्त।"
      },
      "10": {
        "en": "Happiness from the father and from the government. Its look on the 4th house brings happiness from the mother, land and home. In short: well off, happy, honoured by the government, with happiness from mother, father and spouse. Well known and very clever.",
        "hi": "पिता और राज्य के क्षेत्र से सुख। चौथे भाव पर दृष्टि से माता, भूमि और भवन का सुख। संक्षेप में: धनी, सुखी, राज्य से सम्मानित, माता-पिता और जीवनसाथी का सुख पाने वाला, यशस्वी और बहुत चतुर।"
      },
      "11": {
        "en": "Earns very well through cleverness and is well off, with happiness and gains through the spouse and business. Its look on the 5th house brings success in learning, intellect and children through great skill. In short: well off, happy, clever, and looks after its own interests.",
        "hi": "अपनी चतुराई से खूब लाभ कमाता है और धनी होता है। जीवनसाथी और व्यवसाय से सुख व लाभ। पाँचवें भाव पर दृष्टि से विद्या, बुद्धि और संतान में बड़ी चतुराई से सफलता। संक्षेप में: धनी, सुखी, चतुर और अपने हित का ध्यान रखने वाला।"
      },
      "12": {
        "en": "Exalted here: earns money and fame through links far away with great cleverness, and spends a great deal. Its look on the 6th house, where it is weak, means dealing with opponents through tactics and sometimes suffering losses from them. In short, an ordinary life with its share of struggle.",
        "hi": "यहाँ उच्च का है: बाहरी संबंधों से बड़ी चतुराई से धन और यश पाता है, और बहुत खर्चीला होता है। छठे भाव पर नीच दृष्टि से शत्रुओं के साथ युक्तियों से काम निकालता है और उनसे कुछ हानि भी उठाता है। संक्षेप में, संघर्ष के साथ सामान्य जीवन।"
      }
    },
    "saturn": {
      "1": {
        "en": "Outward looks, respect and standing fall a little short, and government matters bring difficulties. Its 3rd look on the 3rd house raises courage and siblings. Its 7th look on the 7th house brings success with the spouse and in business. Its 10th look on the 10th house, its own sign, raises standing in government and business.",
        "hi": "शारीरिक सौंदर्य, मान और प्रतिष्ठा में कुछ कमी, और राज्य के क्षेत्र में कठिनाइयाँ। तीसरी दृष्टि से तीसरे भाव पर: पराक्रम और भाई-बहनों की वृद्धि। सातवीं दृष्टि से सातवें भाव पर: जीवनसाथी और व्यवसाय में सफलता। दसवीं दृष्टि से दसवें भाव (अपनी राशि) पर: राज्य और व्यवसाय में प्रतिष्ठा की वृद्धि।"
      },
      "2": {
        "en": "Well off, with a good family. Its 3rd look on the 4th house lessens happiness from the mother, land and home a little. Its 7th look on the 8th house brings gains in longevity and inherited assets, yet some restlessness. Its 10th look on the 11th house, its own sign, makes gains grow. In short, wealthy and prosperous.",
        "hi": "धनी और कुटुंबवान। तीसरी दृष्टि से चौथे भाव पर: माता, भूमि और भवन के सुख में कुछ कमी। सातवीं दृष्टि से आठवें भाव पर: आयु और पुश्तैनी संपत्ति का लाभ, फिर भी कुछ अशांति। दसवीं दृष्टि से ग्यारहवें भाव (अपनी राशि) पर: लाभ में वृद्धि। संक्षेप में, धनी और ऐश्वर्यवान।"
      },
      "3": {
        "en": "As lord of the 10th and 11th: courage grows, siblings bring happiness, and the father and the government lend support. Its 3rd look on the 5th house lessens things on the side of studies and children. Its 7th look on the 9th house brings difficulties with fortune and religious life. Its 10th look on the 12th house means high spending and unsatisfying ties with places far away.",
        "hi": "दसवें और ग्यारहवें भाव का स्वामी: पराक्रम बढ़ता है, भाई-बहनों का सुख, और पिता व राज्य से सहयोग। तीसरी दृष्टि से पाँचवें भाव पर: विद्या और संतान के पक्ष में कमी। सातवीं दृष्टि से नौवें भाव पर: भाग्य और धर्म के क्षेत्र में कठिनाइयाँ। दसवीं दृष्टि से बारहवें भाव पर: खर्च अधिक और बाहरी संबंध असंतोषजनक।"
      },
      "4": {
        "en": "Some shortfall in the mother and in land and home, but comforts grow. Its 3rd look on the 6th house brings gains over opponents and keeps influence over them. Its 7th look on the 10th house, its own sign, brings growth through the father, the government, business and possessions. Its 10th look on the 1st house, where it is weak, takes from outward looks and makes one prone to worry.",
        "hi": "माता और भूमि-भवन के साधनों में कुछ कमी, पर सुख में वृद्धि। तीसरी दृष्टि से छठे भाव पर: शत्रुओं से लाभ और उन पर प्रभाव। सातवीं दृष्टि से दसवें भाव (अपनी राशि) पर: पिता, राज्य, व्यवसाय और सामान में वृद्धि। दसवीं नीच दृष्टि से पहले भाव पर: शारीरिक सौंदर्य में कमी, और चिंताओं से घिरा रहना।"
      },
      "5": {
        "en": "Success in learning and intellect, but disagreements with children. Its 3rd look on the 7th house, where it is exalted, brings success in business and with the spouse. Its 7th look on the 11th house, its own sign, brings special success with income and gains from the government and the father. Its 10th look on the 2nd house brings good gains in money and family.",
        "hi": "विद्या और बुद्धि में सफलता, पर संतान से मतभेद। तीसरी उच्च दृष्टि से सातवें भाव पर: व्यवसाय और जीवनसाथी के पक्ष में सफलता। सातवीं दृष्टि से ग्यारहवें भाव (अपनी राशि) पर: आमदनी में विशेष सफलता, और राज्य व पिता से लाभ। दसवीं दृष्टि से दूसरे भाव पर: धन और कुटुंब का खूब लाभ।"
      },
      "6": {
        "en": "Friction with the father, and success in government matters only with difficulty, but income stays good and opponents are beaten. Its 3rd look on the 8th house brings success in longevity and inherited matters after difficulties. Its 7th look on the 12th house means high spending and dissatisfaction with ties far away. Its 10th look on the 3rd house raises courage and siblings. Very bold and influential.",
        "hi": "पिता से अनबन, और राज्य-पक्ष में कठिनाई से सफलता। पर आमदनी अच्छी और शत्रुओं पर विजय। तीसरी दृष्टि से आठवें भाव पर: आयु और पुश्तैनी मामलों में कठिनाइयों से सफलता। सातवीं दृष्टि से बारहवें भाव पर: खर्च अधिक और बाहरी संबंधों से असंतोष। दसवीं दृष्टि से तीसरे भाव पर: पराक्रम और भाई-बहनों के सुख में वृद्धि। बड़ा हिम्मती और प्रभावी।"
      },
      "7": {
        "en": "Special success in business and with the spouse, and much gain from the father and the government. Its 3rd look on the 9th house brings some difficulties in the rise of fortune. Its 7th look on the 1st house, where it is weak, takes from outward looks. Its 10th look on the 4th house brings some dissatisfaction with the mother, land and home, and less comfort at home.",
        "hi": "व्यवसाय और जीवनसाथी के पक्ष में विशेष सफलता, और पिता व राज्य से बहुत लाभ। तीसरी दृष्टि से नौवें भाव पर: भाग्य की उन्नति में कुछ कठिनाइयाँ। सातवीं नीच दृष्टि से पहले भाव पर: शारीरिक सौंदर्य में कमी। दसवीं दृष्टि से चौथे भाव पर: माता, भूमि और भवन में कुछ असंतोष, और घरेलू सुख में कमी।"
      },
      "8": {
        "en": "Gains from inherited assets and in longevity, but income falls short. Its 3rd look on the 10th house, its own sign, brings modest gains from the government and the father. Its 7th look on the 2nd house brings success with money and family through hard work. Its 10th look on the 5th house leaves gaps with studies and children. Sharp of tongue and quick to anger.",
        "hi": "पुश्तैनी संपत्ति और आयु का लाभ, पर आमदनी में कमी। तीसरी दृष्टि से दसवें भाव (अपनी राशि) पर: राज्य और पिता से थोड़ा लाभ। सातवीं दृष्टि से दूसरे भाव पर: कठिन परिश्रम से धन और कुटुंब में सफलता। दसवीं दृष्टि से पाँचवें भाव पर: विद्या और संतान के पक्ष में कमी। ज़बान का तेज़ और क्रोधी।"
      },
      "9": {
        "en": "Fortune is modest at first and rises well later. Religious practice tends to be light. Gains come from the father and the government. Its 3rd look on the 11th house, its own sign, keeps income good and brings prosperity. Its 7th look on the 3rd house raises courage and brings happiness from siblings. Its 10th look on the 6th house gives influence over opponents. In short: wins over rivals, well known and well off.",
        "hi": "भाग्य आरंभ में कम और बाद में विशेष उन्नति। धर्म का पालन कम ही होता है। पिता और राज्य से लाभ। तीसरी दृष्टि से ग्यारहवें भाव (अपनी राशि) पर: आमदनी अच्छी और ऐश्वर्य की प्राप्ति। सातवीं दृष्टि से तीसरे भाव पर: पराक्रम में वृद्धि और भाई-बहनों का सुख। दसवीं दृष्टि से छठे भाव पर: शत्रुओं पर प्रभाव। संक्षेप में: शत्रुजयी, यशस्वी और धनी।"
      },
      "10": {
        "en": "In its own sign: special peace and gains through the father and the government. Its 3rd look on the 12th house means high spending and unsatisfying ties far away. Its 7th look on the 4th house lessens happiness from the mother, land and home. Its 10th look on the 7th house, where it is exalted, brings full success with the spouse and in business. In short, a prosperous, comfortable and happy life.",
        "hi": "अपनी राशि में: पिता और राज्य से विशेष शांति और लाभ। तीसरी दृष्टि से बारहवें भाव पर: खर्च अधिक और बाहरी संबंध असंतोषजनक। सातवीं दृष्टि से चौथे भाव पर: माता, भूमि और भवन के सुख में कमी। दसवीं उच्च दृष्टि से सातवें भाव पर: जीवनसाथी और व्यवसाय में पूर्ण सफलता। संक्षेप में, ऐश्वर्यवान, विलासी और सुखी जीवन।"
      },
      "11": {
        "en": "In its own sign: plenty of income, with ample gains through the father and the government. Its 3rd look on the 1st house, where it is weak, takes from outward looks. Its 7th look on the 5th house leaves gaps with studies and children. Its 10th look on the 8th house adds to longevity with ordinary gains from inherited assets, though daily life keeps bringing difficulties.",
        "hi": "अपनी राशि में: आमदनी भरपूर, और पिता व राज्य से भरपूर लाभ। तीसरी नीच दृष्टि से पहले भाव पर: शारीरिक सौंदर्य में कमी। सातवीं दृष्टि से पाँचवें भाव पर: विद्या और संतान के पक्ष में कमी। दसवीं दृष्टि से आठवें भाव पर: आयु में वृद्धि और पुश्तैनी संपत्ति का सामान्य लाभ, पर रोज़मर्रा में कठिनाइयाँ आती रहती हैं।"
      },
      "12": {
        "en": "Spending is very high, and losses can come from places far away and on the side of the father and the government. Its 3rd look on the 2nd house means money and family need special effort. Its 7th look on the 6th house gives influence over opponents. Its 10th look on the 9th house brings great difficulties in the rise of fortune, so hard work brings only modest success.",
        "hi": "खर्च बहुत अधिक, और बाहरी स्थानों व पिता-राज्य के पक्ष से हानि हो सकती है। तीसरी दृष्टि से दूसरे भाव पर: धन और कुटुंब की वृद्धि के लिए विशेष प्रयत्न। सातवीं दृष्टि से छठे भाव पर: शत्रुओं पर प्रभाव। दसवीं दृष्टि से नौवें भाव पर: भाग्य की उन्नति में बड़ी कठिनाइयाँ, इसलिए विशेष परिश्रम से भी थोड़ी ही सफलता।"
      }
    },
    "rahu": {
      "1": {
        "en": "Takes from outward looks and asks for steady care with health. The mind can carry many kinds of worry. May be tempted to use untruth, cunning and secret ways to get things done, and is very bold.",
        "hi": "शारीरिक सौंदर्य में कमी, और स्वास्थ्य का लगातार ध्यान रखें। मन में कई तरह की चिंताएँ रह सकती हैं। काम निकालने के लिए झूठ, चालाकी और गुप्त युक्तियों का सहारा लेने की प्रवृत्ति, और बड़ा हिम्मती।",
        "care": "health"
      },
      "2": {
        "en": "Worries about money and several kinds of setbacks, along with troubles in the family. Losses can come again and again. Yet in the end one makes them all good through tact, and becomes known in society as a person of means.",
        "hi": "धन से जुड़ी चिंताएँ और कई तरह के संकट, साथ में कुटुंब की परेशानियाँ। बार-बार हानि हो सकती है, पर अंत में व्यक्ति अपने युक्ति-बल से सारी भरपाई कर लेता है और समाज में धनी व्यक्ति के रूप में प्रतिष्ठित होता है।"
      },
      "3": {
        "en": "Exalted here: courage grows a great deal, and siblings bring happiness. Very bold and daring, skilled in strategy, never shows inner weakness, and succeeds because of these qualities.",
        "hi": "यहाँ उच्च का है: पराक्रम में विशेष वृद्धि, और भाई-बहनों का सुख। बड़ा हिम्मती, साहसी और युक्ति में प्रवीण। अपनी भीतरी कमज़ोरी प्रकट नहीं करता, और इन्हीं गुणों से सफलता पाता है।"
      },
      "4": {
        "en": "Less happiness from the mother, land and home, and little peace at home. The mind can stay restless, and even clever, quiet methods do not bring much success here.",
        "hi": "माता, भूमि और भवन के सुख में कमी, और घर में शांति कम। मन अशांत रह सकता है, और गुप्त युक्तियों से भी यहाँ अधिक सफलता नहीं मिलती।"
      },
      "5": {
        "en": "Studies bring only modest success after real difficulty, and there can be worries around children. Ordinary successes come through quiet strategy. Formal schooling may stay limited, and troubles can feel tangled.",
        "hi": "विद्या में बड़ी कठिनाइयों के बाद थोड़ी ही सफलता, और संतान को लेकर चिंताएँ हो सकती हैं। गुप्त युक्तियों के बल पर सामान्य सफलताएँ मिलती हैं। पढ़ाई सीमित रह सकती है और परेशानियाँ उलझी हुई लग सकती हैं।"
      },
      "6": {
        "en": "Deals with opponents through courage, bravery and quiet strategy, and keeps patience in hard times. Troubles come again and again, but courage and patience win over all of them.",
        "hi": "शत्रुओं के मामले में हिम्मत, बहादुरी और गुप्त युक्तियों से प्रभाव जमाता है, और कठिन समय में धैर्य नहीं छोड़ता। बार-बार मुसीबतें आती हैं, पर साहस और धैर्य के बल पर उन सब पर विजय पाता है।"
      },
      "7": {
        "en": "Worries and troubles in matters of the spouse and business, which are overcome through strategy. Family life meets many difficulties but is carried through somehow.",
        "hi": "जीवनसाथी और व्यवसाय के पक्ष में चिंताएँ और कष्ट, जिनका निवारण गुप्त युक्तियों से करता है। पारिवारिक जीवन में अनेक कठिनाइयाँ आती हैं, पर किसी तरह निर्वाह हो जाता है।"
      },
      "8": {
        "en": "Life can bring very hard phases more than once, one difficulty after another, and losses in inherited matters. Take extra care of health and safety. The Mahamrityunjay mantra is the traditional support for this placement. Quiet strategy helps, but worries do not easily end.",
        "hi": "जीवन में एक से अधिक बार बहुत कठिन दौर आ सकते हैं, एक के बाद एक मुसीबतें, और पुश्तैनी मामलों में हानि। स्वास्थ्य और सुरक्षा का विशेष ध्यान रखें। ऐसे योग में महामृत्युंजय मंत्र का जाप परंपरागत सहारा माना जाता है। गुप्त युक्तियाँ काम आती हैं, पर चिंताएँ आसानी से खत्म नहीं होतीं।",
        "care": "life"
      },
      "9": {
        "en": "Weak here: the rise of fortune meets many difficulties, and faith in religion stays low. Setbacks to standing and spirits can come again and again, and even with great effort success comes slowly.",
        "hi": "यहाँ नीच का है: भाग्य की उन्नति में अनेक कठिनाइयाँ, और धर्म-पालन में श्रद्धा कम। मान और मन को बार-बार ठेस लग सकती है, और बहुत मेहनत पर भी सफलता धीरे मिलती है।"
      },
      "10": {
        "en": "Difficulties on the side of the father and the government, and serious setbacks in job, business and standing. The rise of fortune is slow, and life brings its share of sorrows.",
        "hi": "पिता और राज्य के पक्ष में कठिनाइयाँ, और नौकरी, व्यवसाय व प्रतिष्ठा में बड़े संकट। भाग्य की उन्नति धीमी, और जीवन में कई तरह के दुख।"
      },
      "11": {
        "en": "Income stays very good, but it takes hard work, and at times a gain turns into a loss. Careful with money, hard-working, well off, and looks after its own interests.",
        "hi": "आमदनी बहुत अच्छी रहती है, पर उसके लिए कठोर परिश्रम करना पड़ता है, और कभी-कभी लाभ की जगह हानि के योग। मितव्ययी, परिश्रमी, धनी और अपने हित का ध्यान रखने वाला।"
      },
      "12": {
        "en": "High spending brings many difficulties, and ties far away bring trouble too. Winning over difficulties from time to time and living in style go together, but the weight of debt and spending is hard to shake off.",
        "hi": "खर्च की अधिकता से बहुत कठिनाइयाँ, और बाहरी संबंधों से भी कष्ट। बीच-बीच में कठिनाइयों पर विजय और ठाठ-बाट से रहना, दोनों साथ चलते हैं, पर कर्ज़ और खर्च के बोझ से छुटकारा मुश्किल रहता है।"
      }
    },
    "ketu": {
      "1": {
        "en": "Asks for care with health and against injuries and accidents. The mind can carry worries, and outward looks fall a little short. Bold, hard-working and strategic, yet many shortcomings keep coming up.",
        "hi": "स्वास्थ्य का ध्यान रखें और चोट-दुर्घटना से सावधान रहें। मन में चिंताएँ रह सकती हैं, और शारीरिक सौंदर्य में कुछ कमी। हिम्मती, परिश्रमी और युक्ति से काम लेने वाला, फिर भी कई कमियाँ सामने आती रहती हैं।",
        "care": "health"
      },
      "2": {
        "en": "Asks for care with health. Worries, shortage of money, and family troubles and quarrels can come. Finances improve somewhat through strategy. Even when worried or short of money inside, one does not show it, so people take one to be well off.",
        "hi": "स्वास्थ्य का ध्यान रखें। चिंता, धन की कमी, और कुटुंब की परेशानियाँ व झगड़े हो सकते हैं। युक्ति से आर्थिक स्थिति में थोड़ा-बहुत सुधार होता है। भीतर से चिंतित या धन की तंगी में भी असलियत प्रकट नहीं होने देता, इसलिए लोग उसे धनवान ही समझते हैं।",
        "care": "health"
      },
      "3": {
        "en": "Weak here: courage and the side of siblings fall short, and the nature can be timid. Tends to pursue its own ends through quiet methods, but even great effort brings little success.",
        "hi": "यहाँ नीच का है: पराक्रम और भाई-बहनों के पक्ष में कमज़ोरी, और स्वभाव डरपोक हो सकता है। गुप्त युक्तियों से अपना काम साधना ही उद्देश्य रहता है, पर बहुत परिश्रम पर भी कम सफलता मिलती है।"
      },
      "4": {
        "en": "Much less happiness from the mother, land and home, and restlessness in the family. Sitting in the sign of the mind's planet, it keeps strength of mind intact, and hard times are got through on that strength. May leave the home country to live abroad.",
        "hi": "माता, भूमि और भवन के सुख में बहुत कमी, और कुटुंब में अशांति। चंद्रमा की राशि में होने से मनोबल बना रहता है, और उसी के बल पर संकट का समय निकाल लेता है। अपना देश छोड़कर विदेश भी जा सकता है।"
      },
      "5": {
        "en": "Studies meet difficulties, and a weaker memory can keep learning limited. There can be worries around children. The temper can be fierce and the words harsh. Even great effort brings modest success.",
        "hi": "पढ़ाई में कठिनाइयाँ, और स्मरण-शक्ति कमज़ोर होने से विद्या सीमित रह सकती है। संतान को लेकर चिंताएँ हो सकती हैं। स्वभाव उग्र और वचन कठोर हो सकते हैं। बहुत परिश्रम पर भी कम सफलता।"
      },
      "6": {
        "en": "Stays victorious over opponents. Very bold, brave and thoughtful, though some inner weakness stays hidden in the mind. There can be some loss on the mother's family side. In short: thoughtful, bold, and a winner over rivals.",
        "hi": "शत्रुओं पर विजयी बना रहता है। बड़ा हिम्मती, बहादुर और विवेकी, पर मन के भीतर कुछ कमज़ोरी छिपी रहती है। ननिहाल के पक्ष से कुछ हानि उठानी पड़ सकती है। संक्षेप में: विवेकी, हिम्मती और शत्रुजयी।"
      },
      "7": {
        "en": "Difficulties in business and with the spouse, and many tactics are needed to untangle family knots. Through quiet strategy, business and married life succeed, with some gaps.",
        "hi": "व्यवसाय और जीवनसाथी के पक्ष में कठिनाइयाँ, और पारिवारिक गुत्थियाँ सुलझाने में अनेक युक्तियों से काम लेना पड़ता है। अपनी गुप्त युक्तियों से व्यवसाय और दांपत्य में कुछ कमियों के साथ सफलता मिलती रहती है।"
      },
      "8": {
        "en": "Life can bring very hard phases more than once, and losses in inherited matters. Take extra care of health and safety. The Mahamrityunjay mantra is the traditional support for this placement. Quiet strategy helps win over difficulties, but troubles do not easily end, and the body needs ongoing care.",
        "hi": "जीवन में एक से अधिक बार बहुत कठिन दौर आ सकते हैं, और पुश्तैनी मामलों में हानि। स्वास्थ्य और सुरक्षा का विशेष ध्यान रखें। ऐसे योग में महामृत्युंजय मंत्र का जाप परंपरागत सहारा माना जाता है। गुप्त युक्तियों से कठिनाइयों पर कुछ विजय मिलती है, पर कष्ट आसानी से खत्म नहीं होते, और शरीर का लगातार ध्यान रखना पड़ता है।",
        "care": "life"
      },
      "9": {
        "en": "Exalted here: fortunate, religious and well off, though life brings many changes and its share of setbacks and difficulties. On the whole, a life of effort that is still happy and religious.",
        "hi": "यहाँ उच्च का है: भाग्यवान, धर्मात्मा और धनी, पर जीवन में अनेक परिवर्तन आते रहते हैं और कई संकटों व कठिनाइयों का सामना भी करना पड़ता है। कुल मिलाकर संघर्ष के साथ सुखी और धार्मिक जीवन।"
      },
      "10": {
        "en": "Struggle with many difficulties on the side of the father, the government and business, and business may need to change several times. Through quiet strategy and hard work, honour, standing and success are won.",
        "hi": "पिता, राज्य और व्यवसाय के क्षेत्र में अनेक कठिनाइयों से संघर्ष, और व्यवसाय में कई बार परिवर्तन करने की आवश्यकता। अपनी गुप्त युक्तियों और कठिन परिश्रम के बल पर मान-प्रतिष्ठा और सफलता मिलती है।"
      },
      "11": {
        "en": "Income stays very good, and strategy brings large profits. But the sources of income change many times, and hard work is needed throughout.",
        "hi": "आमदनी बहुत अच्छी रहती है, और गुप्त युक्तियों के बल पर अधिक मुनाफ़ा। पर आय के साधनों में कई बार परिवर्तन, और कठिन परिश्रम की आवश्यकता भी।"
      },
      "12": {
        "en": "Ties with places far away bring trouble, and spending brings worries. Matters abroad keep changing. Because it sits in a benefic's sign, small gains come at times, and money tends to go to good causes.",
        "hi": "बाहरी स्थानों के संबंधों में कष्ट, और खर्च से जुड़ी परेशानियाँ। बाहरी मामलों में अनेक परिवर्तन आते रहते हैं। शुभ ग्रह की राशि में होने से कभी-कभी थोड़ा लाभ, और अच्छे कामों में खर्च।"
      }
    }
  },
}
